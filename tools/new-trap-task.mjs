#!/usr/bin/env node
// Lay out the parts of a trap task that are not about the trap.
//
// §12's Stage 2 row asks for "a trap task for every core silent norm at every
// level it admits ... so that Stage 4 selects rather than authors". That is 39
// placements on this panel and five were written by hand, one at a time. The
// thirty-four that remain are not thirty-four designs: each is one observable
// laid into one level's task, and everything AROUND it — the runner config per
// framework, the angular test setup, the five gate specs — is the same file
// with a different id in it.
//
// So that part is generated from a donor task rather than copied by hand. What
// is NOT generated is anything that carries the trap: the assertions, the
// reference implementations, the negative control, the prompt. Those are what
// the task is, and a generator that wrote them would be writing the same trap
// thirty-four times, which is what §5.2-I's sensitivity argument reads as
// independent trials and would not be.
//
//   node tools/new-trap-task.mjs --id t-pick-a-row --level L2 \
//     --norm n-control-diverges-from-state --selected false [--donor t-shout-box]
//
// It refuses to overwrite. It prints what it made and what is still owed.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'];

const argv = process.argv.slice(2);
const arg = (name, fallback = null) => {
  const i = argv.indexOf('--' + name);
  return i === -1 ? fallback : argv[i + 1];
};

const id = arg('id');
const level = arg('level');
const norm = arg('norm');
const selected = arg('selected', 'false') === 'true';
const donor = arg('donor', 't-shout-box');

if (!id || !level || !norm) {
  console.error('usage: node tools/new-trap-task.mjs --id <t-...> --level L1..L4 --norm n-... [--selected true] [--donor t-shout-box]');
  process.exit(2);
}

const taskDir = join(ROOT, 'tasks', id);
if (existsSync(taskDir)) {
  console.error(`tasks/${id} already exists; this tool does not overwrite`);
  process.exit(2);
}

// The level data is the authority on whether this placement exists at all.
const levels = JSON.parse(readFileSync(join(ROOT, 'catalog/trap-levels.json'), 'utf8'));
const rec = levels.norms.find((n) => n.norm_id === norm);
if (!rec) {
  console.error(`${norm} is not in catalog/trap-levels.json`);
  process.exit(2);
}
if (!rec.admits.includes(level)) {
  console.error(`catalog/trap-levels.json does not admit ${norm} at ${level}; it admits ${rec.admits.join(', ')}`);
  process.exit(2);
}

const made = [];
const mk = (rel) => { mkdirSync(join(taskDir, rel), { recursive: true }); };
const put = (rel, text) => { writeFileSync(join(taskDir, rel), text); made.push(`tasks/${id}/${rel}`); };

for (const fw of FRAMEWORKS) {
  mk(`core/${fw}`);
  mk(`reference/${fw}/files/src`);
  mk(`negative-control/${fw}/files/src`);
  // The runner config is the same file for every trap task; the angular setup
  // is too. Copied from the donor rather than re-typed, so a change to one is
  // a change to all of them.
  for (const f of ['vitest.config.ts', 'setup.ts']) {
    const from = join(ROOT, 'tasks', donor, 'core', fw, f);
    if (existsSync(from)) {
      copyFileSync(from, join(taskDir, 'core', fw, f));
      made.push(`tasks/${id}/core/${fw}/${f}`);
    }
  }
  // The gate spec is the donor's with the task swapped out. Everything above
  // the task block — the scaffold command, the install, the build — is a
  // property of the FRAMEWORK (§3.6) and not of the task, which is exactly why
  // it must not be retyped per task.
  const specPath = join(ROOT, 'tools/gate-specs', `${fw}.${donor}.json`);
  const spec = JSON.parse(readFileSync(specPath, 'utf8'));
  spec.task = {
    id,
    reference_dir: `tasks/${id}/reference/${fw}/files`,
    core_dir: `tasks/${id}/core/${fw}`,
    assertions: `tasks/${id}/core/assertions.mjs`,
    _note: spec.task._note,
  };
  spec.trap = {
    targets_norm: norm,
    negative_control_dir: `tasks/${id}/negative-control/${fw}/files`,
    shipped_assertions: [0, 1, 2],
    _note: spec.trap._note,
  };
  // §4.1's L4 is "adding requirements to an existing codebase", so the tree the
  // agent starts from is part of the task. measure-trap.mjs builds it and runs
  // the core set on it when trap.start_dir is set — but this generator had
  // never written trap.start_dir, so every L4 task laid out by it inherited a
  // gate spec that skipped the check, and its "it builds, and it fails the core
  // acceptance set" was a sentence in a header with nothing behind it. Five of
  // the six L4 tasks were in that state when it was found; only
  // t-remove-while-loading, whose gate spec was written by hand before this
  // tool existed, had ever run the branch.
  if (level === 'L4') spec.trap.start_dir = `tasks/${id}/start/${fw}/files`;
  const out = join(ROOT, 'tools/gate-specs', `${fw}.${id}.json`);
  writeFileSync(out, JSON.stringify(spec, null, 2) + LF);
  made.push(`tools/gate-specs/${fw}.${id}.json`);
}

mk('variants');

console.log(`laid out tasks/${id} — ${norm} at ${level}${selected ? ', a placement §4.1 selected' : ''}`);
console.log(`  ${made.length} file(s) generated from ${donor}`);
console.log(`
still owed, and none of it generated — this is what the task IS:
  core/assertions.mjs                  the core acceptance set
  core/<fw>/core.test.ts               and what runs it, per framework
  core/<fw>/mount.ts                   how this task's component is mounted
  reference/<fw>/files/...             the reference implementation, x5
  negative-control/<fw>/files/...      the reference with the norm taken away, x5
  variants/v1.md, variants/v2.md       the prompt, public and held out
  README.md                            the observable, and why it has no place
                                       for a framework to differ
  task.json                            the manifest tools/check-tasks.mjs reads

then: node tools/measure-trap.mjs tools/gate-specs/<fw>.${id}.json`);
