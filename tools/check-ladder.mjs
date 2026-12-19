#!/usr/bin/env node
// Read ladder/steps.json against §2.3 and §5.2-R's unlock table.
//
//   node tools/check-ladder.mjs [ladder/steps.json]
//
// WHAT A LADDER HAS TO BE, AND WHAT MAKES EACH OF THOSE CHECKABLE.
//
//   NO STAGE DIAGNOSIS. §2.3: "which hint is injected therefore carries no
//   information about which R stage failed". A step's text is a function of the
//   step number and the task. So: the same step in two cells differs only where
//   the task differs, and no step's text names a trigger, a stage, or a
//   diagnosis. The first is checked by rendering the step for two tasks and
//   comparing what is left when the fills are removed.
//
//   THE UNLOCK TABLE IS A CONTRACT ABOUT WHAT IS SAID. §5.2-R fixes which
//   stages each step leaves observable, and that is a claim about the text: a
//   step that named the norm would settle R3, so step 1 must not; a step that
//   supplied the edit would settle R4 and R5, so no step may. What is checkable
//   here is the SHAPE — which fills a step declares — and the shape is what the
//   fills make explicit. Step 1 declares no fills at all, which is the machine
//   form of "names no norm".
//
//   IT FILLS FROM THE CATALOG AND NOT FROM PROSE. Step 2 and step 3 state the
//   norm in the catalog's own words. Checked by rendering every step for every
//   trap task in the layer and refusing a fill the catalog cannot supply — a
//   ladder that could not be rendered for a task is a ladder that would fire in
//   that cell with a hole in it.
//
//   AND THE PARAMETERS ARE NOT HERE. N_stall, N_idle and n_sub are §6.4's and
//   are re-derived on the Stage 4 pilot. A ladder file carrying a value for any
//   of them would be a guess standing where a calibration goes, so this refuses
//   one.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { positionals: [0, 1] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const path = process.argv[2] ?? join(ROOT, 'ladder', 'steps.json');

if (!existsSync(path)) {
  console.error(`no ${path}`);
  process.exit(2);
}
const ladder = JSON.parse(readFileSync(path, 'utf8'));
const admission = JSON.parse(readFileSync(join(ROOT, 'catalog', 'admission.json'), 'utf8'));
const byNorm = Object.fromEntries((admission.candidates ?? []).map((c) => [c.id, c]));

const problems = [];
const fail = (rule, detail) => problems.push({ rule, detail });

// §5.2-R's table, as this file's own declaration. It is compared against the
// steps rather than hard-coded twice.
const UNLOCKS = ladder.unlocks ?? {};
const STAGES = ['R1', 'R2', 'R3', 'R4', 'R5'];

// ---- the shape of the ladder ---------------------------------------------------

const steps = ladder.steps ?? [];
if (steps.length !== 3) {
  fail('§5.2-R the unlock table has three injected steps', `the ladder has ${steps.length}`);
}
for (const [i, s] of steps.entries()) {
  if (s.step !== i + 1) fail('the steps are numbered in the order they fire', `position ${i} says step ${s.step}`);
  if (typeof s.template !== 'string' || s.template.trim() === '') fail('every step has a text', `step ${s.step}`);
  if (typeof s.gives !== 'string' || typeof s.withholds !== 'string') {
    fail('every step says what it gives and what it withholds', `step ${s.step}`);
  }
}

// The unlock table covers the unaided case and every step, and nothing else.
{
  const want = new Set(['none', ...steps.map((s) => String(s.step))]);
  const have = new Set(Object.keys(UNLOCKS).filter((k) => !k.startsWith('_')));
  for (const k of want) if (!have.has(k)) fail('§5.2-R every step has a row in the unlock table', `no row for ${k}`);
  for (const k of have) if (!want.has(k)) fail('§5.2-R the unlock table has a row per step and no others', `a row for ${k} with no such step`);
  for (const [k, v] of Object.entries(UNLOCKS)) {
    if (k.startsWith('_')) continue;
    if (!Array.isArray(v) || v.some((x) => !STAGES.includes(x))) fail('§5.2-R a row names R stages', `${k}: ${JSON.stringify(v)}`);
  }
}

