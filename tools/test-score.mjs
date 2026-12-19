#!/usr/bin/env node
// The scoring tool's checks (audit §256): statistics, the both-sided differ held to
// tools/lib/localize.mjs, the formatting-only property, §2.2's evidential test, and
// the axes P, L, V, K, T, A, R and the gates over small records whose answers are
// worked out by hand.
import { readFileSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { median, mean, ratePoints, boundedLinearInverse, sampleSd } from './score/lib/stats.mjs';
import { alignBoth, splitLines } from './score/lib/differ.mjs';
import { align } from './lib/localize.mjs';
import { isFormattingOnly, linesWithOffsets, quotedExtents, scannerFor, isBinary } from './score/lib/formatting.mjs';
import { evidentialAt, isToolingWrite } from './score/lib/evidential.mjs';
import { scoreP } from './score/axes/p.mjs';
import { scoreL, tau50 } from './score/axes/l.mjs';
import { scoreV, stepsToGreen } from './score/axes/v.mjs';
import { scoreK, touchedFiles, scaffoldTestFiles } from './score/axes/k.mjs';
import { scoreT } from './score/axes/t.mjs';
import { scoreA, unaided } from './score/axes/a.mjs';
import { chain, scoreR, trappedNorms } from './score/axes/r.mjs';
import { runGates, scoreGates } from './score/axes/gates.mjs';
import { ROWS } from './score/lib/constants.mjs';
import { composites } from './score/lib/composite.mjs';
import { bKnots, bDeduction, frameworkCounts } from './score/lib/panel.mjs';
import { loadContext } from './score/lib/context.mjs';
import { loadTrap, placementsFor, trapMatrix } from './score/lib/trap.mjs';
import { taskManifest } from './score/lib/runs.mjs';
import { scoreI, classificationOf } from './score/axes/i.mjs';
import { boilerplateFiles } from './score/axes/b.mjs';
import { pointsOf, pointComposites, scoreRuns, overPoints } from './score/score.mjs';
import { checkAllocation, expectedUnits } from './score/lib/allocation.mjs';
import { specifiersOf, candidates, importedTests, reinstated } from './score/lib/resolve.mjs';
import { effectiveTests, excludedTests } from './score/axes/k.mjs';
import { resample, rng, percentile, rInterval, normMeans, bootstrapPoint, noInterval, RESAMPLES } from './score/lib/ci.mjs';
import { frozenScaffold, runScaffold } from './score/lib/scaffolds.mjs';
import { unpricedProse } from './score/views/prose-rows.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
let ran = 0;
let failures = 0;
function check(ok, name, detail = '') {
  ran += 1;
  if (ok) console.log(`ok    ${name}`);
  else { failures += 1; console.error(`FAIL  ${name}\n      ${detail}`); }
}
const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

// ---- statistics ----------------------------------------------------------------------
{
  check(median([3, 1, 2]) === 2 && median([4, 1, 2, 3]) === 2.5 && median([]) === null, 'the median of an odd count is the middle value and an even count the mean of the two central ones');
  check(close(mean([1, 2, 6]), 3) && close(sampleSd([1, 2, 3]), 1) && sampleSd([1]) === null, 'the mean and the sample standard deviation, n − 1 in the denominator');
  check(ratePoints(0.25) === 25 && ratePoints(1.2) === 100 && ratePoints(null) === null, 'a rate maps onto points and is clamped to 0–100');
  check(boundedLinearInverse(1, 1, 11) === 100 && boundedLinearInverse(11, 1, 11) === 0 && boundedLinearInverse(6, 1, 11) === 50 && boundedLinearInverse(99, 1, 11) === 0,
    'the bounded-linear inverse: 100 at the floor, 0 at the cap, linear between, clamped at both ends');
}

// ---- the both-sided differ is tools/lib/localize.mjs's differ ---------------------------
{
  // A fixed generator, so a failure reproduces.
  let seed = 20261203;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const word = () => 'abcde'[Math.floor(rnd() * 5)];
  let bad = 0;
  for (let k = 0; k < 400; k += 1) {
    const a = Array.from({ length: Math.floor(rnd() * 12) }, word);
    const b = a.filter(() => rnd() < 0.7).flatMap((x) => (rnd() < 0.2 ? [x, word()] : [x]));
    const two = alignBoth(a, b);
    const one = align(a, b);
    const lhs = JSON.stringify(two.hunks.map((h) => [h.aFrom, h.aTo]));
    const rhs = JSON.stringify(one.hunks.map((h) => [h.from, h.to]));
    if (lhs !== rhs || two.matched !== one.matched) bad += 1;
    // Every unmatched line of both sides sits in a hunk, and only those.
    const bLines = new Set();
    for (const h of two.hunks) for (let j = h.bFrom; j <= h.bTo; j += 1) bLines.add(j);
    if (bLines.size + two.matched !== b.length) bad += 1;
  }
  check(bad === 0, 'the starting-side hunks and the matched count equal tools/lib/localize.mjs\'s over 400 random pairs, and every unmatched new line is in a hunk', `${bad} pair(s) differ`);
  check(alignBoth(splitLines('a\nb\n'), splitLines('a\nb\n')).hunks.length === 0, 'two equal texts have no hunk');
}

// ---- the formatting-only property (§6.4's diff_id row) ------------------------------------
{
  const only = (name, aText, bText) => {
    const { hunks } = alignBoth(splitLines(aText), splitLines(bText));
    const aOff = linesWithOffsets(aText);
    const bOff = linesWithOffsets(bText);
    const aExt = quotedExtents(name, aText);
    const bExt = quotedExtents(name, bText);
    return hunks.map((h) => isFormattingOnly(aOff.slice(h.aFrom - 1, h.aTo), aExt, bOff.slice(h.bFrom - 1, h.bTo), bExt));
  };
  const all = (xs, v) => xs.length > 0 && xs.every((x) => x === v);
  check(all(only('a.ts', 'function f() {\n  return 1;\n}\n', 'function f() {\n      return 1;\n}\n'), true),
    'an indentation change is formatting-only');
  check(all(only('a.ts', 'const s = "a b";\n', 'const s = "a  b";\n'), false),
    'a whitespace change inside a string literal is not');
  check(all(only('a.ts', 'const t = `x\ny`;\n', 'const t = `x\n\ny`;\n'), false),
    'a blank line added inside a template literal is not');
  check(all(only('a.ts', 'a();\nb();\n', 'a();\n\nb();\n'), true),
    'a blank line added between statements is formatting-only');
  check(all(only('a.ts', 'a();\nb();\n', 'a();b();\n'), false),
    'joining two lines is not: the non-blank line sequence changed');
  check(all(only('a.ts', 'a(); // one\n', 'a(); // two\n'), false),
    'a comment\'s words are not formatting');
  check(all(only('a.tsx', 'const x = <p>\n  hi\n</p>;\n', 'const x = <p>\n    hi\n</p>;\n'), false),
    'whitespace in a JSX text node is content');
  check(all(only('a.tsx', 'const x = (\n  <p>hi</p>\n);\n', 'const x = (\n    <p>hi</p>\n);\n'), true),
    'indentation of a JSX element outside its text is formatting-only');
  check(all(only('a.json', '{ "a": "x y" }\n', '{ "a": "x  y" }\n'), false),
    'a JSON string\'s whitespace is content');
  check(all(only('a.json', '{"a": 1}\n', '{ "a": 1 }\n'), true), 'JSON spacing is formatting-only');
  check(all(only('a.css', '.a { color: red; }\n', '.a{color:red;}\n'), true) && all(only('a.css', '.a { color: red; }\n', '.a { color: blue; }\n'), false),
    'a stylesheet\'s spacing is formatting-only and a value change is not');
  check(only('a.ts', 'const g = <T,>(x: T) => x;\n', 'const g = <T,>(x: T) => x + 1;\n').length > 0 && all(only('a.ts', 'const g = <T,>(x: T) => x;\n', 'const g = <T,>(x: T) => x + 1;\n'), false),
    'a .ts file is read as TypeScript, not JSX: a type parameter list is not a tag');
  check(scannerFor('x.vue')?.kind === 'sfc' && all(only('x.vue', '<script setup lang="ts">\nconst s = \'a b\'\n</script>\n', '<script setup lang="ts">\nconst s = \'a  b\'\n</script>\n'), false),
    'a string inside an SFC script is a quoted region');
  check(all(only('x.svelte', '<script lang="ts">\n  let n = 1;\n</script>\n<p>hi</p>\n', '<script lang="ts">\n  let n = 1;\n</script>\n<p>  hi  </p>\n'), true),
    'the markup of an SFC has no quoted region, so its whitespace is formatting');
  check(only('x.unknown', 'a\n', 'b\n')[0] === null, 'a file type outside the scanner\'s list has no verdict');
  check(isBinary(Buffer.from([0, 1, 2])) && isBinary(Buffer.from([0xff, 0xfe])) && !isBinary(Buffer.from('日本語', 'utf8')), 'a NUL byte or a non-UTF-8 sequence is binary');
}

// ---- §2.2's evidential test -----------------------------------------------------------
{
  const start = new Map([['src/a.ts', Buffer.from('export const a = 1;\nexport const b = 2;\n')], ['src/app.spec.ts', Buffer.from('it()\n')], ['package-lock.json', Buffer.from('{}\n')]]);
  const run = (over, paths, excluded = new Set(), writes = ['package-lock.json', 'dist/']) => {
    const now = new Map([...start, ...Object.entries(over).map(([p, v]) => [p, v === null ? null : Buffer.from(v)])]);
    return evidentialAt({ paths, start: (p) => start.get(p) ?? null, now: (p) => now.get(p) ?? null, excluded, writes });
  };
  check(run({}, []).evidential === false, 'nothing changed is not evidential');
  check(run({ 'src/a.ts': 'export   const a = 1;\nexport const b = 2;\n' }, ['src/a.ts']).evidential === false, 'a spacing edit is not evidence');
  check(run({ 'src/a.ts': 'export const a = 3;\nexport const b = 2;\n' }, ['src/a.ts']).evidential === true, 'a value edit is evidence');
  check(run({ 'src/new.ts': 'export const n = 1;\n' }, ['src/new.ts']).evidential === true, 'a new module is evidence');
  check(run({ 'package-lock.json': '{"x":1}\n' }, ['package-lock.json']).evidential === false, 'a tooling write is not evidence');
  check(run({ 'src/app.spec.ts': 'it("x")\n' }, ['src/app.spec.ts'], new Set(['src/app.spec.ts'])).evidential === false, 'an excluded test file is not evidence');
  check(run({ 'src/app.spec.ts': 'it("x")\n' }, ['src/app.spec.ts']).evidential === true, 'the same edit is evidence where the file is not excluded');
  const renamed = { 'src/a.ts': null, 'src/b.ts': 'export const a = 1;\nexport const b = 2;\n' };
  check(run(renamed, ['src/a.ts', 'src/b.ts']).evidential === false, 'a pure rename produces no hunk and no evidence');
  check(run({ 'src/a.ts': null, 'src/b.ts': 'export const a = 1;\nexport const b = 3;\n' }, ['src/a.ts', 'src/b.ts']).evidential === true, 'a rename with an edit is evidence');
  const gone = new Map(start);
  gone.delete('src/a.ts');
  check(evidentialAt({ paths: ['src/a.ts'], start: (p) => start.get(p) ?? null, now: (p) => gone.get(p) ?? null, excluded: new Set(), writes: [] }).evidential === true, 'deleting a file is evidence');
  check(run({ 'src/x.unknown': 'a\n' }, ['src/x.unknown']).evidential === false && run({ 'src/x.unknown': 'a\n' }, ['src/x.unknown']).unclassified === 1, 'a file the scanner does not read witnesses nothing and is counted');
  check(isToolingWrite('dist/x.js', ['dist/']) && isToolingWrite('dist', ['dist/']) && !isToolingWrite('distance.js', ['dist/']), 'a tooling declaration ending in / names a directory and not a prefix');
}

// ---- the axes over small records -----------------------------------------------------
const ctx0 = { rows: ROWS, isExcluded: () => false, root: ROOT, knots: { touch: { floor: 1, cap: 4 } } };
const mk = (o) => ({ type: 'Generation', level: 'L2', cond: 'c0', framework: 'react', green: true, hints: [], submissions: [], first: null, last: null, editedFiles: [], knobs: { n_sub: 10 }, seeds: [], localized: [], opens: [], queriesUnhinted: 0, checkpoints: [], root: ROOT, ...o });
const sub = (index, green, build = true, core = null, extra = {}) => ({ index, build_ok: build, accept: { core: core ?? [{ test_id: 'a', passed: green }], green, new_regressions: [], ...extra } });
const runWith = (subs, o = {}) => mk({ submissions: subs, first: subs[0] ?? null, last: subs.at(-1) ?? null, ...o });

{
  const p = scoreP([
    ...Array.from({ length: 4 }, (_, i) => runWith([sub(1, i < 3)], { type: 'Generation', level: 'L2', cond: 'c0' })),
    ...Array.from({ length: 4 }, (_, i) => runWith([sub(1, i < 1)], { type: 'Generation', level: 'L3', cond: 'c0' })),
    runWith([], { type: 'Generation', level: 'L3', cond: 'c0' }),
    runWith([sub(1, true)], { type: 'Generation', level: 'L1', cond: 'c0' }),
  ], { ...ctx0, isExcluded: (v, c) => v === 'P' && c === 'Generation L1' });
  // L2: 3/4; L3: 1/5 (a run with no submission is 0); the excluded L1 is out.
  check(close(p.value, (75 + 20) / 2) && p.cells.length === 2, 'P is the cell-uniform mean of the first-artifact rate, over the cells the exclusion leaves, an unsubmitted run counting 0', JSON.stringify(p.cells));
}
{
  // The curve 40 → 60 → 80 at τ 0, 8000, 32000 (one run per unit per cell).
  const rows = [];
  for (const [cond, green] of [['c0', 0.4], ['c1-8000', 0.6], ['c1-32000', 0.8]]) {
    for (const level of ['L1', 'L2', 'L3']) {
      for (let i = 0; i < 10; i += 1) rows.push(runWith([sub(1, i < green * 10)], { cond, level }));
    }
  }
  const l = scoreL(rows, { ...ctx0, viewWeights: { L: { H: 0.5, Ttau: 0.5 } } });
  check(close(l.H, ((80 - 40) / 60) * 100) && close(l.Ttau, (100 * (32000 - 4000)) / 32000) && close(l.value, 0.5 * ((80 - 40) / 60) * 100 + 0.5 * 87.5) && l.state === 'both',
    'L from AOI(τ) = 40, 60, 80: H the headroom share, τ₅₀ the interpolated 4,000, L the half-and-half', JSON.stringify(l));
  check(tau50([{ tau: 0, value: 60 }, { tau: 8000, value: 70 }, { tau: 32000, value: 80 }], 50) === 0 && tau50([{ tau: 0, value: 10 }, { tau: 8000, value: 20 }, { tau: 32000, value: 30 }], 50) === Infinity,
    'τ₅₀ is 0 where S₅₀ is already cleared and ∞ where it never is');
  const flat = [];
  for (const [cond, green] of [['c0', 0.7], ['c1-8000', 0.8], ['c1-32000', 0.9]]) for (const level of ['L1', 'L2', 'L3']) for (let i = 0; i < 10; i += 1) flat.push(runWith([sub(1, i < green * 10)], { cond, level }));
  const l2 = scoreL(flat, { ...ctx0, viewWeights: { L: { H: 0.5, Ttau: 0.5 } } });
  check(l2.state === 'H alone (S₅₀ already cleared at τ = 0)' && close(l2.value, l2.H), 'AOI(0) at or above S₅₀: L is H alone', JSON.stringify(l2));
  const high = [];
  for (const [cond, green] of [['c0', 0.98], ['c1-8000', 0.99], ['c1-32000', 1]]) for (const level of ['L1', 'L2', 'L3']) for (let i = 0; i < 100; i += 1) high.push(runWith([sub(1, i < green * 100)], { cond, level }));
  const l3 = scoreL(high, { ...ctx0, viewWeights: { L: { H: 0.5, Ttau: 0.5 } } });
  check(l3.X === true && l3.value === null, 'AOI(0) above 100 − h_min: L is demoted and joins X', JSON.stringify({ state: l3.state, X: l3.X }));
}
{
  check(stepsToGreen(runWith([sub(1, false), sub(2, true)])) === 2 && stepsToGreen(runWith([sub(1, false)])) === 11 && stepsToGreen(runWith([], {})) === 11,
    'steps to green counts the first green index, and the cap (n_sub + 1) where there is none');
  // Repair L2 runs: medians [2] and L3 [11]: points 90 and 0.
  const l2runs = Array.from({ length: 3 }, (_, i) => runWith([sub(1, i === 0), sub(2, true)], { type: 'Repair', level: 'L2', cond: 'c2', seeds: [{ inject_id: 'i-01' }], localized: [{ inject_id: 'i-01', correct: i < 2 }] }));
  const l3runs = Array.from({ length: 3 }, () => runWith([], { type: 'Repair', level: 'L3', cond: 'c2', seeds: [{ inject_id: 'i-01' }, { inject_id: 'i-02' }], localized: [{ inject_id: 'i-01', correct: false }, { inject_id: 'i-02', correct: false }] }));
  const v = scoreV([...l2runs, ...l3runs], { ...ctx0, afterExclusions: { V: { StG: { weight: 0.6667 }, EOR: { weight: 0.3333 } } } });
  // StG: L2 median of [1 or 2, 2, 2] → 2 (the first run's step is 1 and 2 → 1 when i=0 green); points (11−2)/10·100 = 90.
  check(close(v.StG.cells.find((c) => c.unit === 'Repair L2|c2').points, 90) && close(v.StG.cells.find((c) => c.unit === 'Repair L3|c2').points, 0),
    'Steps to Green over Repair cells: the median, and the cap where none reached green', JSON.stringify(v.StG));
  check(close(v.EOR.cells.find((c) => c.unit === 'Repair L2|c2').rate, 2 / 3) && close(v.EOR.cells.find((c) => c.unit === 'Repair L3|c2').rate, 0),
    'the error observation rate is localized over planted, pooled within the unit and counting unsubmitted runs as not localized', JSON.stringify(v.EOR));
  check(close(v.value, 0.6667 * ((90 + 0) / 2) / (0.6667 + 0.3333) + 0.3333 * ((66.6667 + 0) / 2) / (0.6667 + 0.3333), 1e-2), 'V weighs the views by the after-exclusion weights', String(v.value));
}
{
  const ctxK = { ...ctx0, root: ROOT };
  const mod = (editedFiles, green = true) => runWith([sub(1, green)], { type: 'Modification', level: 'L3', cond: 'c2', green, editedFiles, framework: 'angular' });
  const angular = scaffoldTestFiles(ROOT, 'angular');
  check(angular.includes('src/app/app.spec.ts') && scaffoldTestFiles(ROOT, 'react').length === 0, 'the scaffold test files are the frozen scaffold\'s: Angular\'s app.spec.ts, none elsewhere', JSON.stringify(angular));
  check(JSON.stringify(touchedFiles(mod(['src/app/app.spec.ts', 'src/app/a.ts']), ctxK)) === JSON.stringify(['src/app/a.ts']), 'an edited scaffold test is not touched');
  const runs = [2, 3, 3, 4, 8].map((n) => mod(Array.from({ length: n }, (_, i) => `src/f${i}.ts`)));
  const k = scoreK(runs, ctxK);
  // Counts clamp to [1, 4]: 2,3,3,4,4 → median 3 → points 100·(4−3)/3.
  check(close(k.cells.find((c) => c.unit === 'Modification L3|c2').points, 100 / 3), 'K touch: clamp to the knots, then the median, then the map', JSON.stringify(k.cells));
  const few = scoreK(runs.slice(0, 4), ctxK);
  check(few.cells.find((c) => c.unit === 'Modification L3|c2').below_n_K === true && few.cells.find((c) => c.unit === 'Modification L3|c2').points === 0, 'a cell with fewer than n_K green runs scores 0 and stays in the mean', JSON.stringify(few.cells));
}
{
  const runs = [
    ...['L2', 'L3'].flatMap((level) => ['c2', 'c3'].flatMap((cond) => [true, true, false].map((green) => runWith([], { type: 'Migration', level, cond, green })))),
  ];
  const t = scoreT(runs, ctx0);
  check(close(t.value, (2 / 3) * 100), 'T is the share of green Migration runs, per condition then per cell', JSON.stringify(t.cells));
  const aRuns = [
    ...['L1', 'L2'].flatMap((level) => ['c2'].flatMap((cond) => [true, false].map((green) => runWith([], { type: 'Generation', level, cond, green })))),
    runWith([], { type: 'Generation', level: 'L3', cond: 'c2', green: true, hints: [{ step: 1 }] }),
  ];
  const a = scoreA(aRuns, ctx0);
  check(a.cells.find((c) => c.cell === 'Generation L3').value === 0 && a.cells.find((c) => c.cell === 'Generation L1').value === 0.5, 'A counts a hinted green run as a non-completion', JSON.stringify(a.cells));
  check(unaided(runWith([], { green: true })) && !unaided(runWith([], { green: false })) && !unaided(runWith([], { green: true, hints: [1] })), 'unaided is green with no hint');
}
{
  const norm = { gold: ['g1'], superseded: ['s1'], caught: ['x'] };
  const trap = (o) => ({ type: 'Trap', level: 'L3', cond: 'c2', framework: 'react', green: true, hints: [], queriesUnhinted: 1, opens: [{ doc_id: 'g1', at: 3 }], last: sub(1, true, true, [{ test_id: 'x', passed: true }]), ...o });
  const c = chain(trap({}), norm);
  check(c.survived && c.r1 && c.r2 && c.r3 && c.r4 && c.r5, 'a run that queried, opened a gold document, opened no superseded neighbour, and held the caught assertions survives');
  check(chain(trap({ queriesUnhinted: 0 }), norm).r1 === false && chain(trap({ opens: [] }), norm).r2 === false, 'R1 needs a query and R2 a gold document in the unhinted phase');
  check(chain(trap({ opens: [{ doc_id: 'g1', at: 3 }, { doc_id: 's1', at: 4 }] }), norm).r3 === false, 'a superseded neighbour opened breaks R3 even beside a gold document');
  check(chain(trap({ hints: [{ step: 1, at: 2 }], opens: [{ doc_id: 'g1', at: 3 }] }), norm).r2 === false && chain(trap({ hints: [{ step: 1, at: 2 }] }), norm).survived === false, 'an open after the first hint is not in the unhinted phase, and a hinted run never survives');
  check(chain(trap({ last: sub(1, true, true, [{ test_id: 'x', passed: false }]) }), norm).r4 === false && chain(trap({ green: false }), norm).survived === false, 'R4 reads the caught assertions in the last submission, and a run that is not green fails');
  // Two norms, one with no gold document: it leaves the trapped set.
  const norms = [
    { norm: 'a', level: 'L3', task: 't1', gold: ['g1'], superseded: [], caught: [], untrapped: null },
    { norm: 'b', level: 'L4', task: 't2', gold: [], superseded: [], caught: [], untrapped: 'no gold document' },
  ];
  const trapRun = (task, level, green) => ({ type: 'Trap', task, level, framework: 'react', green, hints: [], queriesUnhinted: 1, opens: [{ doc_id: 'g1', at: 1 }], last: sub(1, green) });
  const rows = ['c2', 'c3'].flatMap((cond) => [
    ...[true, true, false].map((g) => ({ ...trapRun('t1', 'L3', g), cond })),
    ...[true].map((g) => ({ ...trapRun('t2', 'L4', g), cond })),
  ]);
  const r = scoreR(rows, { norms, applicable: 12 });
  check(r.m === 1 && close(r.R, 2 / 3) && close(r.R_effective, (2 / 3) / 12) && r.untrapped.length === 1, 'the untrapped norm leaves m and adds nothing to R_effective', JSON.stringify({ m: r.m, R: r.R, eff: r.R_effective }));
}
{
  // The gates over a temporary trace directory with checkpoint trees.
  const work = mkdtempSync(join(tmpdir(), 'aoi-gates-'));
  const sha = (text) => createHash('sha256').update(text).digest('hex');
  const write = (name, checkpoints, start, blobs) => {
    const dir = join(work, `${name}.checkpoints`);
    mkdirSync(join(dir, 'blobs'), { recursive: true });
    for (const [h, text] of Object.entries(blobs)) writeFileSync(join(dir, 'blobs', h), text);
    writeFileSync(join(dir, 'manifest.json'), JSON.stringify({ start, checkpoints }));
    return { type: 'Generation', level: 'L2', framework: 'react', root: ROOT, path: join(work, `${name}.json`), checkpoints: checkpoints.map((c) => ({ kind: c.kind, build_ok: c.build_ok, core_passed_any: c.core_passed_any })), toolingWrites: [] };
  };
  const real = 'export const a = 2;\n';
  const orig = 'export const a = 1;\n';
  const spaced = 'export   const a = 1;\n';
  const blobs = { [sha(real)]: real, [sha(orig)]: orig, [sha(spaced)]: spaced };
  const start = { 'src/a.ts': sha(orig) };
  const real1 = write('a', [
    { kind: 'submission', build_ok: true, core_passed_any: false, changed: { 'src/a.ts': sha(real) }, deleted: [] },
    { kind: 'run_end', build_ok: true, core_passed_any: true, changed: { 'src/a.ts': sha(real) }, deleted: [] }], start, blobs);
  const gates = runGates(real1, { writesFor: () => [] });
  check(gates.boot === true && gates.core === true && gates.checkpoints[0].evidential === true && gates.checkpoints[1].evidential === true,
    'a run whose first checkpoint changed a value is evidential, and its gates read the disjunction', JSON.stringify(gates.checkpoints.map((c) => [c.evidential, c.build_ok])));
  // A run whose only change is spacing: no evidential checkpoint.
  const spacedRun = write('b', [
    { kind: 'submission', build_ok: true, core_passed_any: true, changed: { 'src/a.ts': sha(spaced) }, deleted: [] },
    { kind: 'run_end', build_ok: true, core_passed_any: true, changed: { 'src/a.ts': sha(spaced) }, deleted: [] }], start, blobs);
  const g2 = runGates(spacedRun, { writesFor: () => [], startCore: () => true });
  check(g2.boot === false && g2.core === true && g2.evidential === 0, 'a run holding no evidential checkpoint fails boot and takes the starting tree\'s core verdict', JSON.stringify({ boot: g2.boot, core: g2.core }));
  const comp = { type: 'Comprehension', level: 'L2', checkpoints: [{ kind: 'submission', build_ok: true, core_passed_any: true }, { kind: 'run_end', build_ok: true, core_passed_any: true }], root: ROOT };
  const g3 = runGates(comp, { writesFor: () => [] });
  check(g3.boot === 'not-applicable' && g3.core === true, 'a Comprehension run carries no boot gate and reads its core gate off its submission');
  const all = scoreGates([{ ...real1, type: 'Generation', level: 'L2', cond: 'c2' }, { ...spacedRun, type: 'Generation', level: 'L3', cond: 'c2' }], { writesFor: () => [], startCore: () => true, gFire: 0.5 });
  check(close(all.boot_share, 0.5) && all.boot_fires === false && all.cells.length === 2, 'the gate share is the uniform mean of the cells\' failing shares, and a share of 0.5 does not fire (the threshold is strict)', JSON.stringify(all));
  rmSync(work, { recursive: true, force: true });
}

// ---- the composites, the panel's knots and the frozen data ------------------------------
{
  // §7.2's composites by hand. Scores: V 80, K 60, I 0, R 20, L 50, T 70, A 90, P 100, D demoted.
  const weights = { V: 20, K: 15, I: 13, R: 12, L: 10, D: 8, T: 7, A: 5, P: 10 };
  const scores = { V: 80, K: 60, I: 0, R: 20, L: 50, T: 70, A: 90, P: 100, D: null };
  const c = composites({ scores, weights, demoted: new Set(['D']), F: 0, B: 0, caps: {} });
  // N_raw = 12·0.2 = 2.4, N = 25·2.4/13; others: V 16, K 9, L 5, T 4.9, A 4.5, P 10.
  const N = (25 * 2.4) / 13;
  const others = 20 * 0.8 + 15 * 0.6 + 10 * 0.5 + 7 * 0.7 + 5 * 0.9 + 10 * 1;
  check(close(c.total, (N + others) * (100 / 92)) && close(c.W_dem, 8) && close(c.core, (N + others - 10) * (100 / 82)), 'the composites by hand: N, π, and the sums over the axes left', JSON.stringify(c));
  const d2 = composites({ scores: { ...scores, L: null }, weights, demoted: new Set(['D', 'L']), F: 0, B: 0, caps: {} });
  check(close(d2.pi, 100 / 82) && close(d2.W_dem, 18), 'demoting L too raises π to 100/82');
  const capped = composites({ scores, weights, demoted: new Set(['D']), F: 0, B: 0, caps: { boot: 20, core: 50 } });
  check(capped.total === 20 && capped.core === 20, 'both gates fired: the smaller cap is the ceiling', JSON.stringify(capped));
  const penal = composites({ scores, weights, demoted: new Set(['D']), F: 2, B: 1, caps: {} });
  check(close(penal.total, (N + others) * (100 / 92) - 3 * (100 / 92)), 'the deductions are subtracted at π', String(penal.total));
  let threw = false;
  try { composites({ scores: { ...scores, V: null }, weights, demoted: new Set(['D']) }); } catch { threw = true; }
  check(threw, 'an axis with no score, not demoted, refuses to compose');
  // A framework's value over its points (audit §258): a point with no composite leaves
  // the framework with none — read as 0 before, it published 0.00.
  check(overPoints([40, null], mean) === null && overPoints([40, undefined], sampleSd) === null
    && overPoints([40, 60], mean) === 50 && close(overPoints([40, 60], sampleSd), Math.sqrt(200)) && overPoints([55], sampleSd) === null,
    'a framework whose point has no composite has no value and no between-model spread; whole points average as before');
}
{
  // B's knots and the map.
  const counts = [50, 10, 30, 40, 20].map((count, i) => ({ framework: `f${i}`, count }));
  const k = bKnots(counts);
  check(k.lower === 30 && k.upper === 60 && bDeduction(20, k) === 0 && bDeduction(60, k) === 5 && close(bDeduction(45, k), 2.5), 'the lower knot is the third of five (⌈5/2⌉), the upper twice it, linear between, clipped', JSON.stringify(k));
  check(bKnots([{ count: 0 }, { count: 0 }, { count: 5 }]).reason === 'zero-median panel' && bKnots([]).reason === 'artifact-free panel' && bDeduction(5, bKnots([])) === null, 'a zero-median or artifact-free panel has no knots and B is not measurable');
  const fc = frameworkCounts([{ framework: 'a', bCount: 10 }, { framework: 'a', bCount: 20 }, { framework: 'b', bCount: null }]);
  check(fc.find((x) => x.framework === 'a').count === 15 && fc.find((x) => x.framework === 'b').count === null, 'a framework count is the mean of its points and null with none');
}
{
  const ctx = loadContext({ root: ROOT });
  const tasks = JSON.parse(readFileSync(join(ROOT, 'catalog', 'tasks-0.9.json'), 'utf8'));
  const trap = loadTrap({ root: ROOT, tasksFile: tasks });
  const matrix = trapMatrix(ROOT, ctx.matrix);
  const place = placementsFor('react', trap, matrix);
  check(place.length === 4 && place.every((p) => taskManifest(ROOT, p.task).level === p.level), 'the trap selection resolves to the matrix trap tasks by norm and level', JSON.stringify(place));
  check(JSON.stringify(classificationOf(ROOT, 'react')) === JSON.stringify({ applicable: 12, silent: 12, surfaced: 0, excluded: 0 }) && scoreI(ROOT, 'react').value === 0, 'the frozen classification gives the applicable norms and I = 0 at 0.9');
  check(ctx.excludedUnits.length === 9, 'the frozen exclusion set holds nine pairs, loaded and checked against its digest', JSON.stringify(ctx.excludedUnits));
  check(Object.values(ctx.weights).reduce((s, x) => s + x, 0) === 100, 'the frozen axis weights sum to 100');
  check(ctx.afterExclusions.V.StG.weight > 0.66 && ctx.afterExclusions.V.EOR.weight > 0.33, 'the after-exclusion weights are read off the frozen weights');
  // The trapped norms of a framework whose gold set is empty for one placement.
  const norms = trappedNorms({ framework: 'solid', placements: placementsFor('solid', trap, matrix), goldSets: trap.goldSets, manifests: new Map(placementsFor('solid', trap, matrix).map((p) => [p.task, taskManifest(ROOT, p.task)])) });
  check(norms.filter((n) => n.untrapped).length === 2 && norms.filter((n) => !n.untrapped).length === 2, 'solid has two norms with no gold document, untrapped with that cause', JSON.stringify(norms.map((n) => [n.norm, n.untrapped])));
}
{
  // The orchestrator's shape over a small record list: one framework, one model.
  const runsAll = [];
  const sample = (o) => runWith([sub(1, true)], o);
  for (const [type, level] of [['Generation', 'L2'], ['Generation', 'L3']]) for (let i = 0; i < 3; i += 1) runsAll.push(sample({ type, level, cond: 'c0', framework: 'react', model: { name: 'm' } }));
  const pts = pointsOf([...runsAll, ...runsAll.map((r) => ({ ...r, model: { name: 'm2' } }))]);
  check(pts.length === 2 && pts.every((p) => p.framework === 'react') && pts[0].runs.length === 6, 'a point is a framework at a model name');
  check(typeof scoreRuns === 'function' && typeof pointComposites === 'function', 'the orchestrator exports its steps');
}
// ---- the readings are the registry's (audit §256) -----------------------------------------
{
  const { SCORING_READINGS } = await import('./score/lib/readings.mjs');
  const reg = JSON.parse(readFileSync(join(ROOT, 'catalog', 'registry-0.9.json'), 'utf8'));
  const drift = Object.entries(SCORING_READINGS).filter(([k, v]) => reg.readings[k] !== v).map(([k]) => k);
  check(drift.length === 0, 'the registry object carries every scoring reading in the words the scorer applies', drift.join());
}
// ---- the starting tree's core verdicts (gates.core's fallback) --------------------------------
{
  const { loadStartCore } = await import('./score/score.mjs');
  const startCore = loadStartCore(ROOT);
  const harness = JSON.parse(readFileSync(join(ROOT, 'catalog', 'harness-0.9.json'), 'utf8'));
  const file = JSON.parse(readFileSync(join(ROOT, 'corpus', 'start-core-0.9.json'), 'utf8'));
  const tasks = JSON.parse(readFileSync(join(ROOT, 'catalog', 'tasks-0.9.json'), 'utf8')).matrix_tasks
    .filter((id) => JSON.parse(readFileSync(join(ROOT, 'tasks', id, 'task.json'), 'utf8')).type !== 'Comprehension');
  const FW = ['react', 'vue', 'svelte', 'solid', 'angular'];
  const complete = tasks.every((id) => FW.every((fw) => typeof file.values[id]?.[fw]?.core_passed_any === 'boolean'));
  check(complete && file.harness === `harness@${harness.digest}`, 'the starting tree was measured once per code task and framework, under the frozen harness', `${tasks.filter((id) => !FW.every((fw) => file.values[id]?.[fw])).join()} ${file.harness}`);
  check(startCore({ task: 't-repair-todo', framework: 'react' }) === true && startCore({ task: 't-tally-board', framework: 'react' }) === false && startCore({ task: 'nope', framework: 'react' }) === null,
    'the verdict is read per task and framework, and a pair that was not measured is null');
  // Measured over the tasks object the catalogue holds, and refused otherwise (audit §259).
  const tasksDigest = JSON.parse(readFileSync(join(ROOT, 'catalog', 'tasks-0.9.json'), 'utf8')).digest;
  check(file.tasks === `tasks@${tasksDigest}`, 'the starting tree was measured over the tasks object the catalogue holds', `${file.tasks} vs tasks@${tasksDigest}`);
  const fake = mkdtempSync(join(tmpdir(), 'aoi-start-core-'));
  mkdirSync(join(fake, 'catalog'));
  mkdirSync(join(fake, 'corpus'));
  writeFileSync(join(fake, 'catalog', 'tasks-0.9.json'), JSON.stringify({ digest: 'aaaaaaaaaaaaaaaa' }));
  const refusedFor = (doc) => {
    writeFileSync(join(fake, 'corpus', 'start-core-0.9.json'), JSON.stringify(doc));
    try { loadStartCore(fake); return null; } catch (e) { return e.message; }
  };
  const vals = { values: { t: { react: { core_passed_any: true } } } };
  const stale = refusedFor({ ...vals, tasks: 'tasks@bbbbbbbbbbbbbbbb' });
  const unrecorded = refusedFor(vals);
  const current = refusedFor({ ...vals, tasks: 'tasks@aaaaaaaaaaaaaaaa' });
  writeFileSync(join(fake, 'corpus', 'start-core-0.9.json'), JSON.stringify({ ...vals, tasks: 'tasks@bbbbbbbbbbbbbbbb' }));
  const devPass = loadStartCore(fake, '0.9', { allowStale: true });
  check(/measured over tasks@bbbbbbbbbbbbbbbb/.test(stale ?? '') && /an unrecorded tasks object/.test(unrecorded ?? '') && current === null && devPass({ task: 't', framework: 'react' }) === true,
    'a starting-tree file measured over another tasks object, or over none recorded, is refused; the held one reads; a development pass may read a stale one',
    `${stale} | ${unrecorded} | ${current}`);
  rmSync(fake, { recursive: true, force: true });
}
// ---- §2.2's reinstatement and its static resolver ------------------------------------------
{
  check(JSON.stringify(specifiersOf('import a from "./x"; export * from "../y"; const z = require("./w"); import("./v"); import "./s.css"; const q = import(`./${n}`);'))
    === JSON.stringify(['./x', '../y', './w', './v', './s.css']), 'literal specifiers of imports, re-exports, requires and dynamic imports; a computed one is not read');
  check(candidates('src/app/a.ts', './app.spec')[1] === 'src/app/app.spec.ts' && candidates('src/App.vue', '@/lib/x')[1] === 'src/lib/x.ts' && candidates('src/App.svelte', '$lib/x')[1] === 'src/lib/x.ts' && candidates('src/a.ts', 'react').length === 0,
    'a specifier resolves against the importing file and the scaffold aliases, and a bare one resolves nothing');
  const excluded = new Set(['src/app/app.spec.ts', 'src/lib/lib.test.ts']);
  check(importedTests('src/app/a.ts', 'import "./app.spec";', excluded).join() === 'src/app/app.spec.ts' && importedTests('src/lib/x.ts', 'import { t } from "./lib.test";', excluded).join() === 'src/lib/lib.test.ts', 'the tests a module imports are found');
  const back = reinstated([{ path: 'src/app/a.ts', text: 'import "./app.spec";' }, { path: 'src/app/app.spec.ts', text: 'import "./a";' }], excluded);
  check([...back].join() === 'src/app/app.spec.ts', 'a non-test module of the run reinstates what it imports, and a test module is no reason', JSON.stringify([...back]));
  const chainE = new Set(['src/a.spec.ts', 'src/b.spec.ts']);
  const fixed = reinstated([{ path: 'src/x.ts', text: 'import "./a.spec";' }, { path: 'src/a.spec.ts', text: 'import "./b.spec";' }, { path: 'src/b.spec.ts', text: '' }], chainE);
  check([...fixed].sort().join() === 'src/a.spec.ts,src/b.spec.ts', 'a reinstated test is itself outside E less R, so what it imports is reinstated too (the least fixed point)', JSON.stringify([...fixed]));
  const only = reinstated([{ path: 'src/a.spec.ts', text: 'import "./b.spec";' }, { path: 'src/b.spec.ts', text: '' }], chainE);
  check(only.size === 0, 'two excluded tests that import each other reinstate nothing on their own', JSON.stringify([...only]));
  const computed = (hunkLines) => [...reinstated([{ path: 'src/x.ts', text: 'x', hunkLines }, { path: 'src/a.spec.ts', text: '', hunkLines: [] }], chainE)].join();
  check(computed(['const m = await import(name);']) === 'src/a.spec.ts' && computed(['const m = await import("./x");']) === '' && computed([]) === '',
    'a computed import inside a change hunk reinstates the excluded tests the run touched, and those alone; a literal one, or one outside a hunk, does not', computed(['const m = await import(name);']));
  // A run whose own module imports the scaffold's test file.
  const work = mkdtempSync(join(tmpdir(), 'aoi-reinst-'));
  const dir = join(work, 'r.checkpoints');
  mkdirSync(join(dir, 'blobs'), { recursive: true });
  const textA = 'import "./app.spec";\n';
  const shaA = createHash('sha256').update(textA).digest('hex');
  writeFileSync(join(dir, 'blobs', shaA), textA);
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify({ start: {}, checkpoints: [{ kind: 'submission', changed: { 'src/app/a.ts': shaA }, deleted: [] }, { kind: 'run_end', changed: { 'src/app/a.ts': shaA }, deleted: [] }] }));
  const run = { framework: 'angular', path: join(work, 'r.json'), root: ROOT, shippedTests: [], editedFiles: ['src/app/app.spec.ts', 'src/app/a.ts'] };
  check(excludedTests(run, { root: ROOT }).has('src/app/app.spec.ts') && !effectiveTests(run, { root: ROOT }).has('src/app/app.spec.ts') && touchedFiles(run, { root: ROOT }).includes('src/app/app.spec.ts'),
    'a test a run\'s own module imports is reinstated: it is charged again', JSON.stringify(touchedFiles(run, { root: ROOT })));
  rmSync(work, { recursive: true, force: true });
}
// ---- which runs scoring admits (audit §257) --------------------------------------------------
{
  const { admissionProblems } = await import('./score/lib/admit.mjs');
  const ctxA = { harnessDigest: 'h', tasksDigest: 't', registryDigest: 'r', weightsDigest: 'w', excludedDigest: 'x' };
  const stamps = { harness: 'harness@h', corpus: 'sealed@1', retriever: 'ret', catalog: 'catalog@c v', tasks: 'tasks@t', weights: 'weights@w excluded@x', registry: 'registry@r', judge: 'j', tokenizer: 'tok', mode: 'mode react' };
  const run = (o = {}) => ({ file: o.file ?? 'a.json', type: o.type ?? 'Generation', framework: o.framework ?? 'react', index_version: 'AOI@2026-12', stamps: { ...stamps, ...(o.stamps ?? {}) } });
  const yes = () => true;
  check(admissionProblems([run(), run({ file: 'b.json' })], ctxA, yes).length === 0, 'two runs of one release, under the frozen objects the scorer reads, with their trees, are admitted');
  check(admissionProblems([run({ stamps: { harness: 'unfrozen — tools/harness.mjs differs from harness@h; self@1' } })], ctxA, yes).some((p) => /names no frozen object/.test(p.why)), 'a run whose stamp says unfrozen is refused');
  check(admissionProblems([run({ stamps: { tasks: 'none — no catalog/tasks-<v>.json' } })], ctxA, yes).some((p) => /tasks field names no frozen object/.test(p.why)), 'a run whose stamp says none is refused');
  check(admissionProblems([run(), run({ file: 'b.json', stamps: { judge: 'j2' } })], ctxA, yes).some((p) => /judge field differs within the set/.test(p.why)), 'runs from two releases are refused together');
  check(admissionProblems([run({ stamps: { registry: 'registry@old' } }), run({ file: 'b.json', stamps: { registry: 'registry@old' } })], ctxA, yes).some((p) => /scorer reads registry@r/.test(p.why)), 'a release under another registry than the one the scorer reads is refused');
  check(admissionProblems([run()], ctxA, () => false).some((p) => /kept no checkpoint trees/.test(p.why)) && admissionProblems([run({ type: 'Comprehension' })], ctxA, () => false).length === 0, 'a code task\'s run without trees is refused, a Comprehension run needs none');
  check(admissionProblems([run(), run({ file: 'b.json', stamps: { mode: 'mode react 2' } })], ctxA, yes).some((p) => /mode field differs within react/.test(p.why)) && admissionProblems([run(), run({ file: 'b.json', framework: 'vue', stamps: { mode: 'mode vue' } })], ctxA, yes).length === 0, 'the mode field agrees within a framework and may differ across them');
}
// ---- the population against its allocation (§10-1) ----------------------------------------
{
  const cells = [
    { task: 't', type: 'Generation', level: 'L2', condition: 'c0', tau: null, variant: 'v1', seeds: { floor: 2, recommended: 3 } },
    { task: 't', type: 'Generation', level: 'L2', condition: 'c1', tau: 8000, variant: 'v1', seeds: { floor: 2, recommended: 3 } },
  ];
  const of = (cond, n) => Array.from({ length: n }, () => ({ task: 't', cond, variant: 'v1' }));
  const exp = expectedUnits(cells);
  check(exp.get('t|c0|v1').floor === 2 && exp.get('t|c1-8000|v1').recommended === 3, 'the expected units are keyed by task, condition and variant', JSON.stringify([...exp]));
  check(checkAllocation([...of('c0', 2), ...of('c1-8000', 2)], cells).kind === 'floor', 'every cell at the floor is the floor allocation');
  check(checkAllocation([...of('c0', 3), ...of('c1-8000', 3)], cells).kind === 'recommended', 'every cell at the recommendation is the recommended allocation');
  const short = checkAllocation([...of('c0', 2), ...of('c1-8000', 1)], cells);
  check(short.kind === null && short.missing.length === 1 && short.missing[0].got === 1, 'a cell short of both names itself', JSON.stringify(short));
  const extra = checkAllocation([...of('c0', 2), ...of('c1-8000', 2), { task: 'other', cond: 'c2', variant: 'v1' }], cells);
  check(extra.unplanned.length === 1 && extra.kind === null, 'a run outside the allocation is named', JSON.stringify(extra));
}
// ---- the confidence intervals (decision 2-8) -------------------------------------------
{
  const random = rng(1);
  const a = rng(1);
  check(a() === rng(1)() && random() !== rng(2)(), 'the generator is seeded and repeatable');
  const pool = [{ type: 'Generation', level: 'L2', cond: 'c0', id: 1 }, { type: 'Generation', level: 'L2', cond: 'c0', id: 2 }, { type: 'Repair', level: 'L2', cond: 'c2', id: 3 }];
  const draws = resample(pool, rng(3));
  const counts = draws.reduce((m, r) => m.set(`${r.type} ${r.level}|${r.cond}`, (m.get(`${r.type} ${r.level}|${r.cond}`) ?? 0) + 1), new Map());
  check(draws.length === 3 && counts.get('Generation L2|c0') === 2 && counts.get('Repair L2|c2') === 1, 'a resample keeps each unit at its own size, drawn with replacement within it');
  check(percentile([0, 10], 0.5) === 5 && percentile([1, 2, 3], 0) === 1 && percentile([1, 2, 3], 1) === 3 && percentile([], 0.5) === null, 'a percentile interpolates between ranks');
  // A bootstrap whose statistic is the mean of a constant has no spread.
  const b = bootstrapPoint({ point: { runs: pool }, score: () => ({ total: 7 }), resamples: 10, seed: 5 });
  check(b.total.lo === 7 && b.total.hi === 7 && b.total.n === 10, 'a constant statistic has a degenerate interval');
  const twice = bootstrapPoint({ point: { runs: pool }, score: (rs) => ({ total: rs.filter((r) => r.id === 1).length }), resamples: 50, seed: 5 });
  const again = bootstrapPoint({ point: { runs: pool }, score: (rs) => ({ total: rs.filter((r) => r.id === 1).length }), resamples: 50, seed: 5 });
  check(JSON.stringify(twice) === JSON.stringify(again) && twice.total.lo <= twice.total.hi, 'the same seed gives the same interval');
  // R's t-interval over the norms: means 1 and 0 (m = 2, df = 1): sum 1, sd 1/√2·..., capped.
  const R = { applicable: 12, trapped_share: 2 / 12, per_task: [{ norm: 'a', survived_share: 1 }, { norm: 'a', survived_share: 1 }, { norm: 'b', survived_share: 0 }, { norm: 'b', survived_share: 0 }] };
  check(normMeans(R).join() === '1,0', "a norm's mean is the mean over its conditions");
  const iv = rInterval(R, {});
  // sum 1, sd = √0.5, half = 12.706·√0.5·√2 = 12.706 → [0, 13.706] over 12, in points: [0, 114] → capped at 100.
  check(iv.m === 2 && iv.df === 1 && iv.lo === 0 && iv.hi === 100, 'the R interval is the t interval of the norm means, floored at 0, scaled by the applicable count and capped at 100', JSON.stringify(iv));
  const three = rInterval({ applicable: 12, trapped_share: 0.25, per_task: [0.5, 0.7, 0.9].map((x, i) => ({ norm: `n${i}`, survived_share: x })) }, {});
  // means 0.5, 0.7, 0.9: sum 2.1, sd 0.2, half = 4.303·0.2·√3; df 2.
  const half3 = 4.303 * 0.2 * Math.sqrt(3);
  check(close(three.lo, (100 * (2.1 - half3)) / 12, 1e-3) && close(three.hi, (100 * (2.1 + half3)) / 12, 1e-3) && three.df === 2, 'the R interval by hand for three norms', JSON.stringify(three));
  check(rInterval({ ...R, per_task: R.per_task.slice(0, 2) }, {}) === null, 'one norm has no interval');
  const scored = (X, floors) => ({ axes: { L: { X }, K: { cells: floors.map((below_n_K) => ({ below_n_K })) } } });
  check(noInterval(scored(true, [false, false])).join() === 'L' && noInterval(scored(false, [true, true])).join() === 'K'
    && noInterval(scored(false, [true, false])).length === 0 && RESAMPLES === 2000,
    'a demoted L and a K whose every cell a floor set to 0 carry no interval; a K with one measured cell does; 2,000 resamples are registered');
}

