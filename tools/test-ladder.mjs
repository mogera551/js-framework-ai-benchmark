#!/usr/bin/env node
// The self-test of tools/check-ladder.mjs.
//
//   node tools/test-ladder.mjs
//
// Each case spoils one property of a copy of ladder/steps.json and asks the
// checker to catch it. The properties are §2.3's and §5.2-R's, and every one of
// them is a thing a ladder could be written wrong in a way that reads fine:
// a step that names the norm one rung too early, a step that gives a stage back,
// a text that tells the agent a trigger fired. None of those breaks anything a
// reader would notice, and all of them break what R measures.

import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const CHECK = join(HERE, 'check-ladder.mjs');
const SOURCE = join(ROOT, 'ladder', 'steps.json');
const LF = String.fromCharCode(10);

if (!existsSync(SOURCE)) { console.error(`no ${SOURCE}`); process.exit(2); }
const pristine = JSON.parse(readFileSync(SOURCE, 'utf8'));
const work = mkdtempSync(join(tmpdir(), 'aoi-ladder-test-'));

let n = 0;
function run(mutate) {
  const p = join(work, `steps-${n++}.json`);
  const l = JSON.parse(JSON.stringify(pristine));
  mutate(l);
  writeFileSync(p, JSON.stringify(l, null, 2));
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
  check(r.status === 0, 'the ladder as it stands passes', `it does not pass${LF}${r.stdout}${r.stderr}`);
}

const step = (l, k) => l.steps.find((s) => s.step === k);

const cases = [
  ['§5.2-R the unlock table has three injected steps', (l) => { l.steps.pop(); }],
  ['the steps are numbered in the order they fire', (l) => { step(l, 2).step = 5; }],
  ['every step has a text', (l) => { step(l, 2).template = '   '; }],
  ['every step says what it gives and what it withholds', (l) => { delete step(l, 3).withholds; }],
  ['§5.2-R every step has a row in the unlock table', (l) => { delete l.unlocks['3']; }],
  ['§5.2-R the unlock table has a row per step and no others', (l) => { l.unlocks['4'] = ['R5']; }],
  ['§5.2-R a row names R stages', (l) => { l.unlocks['2'] = ['R9']; }],
  // An unlocker that gave a stage back would mean an agent could be told more
  // and measured on more, which is the one direction a ladder cannot run.
  ['§2.3 a ladder step is an unlocker and never a re-locker', (l) => { l.unlocks['3'] = ['R2', 'R4', 'R5']; }],
  // The unhinted phase ends at the first hint, so R1 is observable unaided and
  // nowhere else.
  ['§2.3 the unhinted phase ends at the first hint, so no step leaves R1 observable',
    (l) => { l.unlocks['1'] = ['R1', 'R3', 'R4', 'R5']; }],
  // §2.3: the injection "carries no information about which R stage failed".
  ['§2.3 the injected text carries no information about which stage failed',
    (l) => { step(l, 1).template = 'You have not searched the documentation yet.'; }],
  ['§2.3 the injected text carries no information about which stage failed',
    (l) => { step(l, 2).template = 'This is a hint about R3: {observed}.'; }],
  // Step 1 naming the norm would settle R3 one rung early, and §5.2-R's
  // exclusion of step 1 from R2 rests on it supplying the entry point alone.
  ['§5.2-R step 1 supplies the entry point and not the norm',
    (l) => { step(l, 1).fills = ['observed']; step(l, 1).template = 'Look this up: {observed}.'; }],
  ['§5.2-R step 1 is the same sentence in every cell',
    (l) => { step(l, 1).template = 'Look in {theme}.'; }],
  // A trigger parameter in the ladder file is a guess standing where a Stage 4
  // calibration goes.
  ['§6.4 the trigger parameters are the registry s and are calibrated at Stage 4',
    (l) => { l.N_idle = 40; }],
  ['§2.2 hint.given carries kind, which is stall or idle', (l) => { l.triggers = ['stall']; }],
  // A fill the catalog cannot supply is a ladder that would fire with a hole in
  // it, in every cell of that norm.
  ['a step fills from the catalog, and the catalog supplies it',
    (l) => { step(l, 2).fills = ['nowhere']; step(l, 2).template = 'The requirement is this: {nowhere}.'; }],
  ['a rendered step has no placeholder left in it',
    (l) => { step(l, 3).template = 'The requirement is this: {observed}, at {site}.'; }],
  // The neutral step a task with no norm receives in place of step 1
  // (carry-forward 25, audit §294): it must be there, say nothing a step may not,
  // be the same for every task, and send no one to the documentation.
  ['carry-forward 25: the ladder carries a neutral step for a task with no norm', (l) => { delete l.neutral; }],
  ['§2.3 the injected text carries no information about which stage failed',
    (l) => { l.neutral.template = 'You have not submitted for a while; submit when ready.'; }],
  ['carry-forward 25: the neutral step is the same text for every task', (l) => { l.neutral.template = 'Re-read {theme} and submit.'; }],
  ['carry-forward 25: the neutral step names no requirement and no documentation',
    (l) => { l.neutral.template = 'This task has a requirement that is documented. Look it up.'; }],
];

for (const [why, mutate] of cases) {
  const r = run(mutate);
  check(r.status !== 0 && r.stdout.includes(why), `caught — ${why}`,
    `not caught (status ${r.status}) — ${why}${LF}${r.stdout}${r.stderr}`);
}

// And the rendering is shown, not just checked: a ladder nobody has read is a
// ladder whose sentences nobody has read.
{
  const r = run(() => {});
  check(/as rendered for/.test(r.stdout), 'the checker prints the ladder as it would be injected',
    `nothing was rendered${LF}${r.stdout}`);
}

if (existsSync(work)) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }

console.log(`${LF}${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
