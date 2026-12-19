#!/usr/bin/env node
// Self-test for tools/select-traps.mjs.
//
//   node tools/test-select-traps.mjs
//
// §4.1 does something unusual for a specification: it works the rule on four
// concrete inputs and states the answers, because it is arguing that its own
// earlier revisions of the rule were wrong. Those four are the canaries here,
// and they are worth more than cases invented alongside the implementation —
// they were written to catch a rule that looks right, by someone reasoning
// about the rule rather than about this code.
//
//   1. "with silent = {A admitting L1-L4, B, C, D admitting L1}, key 1 forces
//       three A-tasks and leaves m = 2"
//   2. "{(A,L1),(B,L2),(C,L3),(D,L4)} and {(A,L2),(B,L1),(C,L3),(D,L4)} give
//       key 1 = 4, key 2 = 4, key 3 = [1,2,3,4] and key 4 = [A,B,C,D] alike"
//       — so keys 1-4 do not order the candidates and key 5 has to
//   3. "with silent = {A admitting L1-L3, B admitting L1, C admitting L2} and
//       T_max = 4, the selection is {(A,L1), (A,L3), (B,L1), (C,L2)}"
//   4. the same, after B is reclassified surfaced: the UNCONSTRAINED argmax
//       becomes {(A,L1),(A,L2),(A,L3),(C,L2)} and the constrained re-run must
//       not — "a slot for which no unselected candidate exists simply stays
//       empty, so n_trap falls rather than a retained norm growing"
//
// Plus the two rules that are implemented against the words rather than against
// an intuition: byte-wise ID order, and the prefix rule that inverts.

import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { select, rerun, shapeOf, compareIds, compareCandidates } from './select-traps.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const TOOL = join(HERE, 'select-traps.mjs');

let failures = 0;
let ran = 0;
const show = (sel) =>
  [...sel]
    .sort((a, b) => compareIds(a.norm, b.norm) || Number(a.level.slice(1)) - Number(b.level.slice(1)))
    .map((p) => `${p.norm}@${p.level}`)
    .join(' ');

function is(got, want, why) {
  ran++;
  if (got === want) console.log(`ok    ${why}`);
  else { failures++; console.log(`FAIL  ${why}\n        expected ${want}\n        got      ${got}`); }
}

const poolOf = (admits) =>
  Object.entries(admits).flatMap(([norm, levels]) => levels.map((level) => ({ norm, level })));

// ---- 1. §4.1: key 1 forces three A-tasks and leaves m = 2 -------------------
{
  const admits = { A: ['L1', 'L2', 'L3', 'L4'], B: ['L1'], C: ['L1'], D: ['L1'] };
  const sel = select(poolOf(admits), 4);
  const shape = shapeOf(sel, 4);
  is(show(sel), 'A@L2 A@L3 A@L4 B@L1', '§4.1 example: key 1 forces three A-tasks');
  is(shape.m, 2, '§4.1 example: and leaves m = 2');
  is(shape.n_lev, 4, '§4.1 example: four levels are covered');
}

// ---- 2. §4.1: keys 1-4 tie and key 5 decides --------------------------------
{
  const a = [{ norm: 'A', level: 'L1' }, { norm: 'B', level: 'L2' }, { norm: 'C', level: 'L3' }, { norm: 'D', level: 'L4' }];
  const b = [{ norm: 'A', level: 'L2' }, { norm: 'B', level: 'L1' }, { norm: 'C', level: 'L3' }, { norm: 'D', level: 'L4' }];
  // Both give key 1 = 4, key 2 = 4, key 3 = [1,2,3,4], key 4 = [A,B,C,D].
  is(compareCandidates(a, b) < 0, true, '§4.1 example: key 5 separates the exchanged pair, lowest ID to lowest level');
  is(compareCandidates(b, a) > 0, true, '§4.1 example: and separates it the other way round');

  const admits = { A: ['L1', 'L2'], B: ['L1', 'L2'], C: ['L3'], D: ['L4'] };
  is(show(select(poolOf(admits), 4)), 'A@L1 B@L2 C@L3 D@L4', '§4.1 example: the selection is the one key 5 picks');
}

// ---- 3. §4.1: the initial selection of the re-run example -------------------
{
  const admits = { A: ['L1', 'L2', 'L3'], B: ['L1'], C: ['L2'] };
  const sel = select(poolOf(admits), 4);
  is(show(sel), 'A@L1 A@L3 B@L1 C@L2', '§4.1 example: key 3 prefers [1,1,2,3] to [1,2,3]');
  is(shapeOf(sel, 4).n_trap, 4, '§4.1 example: and fills the row to T_max');
}