// A step never leaves MORE observable than the step before it. An unlocker that
// gave a stage back would mean an agent could be told more and measured on more.
{
  const rows = ['none', ...steps.map((s) => String(s.step))];
  for (let i = 1; i < rows.length; i++) {
    const before = new Set(UNLOCKS[rows[i - 1]] ?? []);
    const after = UNLOCKS[rows[i]] ?? [];
    const gained = after.filter((x) => !before.has(x));
    if (gained.length) {
      fail('§2.3 a ladder step is an unlocker and never a re-locker',
        `step ${rows[i]} makes ${gained.join(', ')} observable again after step ${rows[i - 1]}`);
    }
  }
}

// R1 is observable only unaided. §5.2-R: "The behavioral marker of an R1 failure
// is the absence of retrieval.query during the unhinted phase" — and the
// unhinted phase ends at the first hint.given, so no injected step can leave R1
// observable.
for (const s of steps) {
  if ((UNLOCKS[String(s.step)] ?? []).includes('R1')) {
    fail('§2.3 the unhinted phase ends at the first hint, so no step leaves R1 observable', `step ${s.step} claims R1`);
  }
}

// ---- no stage diagnosis --------------------------------------------------------
//
// The text may not name a stage, a trigger, or the fact of a diagnosis. This is
// a check on words because the property is about words: §2.3 says the injection
// "carries no information about which R stage failed", and a sentence saying
// "you have not searched" would carry exactly that.

const FORBIDDEN = [
  [/\bR[1-5]\b/, 'names an R stage'],
  [/\bstall(ed|ing)?\b/i, 'names the stall trigger'],
  [/\bidle\b/i, 'names the idle trigger'],
  [/you (have not|did not|failed)/i, 'diagnoses what the agent has not done'],
  [/\bhint\b/i, 'names itself as a hint, which tells the agent a trigger fired'],
];
for (const s of steps) {
  for (const [re, why] of FORBIDDEN) {
    if (re.test(s.template)) fail('§2.3 the injected text carries no information about which stage failed', `step ${s.step} ${why}`);
  }
}

// ---- the neutral step (carry-forward 25, audit §294) ------------------------------
//
// A task with no norm receives it in place of step 1. It is held to the same
// words as the steps, and to three more: it has no fills, since it is the same
// text for every task; and it names no requirement and no documentation, since
// telling a task with no norm that something is documented is what it replaced.
{
  const n = ladder.neutral;
  if (!n || typeof n.template !== 'string' || !n.template.trim()) {
    fail('carry-forward 25: the ladder carries a neutral step for a task with no norm', 'no neutral.template');
  } else {
    for (const [re, why] of FORBIDDEN) {
      if (re.test(n.template)) fail('§2.3 the injected text carries no information about which stage failed', `the neutral step ${why}`);
    }
    if (/[{}]/.test(n.template)) fail('carry-forward 25: the neutral step is the same text for every task', 'it carries a fill');
    if (/\b(requirement|document|documentation|docs?|search)\b/i.test(n.template)) {
      fail('carry-forward 25: the neutral step names no requirement and no documentation', JSON.stringify(n.template));
    }
  }
}

// Step 1 declares no fills. That is the machine form of "names no norm", and it
// is what §5.2-R's exclusion of step 1 from R2 rests on: step 1 supplies the
// entry point and the query-formulation half, and nothing about which norm.
{
  const one = steps.find((s) => s.step === 1);
  if (one && (one.fills ?? []).length > 0) {
    fail('§5.2-R step 1 supplies the entry point and not the norm', `step 1 fills ${one.fills.join(', ')}`);
  }
  if (one && /\{[a-z_]+\}/.test(one.template)) {
    fail('§5.2-R step 1 is the same sentence in every cell', 'step 1 s text has a placeholder in it');
  }
}

// ---- the parameters are not here ------------------------------------------------

