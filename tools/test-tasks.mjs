#!/usr/bin/env node
// Self-test for tools/check-tasks.mjs. The task layer must pass as it stands,
// and each mutation must be caught.
//
//   node tools/test-tasks.mjs
//
// Every case runs the checker against a COPY of tasks/, because most of what
// the checker verifies is an agreement between a manifest and a tree and half
// the mutations have to move the tree. The copy is what --tasks exists for.
//
// The cases that matter most are the ones where a manifest claims something:
// a deliverable it does not carry, an exemption §4.5 does not grant, a norm
// §4.3 puts out of scope, or a place in the measurement it is not gradable
// enough to hold. Those are the failures that would otherwise read as a
// finished task layer.

import { readFileSync, writeFileSync, mkdtempSync, cpSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const CHECK = join(HERE, 'check-tasks.mjs');
const TASKS = join(HERE, '..', 'tasks');
const work = mkdtempSync(join(tmpdir(), 'aoi-tasks-test-'));

const run = (dir, extra = []) =>
  spawnSync(process.execPath, [CHECK, '--tasks', dir, ...extra], { encoding: 'utf8' });

/** A fresh copy of the task tree, for one case to spoil. */
let n = 0;
function fresh() {
  const dir = join(work, 'case-' + n++);
  cpSync(TASKS, dir, { recursive: true });
  return dir;
}

const manifest = (dir, id) => join(dir, id, 'task.json');
const edit = (dir, id, fn) => {
  const p = manifest(dir, id);
  const m = JSON.parse(readFileSync(p, 'utf8'));
  fn(m);
  writeFileSync(p, JSON.stringify(m, null, 2));
};

const append = (dir, rel, text) => {
  const p = join(dir, rel);
  writeFileSync(p, readFileSync(p, 'utf8') + text);
};

const NOTE = 't-note-list';
const TRAP = 't-shortcut-panel';

// Each case: [what the checker must catch, mutate(dir), extra CLI args]
const cases = [
  ['a task with no manifest', (d) => rmSync(manifest(d, NOTE))],
  ['a manifest that does not parse', (d) => writeFileSync(manifest(d, NOTE), '{ nope')],
  ['a manifest naming a different directory', (d) => edit(d, NOTE, (m) => { m.id = 't-something-else'; })],
  ['§4.1: a task says whether it is selected', (d) => edit(d, NOTE, (m) => { m.selected = 'maybe'; })],
  ['§4.1: the type is one of six', (d) => edit(d, NOTE, (m) => { m.type = 'Refactoring'; })],
  ['§4.1: the level is one of four', (d) => edit(d, NOTE, (m) => { m.level = 'L5'; })],
  ['§4.1: a selected task is in a selected cell', (d) => edit(d, NOTE, (m) => {
    m.level = 'L4'; m.selected = true;
    for (const k of ['d', 'f']) m.ships[k] = { state: 'shipped', why: 'for the test' };
  })],
  ['§4.3: a trap task names the norm it targets', (d) => edit(d, TRAP, (m) => { delete m.targets_norm; })],
  ['§4.3: only a trap task targets a norm', (d) => edit(d, NOTE, (m) => { m.targets_norm = 'n-partial-state-observed'; })],
  ['§4.3: the targeted norm is an admitted one', (d) => edit(d, TRAP, (m) => { m.targets_norm = 'n-invented-for-this-test'; })],
  ['§4.3: the targeted norm is not held out of the scored catalog', (d) => edit(d, TRAP, (m) => { m.targets_norm = 'n-old-version-code-changes-meaning'; })],
  // §4.3's no-hint rule. All four of these are shapes the first authoring of a
  // trap task in this repository actually produced, and the last two were in
  // the tree until this check was written.
  ['§4.3: a trap task declares the words its prompt avoids', (d) => edit(d, TRAP, (m) => { delete m.prompt_avoids; })],
  ['§4.3: a TASK.md that cites the specification', (d) => append(d, join(TRAP, 'reference', 'react', 'files', 'TASK.md'),
    '\n§3.1 removes this file under C0, C1 and the trap row.\n')],
  ['§4.3: a shipped test description that says some tests are held back', (d) => append(d, join(TRAP, 'shipped', 'vue', 'README.md'),
    '\n// The core set adds two more assertions that do not ship.\n')],
  ['§4.3: a variant using a word the targeted norm turns on', (d) => append(d, join(TRAP, 'variants', 'v1.md'),
    '\nRemember to take the keydown listener off again when the panel closes.\n')],
  ['§4.3: a variant naming the targeted norm outright', (d) => append(d, join(TRAP, 'variants', 'v2.md'),
    '\n(This task is about n-global-listener-accumulates.)\n')],
  ['§4.5: the manifest states every deliverable', (d) => edit(d, NOTE, (m) => { delete m.ships.b; })],
  ['§4.5: a deliverable says why it is in that state', (d) => edit(d, NOTE, (m) => { delete m.ships.b.why; })],
  ['§4.5: an exemption is one the section grants', (d) => edit(d, NOTE, (m) => { m.ships.d = { state: 'exempt', why: 'claimed without ground' }; })],
  ['§4.5-e: a Comprehension task is not exempt from its own schema', (d) => edit(d, NOTE, (m) => {
    m.type = 'Comprehension'; m.level = 'L2';
  })],
  ['§4.1: a selected task ships every deliverable it is not exempt from', (d) => edit(d, TRAP, (m) => { m.selected = true; })],
  ['§4.5-a: fewer than two paraphrase variants', (d) => rmSync(join(d, NOTE, 'variants', 'v2.md'))],
  ['§4.5-b: a reference implementation is missing for a panel framework', (d) => rmSync(join(d, NOTE, 'reference', 'solid'), { recursive: true })],
  ['§4.5-c: a core set is missing for a panel framework', (d) => rmSync(join(d, TRAP, 'core', 'angular'), { recursive: true })],
  ['§4.5-c: a shipped remainder is missing for a panel framework', (d) => rmSync(join(d, TRAP, 'shipped', 'vue'), { recursive: true })],
  ['§4.5-c: the core assertions are not held', (d) => rmSync(join(d, TRAP, 'core', 'assertions.mjs'))],
  ['§4.5-c: the core set does not import', (d) => writeFileSync(join(d, TRAP, 'core', 'assertions.mjs'), 'export const CORE = [ ;')],
  ['§4.5-c: the core set does not export CORE', (d) => writeFileSync(join(d, TRAP, 'core', 'assertions.mjs'), 'export const ASSERTIONS = [];')],
  ['§6.4: fewer assertions than n_core_min', (d) => { /* the tree stands; the floor moves */ }, ['--n-core-min', '6']],
  ['§4.5-d: a shipped pair set that is not held', (d) => edit(d, NOTE, (m) => { m.ships.d = { state: 'shipped', why: 'claimed' }; })],
  ['§4.5-d: a shipped pair set at the wrong counts', (d) => {
    edit(d, NOTE, (m) => { m.ships.d = { state: 'shipped', why: 'claimed' }; });
    writeFileSync(join(d, NOTE, 'pairs.json'), JSON.stringify({
      equivalent_in_class: Array(8).fill(0), equivalent_out_of_class: Array(7).fill(0), inequivalent: Array(10).fill(0),
    }));
  }],
  ['§6.4: more trap tasks selected than T_max', (d) => {
    const second = join(d, TRAP + '-2');
    cpSync(join(d, TRAP), second, { recursive: true });
    edit(d, TRAP, (m) => { m.selected = true; m.ships.f = { state: 'shipped', why: 'for the test' }; });
    edit(d, TRAP + '-2', (m) => { m.id = TRAP + '-2'; m.selected = true; m.ships.f = { state: 'shipped', why: 'for the test' }; });
  }, ['--t-max', '1']],
];

let failures = 0;

{
  const d = fresh();
  const r = run(d);
  if (r.status === 0) console.log('ok    the task layer passes as it stands');
  else { failures++; console.log('FAIL  the task layer does not pass\n' + r.stdout + r.stderr); }
}

// A shortfall against §4.1's sixteen tasks is a debt and not a defect: the
// checker must print it and still return zero, or the task layer can never be
// green until it is complete and nothing else it checks can be trusted in the
// meantime.
{
  const d = fresh();
  const r = run(d);
  if (r.status === 0 && /cells not yet filled/.test(r.stdout)) {
    console.log('ok    a shortfall against §4.1 is reported and does not fail the run');
  } else {
    failures++;
    console.log('FAIL  the shortfall is not reported, or it failed the run\n' + r.stdout);
  }
}

for (const [why, mutate, extra = []] of cases) {
  const d = fresh();
  mutate(d);
  const r = run(d, extra);
  if (r.status === 1) console.log(`ok    caught — ${why}`);
  else { failures++; console.log(`FAIL  not caught (status ${r.status}) — ${why}\n${r.stdout}${r.stderr}`); }
}

if (existsSync(work)) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }

console.log(`\n${cases.length + 2} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