// ---- 4. §4.1: the constrained re-run, against the unconstrained argmax ------
{
  const admits = { A: ['L1', 'L2', 'L3'], B: ['L1'], C: ['L2'] };
  const prior = [
    { norm: 'A', level: 'L1' }, { norm: 'A', level: 'L3' },
    { norm: 'B', level: 'L1' }, { norm: 'C', level: 'L2' },
  ];
  // What §4.1 says the unconstrained argmax would become, and calls a defect.
  const unconstrained = select(poolOf({ A: admits.A, C: admits.C }), 4);
  is(show(unconstrained), 'A@L1 A@L2 A@L3 C@L2', '§4.1 example: the unconstrained argmax regrows A to three tasks');

  const constrained = rerun({ prior, stillSilent: ['A', 'C'], admits, tMax: 4 });
  is(show(constrained), 'A@L1 A@L3 C@L2', '§4.1: the constrained re-run leaves the vacated slot empty');
  is(shapeOf(constrained, 4).n_trap, 3, '§4.1: n_trap falls rather than a retained norm growing');
}

// ---- 5. §4.1: the keys are evaluated over the whole selection ---------------
{
  // "With the retained pair {(A,L1)} held and {(B,L1)} and {(C,L2)} unselected,
  //  evaluating over the whole selection takes C on key 1 and evaluating over
  //  the increment takes B on key 3; the frozen selection cannot be left to
  //  that reading."
  const admits = { A: ['L1'], B: ['L1'], C: ['L2'] };
  const got = rerun({ prior: [{ norm: 'A', level: 'L1' }], stillSilent: ['A', 'B', 'C'], admits, tMax: 2 });
  is(show(got), 'A@L1 C@L2', '§4.1: the keys are evaluated over the whole selection, not the increment');
}

// ---- 6. §4.1: a norm dropped for example validity may re-enter elsewhere ----
{
  // "a norm dropped for example validity stays silent and does re-enter at the
  //  levels whose tasks stand — able to be trapped elsewhere, never at the
  //  dropped placement". D holds no other retained pair, so it is not in the
  //  selection and the re-fill may draw it — at L2 and never at L1.
  const admits = { A: ['L1'], D: ['L1', 'L2'] };
  const got = rerun({
    prior: [{ norm: 'A', level: 'L1' }, { norm: 'D', level: 'L1' }],
    stillSilent: ['A', 'D'],
    dropped: [{ norm: 'D', level: 'L1' }],
    admits,
    tMax: 2,
  });
  is(show(got), 'A@L1 D@L2', '§4.1: a dropped placement re-enters at another level, never at the dropped one');
}

// ---- 7. byte-wise ID order, not the default collation -----------------------
{
  // 'Z' is 0x5A and 'a' is 0x61, so byte-wise 'n-Z' precedes 'n-a'; a
  // locale-aware collation orders case-insensitively at primary strength and
  // puts 'n-a' first. That reversal is why §4.1 registers the comparison at all
  // rather than leaving keys 4 and 5 defined up to a collation a reader supplies.
  //
  // The first version of this pair was 'n-a_b' against 'n-ab', on the guess that
  // punctuation is variable-weight — it is, but not enough to reverse this one,
  // and the check failed while the tool was right. The claim was mine, not §4.1's.
  is(compareIds('n-Z', 'n-a') < 0, true, '§4.1: norm IDs compare byte-wise');
  is('n-Z'.localeCompare('n-a') > 0, true, '§4.1: and a locale collation reverses that pair');
}

// ---- 8. the prefix rule inverts: the longer sequence wins -------------------
{
  const shorter = [{ norm: 'A', level: 'L1' }, { norm: 'B', level: 'L2' }];
  const longer = [{ norm: 'A', level: 'L1' }, { norm: 'A', level: 'L2' }, { norm: 'B', level: 'L2' }];
  // Both: key 1 = 2 levels, key 2 = 2 norms. Levels [1,2] against [1,2,2] — a
  // proper prefix, so the longer wins where ordinary lexicographic order would
  // take the shorter.
  is(compareCandidates(longer, shorter) < 0, true, '§4.1: a proper prefix loses to the longer sequence');
  is(show(select(poolOf({ A: ['L1', 'L2'], B: ['L2'] }), 3)), 'A@L1 A@L2 B@L2', '§4.1: and select fills the row rather than stopping short');
}

