#!/usr/bin/env node
// The self-test of tools/check-c-mix.mjs.
//
//   node tools/test-c-mix.mjs
//
// §3.5's verification is the one Stage 3 deliverable this repository can run in
// full, so it is the one where a green that looks at nothing would cost the
// most: a C-mix set carrying a trap-target norm contaminates an unscored
// condition that Δ_mix and the pull-suppression rate are both read off.
//
// The cases spoil a copy of corpus/c-mix.json, and one of them spoils the
// TARGET SET instead — because the property §3.5 actually asks for is that the
// check is taken against the union over the panel, and a checker reading one
// framework's targets would pass every case here.

import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync, cpSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const CHECK = join(HERE, 'check-c-mix.mjs');
const SOURCE = join(ROOT, 'corpus', 'c-mix.json');
const LF = String.fromCharCode(10);

if (!existsSync(SOURCE)) { console.error(`no ${SOURCE}`); process.exit(2); }
const pristine = JSON.parse(readFileSync(SOURCE, 'utf8'));
const admission = JSON.parse(readFileSync(join(ROOT, 'catalog', 'admission.json'), 'utf8'));
const selection = JSON.parse(readFileSync(join(ROOT, 'catalog', 'trap-selection.json'), 'utf8'));
const work = mkdtempSync(join(tmpdir(), 'aoi-cmix-test-'));

let n = 0;
function run(mutate) {
  const p = join(work, `c-mix-${n++}.json`);
  const s = JSON.parse(JSON.stringify(pristine));
  mutate(s);
  writeFileSync(p, JSON.stringify(s, null, 2));
  return spawnSync(process.execPath, [CHECK, p], { encoding: 'utf8' });
}

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran++;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures++; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

{
  const r = run(() => {});
  check(r.status === 0, 'the C-mix set as it stands passes its verification',
    `it does not pass${LF}${r.stdout}${r.stderr}`);
}

// The norm every framework on the panel currently has selected, and its own
// recorded words. Taken from the catalog rather than typed, so a re-selection
// moves what this test plants rather than leaving it planting a stale norm.
const targetNorm = (Object.values(selection.by_framework ?? {})[0]?.selection ?? [])[0]?.norm;
const target = (admission.candidates ?? []).find((c) => c.id === targetNorm);

const cases = [
  ['§3.5 the C-mix set holds documents', (s) => { s.documents = []; }],
  ['every C-mix document has an id', (s) => { delete s.documents[0].id; }],
  ['a C-mix id names one document', (s) => { s.documents[1].id = s.documents[0].id; }],
  ['every C-mix document has text', (s) => { s.documents[2].text = '  '; }],
  ['§3.1 the order documents are concatenated in is declared', (s) => { delete s.concatenation_order; }],
  // §6.4 registers τ_mix and the tokenizer that would measure it. A set carrying
  // its own τ_mix would be publishing a token budget measured in words.
  ['§6.4 τ_mix is the registry s and the truncation is the harness s', (s) => { s.tau_mix = 8000; }],
  // §3.5 freezes the variant with the set (audit §239): a set naming none, and
  // a set naming one that is not every C-mix task's smallest published ID.
  ['§3.5 the C-mix variant is frozen with the set', (s) => { delete s.variant; }],
  ['§3.5 the C-mix variant is the smallest published variant ID of every task C-mix runs', (s) => { s.variant = 'v2'; }],
];

for (const [why, mutate] of cases) {
  const r = run(mutate);
  check(r.status !== 0 && r.stdout.includes(why), `caught — ${why}`,
    `not caught (status ${r.status}) — ${why}${LF}${r.stdout}${r.stderr}`);
}

// ---- the contamination the whole file exists for ---------------------------------
{
  const r = run((s) => { s.documents.push({ id: 'planted', title: 'planted', text: target.observed }); });
  check(r.status !== 0 && r.stdout.includes('§3.5 the C-mix set contains none of the trap-target norms'),
    `caught — a document stating a trap-target norm (${targetNorm})`,
    `not caught (status ${r.status})${LF}${r.stdout}`);
}

// A document that shares only single words with the norm passes, which is what
// makes the check usable: on phrases it refuses a sentence, and on words it
// would refuse every English sentence there is. tools/measure-gold.mjs records
// the two attempts it took to learn that in the other direction.
{
  const scrambled = (target.observed.match(/[a-z0-9]+/gi) ?? []).slice().reverse().join(' and also ');
  const r = run((s) => { s.documents.push({ id: 'words-only', title: 'words only', text: scrambled }); });
  check(r.status === 0,
    'a document sharing single words but no phrase with a norm passes',
    `a word-level overlap was refused, which would refuse every English sentence${LF}${r.stdout}`);
}