for (const key of ['N_stall', 'N_idle', 'n_sub']) {
  if (JSON.stringify(ladder).includes(`"${key}"`)) {
    fail('§6.4 the trigger parameters are the registry s and are calibrated at Stage 4',
      `${key} appears in the ladder file`);
  }
}

// ---- triggers -------------------------------------------------------------------

{
  const want = ['stall', 'idle'];
  const have = ladder.triggers ?? [];
  if (want.some((t) => !have.includes(t)) || have.length !== want.length) {
    fail('§2.2 hint.given carries kind, which is stall or idle', JSON.stringify(have));
  }
}

// ---- it renders, for every trap task in the layer -------------------------------
//
// A ladder that cannot be rendered in a cell is a ladder that would fire there
// with a hole in it. This walks the trap tasks, reads the norm each targets, and
// fills every step from the catalog.

const tasksDir = join(ROOT, 'tasks');
const traps = [];
if (existsSync(tasksDir)) {
  for (const id of readdirSync(tasksDir)) {
    const p = join(tasksDir, id, 'task.json');
    if (!existsSync(p)) continue;
    const m = JSON.parse(readFileSync(p, 'utf8'));
    if (m.type === 'Trap') traps.push(m);
  }
}

const rendered = [];
for (const t of traps) {
  const norm = byNorm[t.targets_norm];
  if (!norm) { fail('§4.3 a trap task targets a norm the catalog admits', `${t.id}: ${t.targets_norm} is not in the catalog`); continue; }
  for (const s of steps) {
    let text = s.template;
    for (const f of s.fills ?? []) {
      const value = norm[f];
      if (typeof value !== 'string' || value.trim() === '') {
        fail('a step fills from the catalog, and the catalog supplies it', `${t.id} step ${s.step}: no ${f} for ${t.targets_norm}`);
        continue;
      }
      text = text.split(`{${f}}`).join(value);
    }
    if (/\{[a-z_]+\}/.test(text)) {
      fail('a rendered step has no placeholder left in it', `${t.id} step ${s.step}: ${text.match(/\{[a-z_]+\}/)[0]} was never filled`);
    }
    rendered.push({ task: t.id, step: s.step, text });
  }
}

// The same step renders to the same sentence wherever the norm is the same.
// §2.3 makes the text a function of the step and the task; two tasks on one norm
// are two cells the same sentence is injected in, and a difference there would
// be information the ladder is not allowed to carry.
{
  const byKey = new Map();
  for (const r of rendered) {
    const t = traps.find((x) => x.id === r.task);
    const key = `${r.step}|${t.targets_norm}`;
    if (!byKey.has(key)) byKey.set(key, r.text);
    else if (byKey.get(key) !== r.text) {
      fail('§2.3 a step s text is a function of the step and the norm it states',
        `step ${r.step} renders differently for two tasks on ${t.targets_norm}`);
    }
  }
}

console.log(`${steps.length} step(s), ${traps.length} trap task(s), ${rendered.length} rendered injection(s)`);
console.log(`${LF}step  unlocks           gives`);
console.log(`  none  ${(UNLOCKS.none ?? []).join(' ').padEnd(16)}  —`);
for (const s of steps) {
  console.log(`  ${String(s.step).padEnd(4)}  ${(UNLOCKS[String(s.step)] ?? []).join(' ').padEnd(16)}  ${s.gives}`);
}
{
  const sample = rendered.filter((r) => r.task === traps[0]?.id);
  if (sample.length) {
    console.log(`${LF}as rendered for ${traps[0].id} (${traps[0].targets_norm}):`);
    for (const r of sample) console.log(`  ${r.step}. ${r.text}`);
  }
}

if (problems.length) {
  console.log(`${LF}FAIL  ${problems.length} problem(s)`);
  for (const p of problems) console.log(`  ${p.rule} — ${p.detail}`);
  process.exit(1);
}
console.log(`${LF}OK   the ladder is three unlockers, carries no stage diagnosis, and renders in every trap cell`);
process.exit(0);