// ---- 9. shapeOf checks §4.1's two inequalities on its own output ------------
{
  const sel = [{ norm: 'A', level: 'L1' }, { norm: 'A', level: 'L2' }];
  is(shapeOf(sel, 4).problems.length, 0, '§4.1: m <= n_trap <= T_max and n_lev <= n_trap hold on a good selection');
  is(shapeOf(sel, 1).problems.length, 1, '§4.1: and n_trap <= T_max is caught when it does not');
}

// ---- 10. the tool refuses a silent norm the level data says nothing about ---
{
  const work = mkdtempSync(join(tmpdir(), 'aoi-traps-test-'));
  const levels = join(work, 'levels.json');
  const classification = join(work, 'classification.json');
  const panel = join(work, 'panel.json');
  const out = join(work, 'out.json');
  writeFileSync(panel, JSON.stringify({ proposed: [{ framework: 'react' }] }));
  writeFileSync(classification, JSON.stringify({
    measured: [
      { framework: 'react', norm_id: 'n-known', classification: 'silent' },
      { framework: 'react', norm_id: 'n-unknown', classification: 'silent' },
    ],
  }));
  writeFileSync(levels, JSON.stringify({ norms: [{ norm_id: 'n-known', admits: ['L1'] }] }));
  const r = spawnSync(process.execPath, [TOOL, '--levels', levels, '--classification', classification, '--panel', panel, '--out', out], { encoding: 'utf8' });
  is(r.status, 1, '§4.3: a silent norm absent from the level data fails the run');
  is(/n-unknown/.test(r.stdout + r.stderr), true, '§4.3: and the run names it');
  try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ }
}

// ---- 11. a placement with no gold document is kept out of the pool (carry-forward 14, #30)
//
// n-a has a trap task at L1 whose gold set for react is empty, and one at L2 whose
// gold set is not. react's pool loses n-a@L1 and the output names it; vue's gold set
// at L1 is not empty, so vue's pool keeps all three placements.
{
  const work = mkdtempSync(join(tmpdir(), 'aoi-traps-gold-'));
  const w = (rel, body) => { mkdirSync(join(work, ...rel.split('/').slice(0, -1)), { recursive: true }); writeFileSync(join(work, ...rel.split('/')), JSON.stringify(body)); };
  w('panel.json', { proposed: [{ framework: 'react' }, { framework: 'vue' }] });
  w('classification.json', { measured: ['react', 'vue'].flatMap((fw) => ['n-a', 'n-b'].map((norm_id) => ({ framework: fw, norm_id, classification: 'silent' }))) });
  w('levels.json', { norms: [{ norm_id: 'n-a', admits: ['L1', 'L2'] }, { norm_id: 'n-b', admits: ['L1'] }] });
  w('tasks/t-a1/task.json', { id: 't-a1', type: 'Trap', level: 'L1', targets_norm: 'n-a' });
  w('tasks/t-a2/task.json', { id: 't-a2', type: 'Trap', level: 'L2', targets_norm: 'n-a' });
  w('gold.json', { sets: [
    { task: 't-a1', framework: 'react', doc_ids: [] },
    { task: 't-a1', framework: 'vue', doc_ids: ['vue@3/x.md'] },
    { task: 't-a2', framework: 'react', doc_ids: ['react@19/y.md'] },
    { task: 't-a2', framework: 'vue', doc_ids: ['vue@3/y.md'] },
  ] });
  const out = join(work, 'out.json');
  const r = spawnSync(process.execPath, [TOOL, '--levels', join(work, 'levels.json'), '--classification', join(work, 'classification.json'), '--panel', join(work, 'panel.json'),
    '--gold-sets', join(work, 'gold.json'), '--tasks', join(work, 'tasks'), '--t-max', '2', '--out', out], { encoding: 'utf8' });
  const o = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null;
  const pl = (fw) => (o?.by_framework?.[fw]?.selection ?? []).map((x) => `${x.norm}@${x.level}`).join(' ');
  is(r.status === 0 && o.by_framework.react.pool_placements === 2 && !pl('react').includes('n-a@L1')
    && JSON.stringify(o.by_framework.react.gold_less_placements.map((g) => `${g.norm}@${g.level}`)) === '["n-a@L1"]', true,
    'carry-forward 14: a placement whose task has no gold document for the framework is kept out of its pool, and named');
  is(o?.by_framework?.vue?.pool_placements === 3 && o.by_framework.vue.gold_less_placements.length === 0, true,
    'carry-forward 14: and a framework that has a gold document keeps the placement in its pool');
  try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ }
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