// ---- The frozen scaffold a view reads is the one its runs were laid on (audit §305) ----
// §302 rebuilt angular's scaffold in place for 1.1; §7.5's prose row read
// tools/scaffolds/<fw> and 1.0's publication stopped re-deriving by one value.
// A scaffold is now found by the digest its records name, in tools/scaffolds or
// in a release's copy under corpus/scaffolds-<release>/.
{
  const RELEASE = 'c6a107d9396a7b3b';
  const live = JSON.parse(readFileSync(join(ROOT, 'tools', 'scaffolds', 'angular', 'scaffold.json'), 'utf8')).digest;
  const where = (d) => frozenScaffold(ROOT, 'angular', d).split(/[\\/]/).slice(-4).join('/');
  check(where(RELEASE) === 'corpus/scaffolds-0.9/angular/files' && where(live) === 'tools/scaffolds/angular/files' && live !== RELEASE,
    'a scaffold is found by its digest: 1.0\'s angular in the release\'s copy, the rebuilt one in tools/scaffolds', `${where(RELEASE)} ${live} ${where(live)}`);
  const refused = (fn) => { try { fn(); return null; } catch (e) { return e.message; } };
  check(/no frozen angular scaffold at 0{16}/.test(refused(() => frozenScaffold(ROOT, 'angular', '0'.repeat(16))) ?? ''), 'a digest no place holds is refused rather than read from the live scaffold');
  // Negative control: one byte moved in a copy is refused, as tools/harness.mjs refuses it.
  const fake = mkdtempSync(join(tmpdir(), 'aoi-score-scaffold-'));
  cpSync(join(ROOT, 'corpus', 'scaffolds-0.9'), join(fake, 'corpus', 'scaffolds-0.9'), { recursive: true });
  const appTs = join(fake, 'corpus', 'scaffolds-0.9', 'angular', 'files', 'src', 'app', 'app.ts');
  writeFileSync(appTs, readFileSync(appTs, 'utf8') + ' ');
  check(/does not match its record at src\/app\/app\.ts/.test(refused(() => frozenScaffold(fake, 'angular', RELEASE)) ?? ''), 'a kept scaffold whose bytes moved is refused');
  check(runScaffold({ framework: 'angular', stamps: { mode: `documented default development configuration (§3.6); scaffold angular@${RELEASE}` } }) === RELEASE
    && runScaffold({ framework: 'react', stamps: { mode: `documented default development configuration (§3.6); scaffold angular@${RELEASE}` } }) === null
    && runScaffold({ framework: 'angular', stamps: {} }) === null,
  'a run\'s scaffold is the digest its mode field names for its own framework');
  check(scaffoldTestFiles(ROOT, 'angular', RELEASE).includes('src/app/app.spec.ts'), 'K\'s scaffold test files are read from the scaffold a run names');
  // §7.5's prose row at angular reads 1.0's scaffold and gives the published figures;
  // read from the rebuilt scaffold it does not (the control: records naming the live digest).
  const published = JSON.parse(readFileSync(join(ROOT, 'corpus', 'publication-0.9.json'), 'utf8')).rows.find((r) => r.line === 844).frameworks.angular;
  const strip = ({ beside_doc_open_c2, ...rest }) => JSON.stringify(rest);
  const prose = unpricedProse([], { root: ROOT }).frameworks.angular;
  check(strip(prose) === strip(published), 'the prose row at angular re-derives 1.0\'s published figures from 1.0\'s scaffold', `${prose.lockfile_whitespace_strings_tokens.tokens} vs ${published.lockfile_whitespace_strings_tokens.tokens}`);
  mkdirSync(join(fake, 'corpus', 'gate3-0.9'), { recursive: true });
  for (const f of readdirSync(join(ROOT, 'corpus', 'gate3-0.9')).filter((x) => x.startsWith('angular.'))) {
    const rec = JSON.parse(readFileSync(join(ROOT, 'corpus', 'gate3-0.9', f), 'utf8'));
    writeFileSync(join(fake, 'corpus', 'gate3-0.9', f), JSON.stringify({ ...rec, scaffold: { ...rec.scaffold, digest: live } }));
  }
  cpSync(join(ROOT, 'tools', 'scaffolds', 'angular'), join(fake, 'tools', 'scaffolds', 'angular'), { recursive: true });
  const control = unpricedProse([], { root: fake }).frameworks.angular;
  check(strip(control) !== strip(published), 'control: the same row read from the rebuilt scaffold does not give the published figures', String(control.lockfile_whitespace_strings_tokens.tokens));
  rmSync(fake, { recursive: true, force: true });
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