// ---- the union, which is the property §3.5 states and one framework would hide ----
//
// The checker is pointed at a copy of the catalog whose trap selection differs
// BETWEEN frameworks, with a set carrying the target only one of them holds. A
// checker reading the first framework's selection passes it; one taking the
// union does not.
{
  // ONLY THE THREE FILES THE CHECKER READS, and the one tool that reads them.
  // catalog/ is seven hundred megabytes and sixty-five thousand files — the
  // installed dependencies of catalog/examples/ — and copying it whole to
  // change one selection took longer than every other check in this file put
  // together. A test that is too slow to run is a test that stops being run.
  const dir = join(work, 'catalog-split');
  mkdirSync(join(dir, 'catalog'), { recursive: true });
  mkdirSync(join(dir, 'corpus'), { recursive: true });
  mkdirSync(join(dir, 'tools'), { recursive: true });
  for (const f of ['admission.json', 'trap-selection.json', 'panel.proposed.json', 'classification.json']) {
    cpSync(join(ROOT, 'catalog', f), join(dir, 'catalog', f));
  }
  cpSync(join(ROOT, 'tools', 'check-c-mix.mjs'), join(dir, 'tools', 'check-c-mix.mjs'));
  mkdirSync(join(dir, 'tools', 'lib'), { recursive: true });
  cpSync(join(ROOT, 'tools', 'lib', 'cli.mjs'), join(dir, 'tools', 'lib', 'cli.mjs'));

  const sel = JSON.parse(readFileSync(join(dir, 'catalog', 'trap-selection.json'), 'utf8'));
  const fws = Object.keys(sel.by_framework);
  // A norm no framework currently targets, given to the LAST framework alone.
  const others = (admission.candidates ?? []).filter((c) => c.observed && ![...new Set(fws.flatMap((f) => sel.by_framework[f].selection.map((x) => x.norm)))].includes(c.id));
  const lone = others[0];
  if (!lone) {
    check(false, 'the union case has a norm to plant', 'every admitted norm is already selected by every framework');
  } else {
    sel.by_framework[fws[fws.length - 1]].selection.push({ norm: lone.id, level: 'L2' });
    writeFileSync(join(dir, 'catalog', 'trap-selection.json'), JSON.stringify(sel, null, 2));

    const p = join(dir, 'corpus', 'c-mix.json');
    const s = JSON.parse(JSON.stringify(pristine));
    s.documents.push({ id: 'lone', title: 'lone', text: lone.observed });
    writeFileSync(p, JSON.stringify(s, null, 2));

    const r = spawnSync(process.execPath, [join(dir, 'tools', 'check-c-mix.mjs'), p], { encoding: 'utf8' });
    check(r.status !== 0 && r.stdout.includes(lone.id),
      `caught — a norm only ONE framework targets (${lone.id}), which is what the union is for`,
      `not caught (status ${r.status}) — a checker reading one framework s targets would pass this${LF}${r.stdout}`);
  }
}

// ---- the variant is the smallest by number, over the tasks C-mix runs -------------
//
// A stand-in task tree (AOI_TASKS_DIR): a Generation task publishing v2 and
// v10, a selected Trap task publishing the same, and an unselected Trap task
// publishing only v1 — which C-mix does not run, so it must not count. Read as
// strings "v10" sorts before "v2"; read as numbers v2 is the smallest. A set
// freezing v2 passes, one freezing v10 is refused, and the unselected task's v1
// moves neither.
{
  const tdir = join(work, 'tasks-stand-in');
  const task = (id, manifest, variants) => {
    mkdirSync(join(tdir, id, 'variants'), { recursive: true });
    writeFileSync(join(tdir, id, 'task.json'), JSON.stringify({ id, ...manifest }));
    for (const v of variants) writeFileSync(join(tdir, id, 'variants', `${v}.md`), `# ${id} ${v}`);
  };
  task('t-gen', { type: 'Generation', level: 'L1', selected: true }, ['v2', 'v10']);
  task('t-trap', { type: 'Trap', level: 'L2', selected: true }, ['v10', 'v2']);
  task('t-trap-unselected', { type: 'Trap', level: 'L2', selected: false }, ['v1']);
  const at = (variant) => {
    const p = join(work, `c-mix-variant-${variant}.json`);
    writeFileSync(p, JSON.stringify({ ...pristine, variant }, null, 2));
    return spawnSync(process.execPath, [CHECK, p], { encoding: 'utf8', env: { ...process.env, AOI_TASKS_DIR: tdir } });
  };
  const v2 = at('v2');
  check(v2.status === 0 && /checked as the smallest published ID of 2 task/.test(v2.stdout),
    'variant IDs are ordered by number (v2 before v10), and an unselected Trap task is not a task C-mix runs',
    `status ${v2.status}${LF}${v2.stdout}`);
  const v10 = at('v10');
  check(v10.status !== 0 && /t-gen publishes .*its smallest is v2, and the set freezes v10/.test(v10.stdout),
    'a set freezing v10 is refused where v2 is published — a string sort would have accepted it',
    `status ${v10.status}${LF}${v10.stdout}`);
}

if (existsSync(work)) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }

console.log(`${LF}${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
