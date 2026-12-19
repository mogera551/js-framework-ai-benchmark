#!/usr/bin/env node
// §12 Stage 4 part (b), the multi-FW slice, read off its traces.
//
//   node tools/measure-slice.mjs --traces pilot-p26 [--d corpus/d-slice-0.9.json]
//                                [--version 0.9] [--out corpus/slice-0.9.json]
//
// WHAT THE SLICE SETTLES, IN §12's ORDER. "the two K knots, then the
// non-degeneracy exclusion set of §7.1, then the recomputation of each knot's
// median over the cell family that set leaves", the order fixed "because the
// exclusion threshold is expressed in view points and a bounded-linear view has
// no point scale until its knots exist". This tool computes those three from
// the traces alone. What it does NOT compute, and says so in its output:
//
//   D — D_conv needs the equivalence judge run on each green run's final
//     artifact, and the trace carries the artifact's file list and hash only
//     (§2.4 leaves the tree to a residue). A slice run without the trees kept
//     has no D statistic; the pair is reported in a state of its own,
//     `not-computed`, and what that state means for the exclusion set is a
//     decision this tool does not take. With --d, the pair is read from
//     tools/measure-d.mjs's read-out of an arm that kept its trees (audit
//     §244), and that read-out's verdict is the pair's.
//   the effective-weight norm (§7.5) — it reads the §4.1 matrix and the
//     registered weights over every cell, not the slice; it is checked at the
//     exclusion set this tool settles, by a separate step.
//
// THE VIEWS ON THE SLICE'S CELLS (§4.2's condition map, §7.1's maps):
//
//   K context  Comprehension L2 / L3, Modification L3 / L4, under C2. Per run,
//              the doc.open token total (§5.2-K); per cell, the median over
//              green runs; bounded-linear map on the context knots.
//   K touch    Modification L3 / L4, under C2. Per run, |∪ gen.edit files|
//              less the task's test files; per cell, the median over green
//              runs; bounded-linear map on the touch knots.
//   V reg      Modification L3 / L4, under C2. Per submitted run, whether the
//              highest-indexed exec.accept reports new_regressions; per cell,
//              the rate; map 100(1 − p).
//   A          Modification L3 / L4, Generation L1, under C2. Per run, green
//              with no hint.given, over every run; map 100p.
//   P          Generation L1, under C0. Per run, the exec.accept at submission
//              index 1 green with a non-empty core, over every run; map 100p.
//   D          Generation L1, under C0 and C2 separately (§7.1's D rule) —
//              not computed here (above).
//
// The two Generation L1 tasks are one cell (§7.1's aggregation), so their runs
// pool.
//
// THE EXCLUSION TEST (§7.1, §6.4's d_min / d_near row). Per (view, cell,
// condition): each framework's cell value in view points, after the floors
// (n_K green runs for K, n_T submitted runs for V reg); n_eff the frameworks
// left; under n_eff = 2 the pair is under-powered. ŝ is the sample standard
// deviation, U = ŝ·√((n_eff − 1)/χ²₀.₀₅,n_eff−1) with the lower-tail quantile
// (2.37 ŝ at five frameworks, the figure the row computes). Excluded where
// U < d_min and the cross-FW median is within d_near of the top of the scale.
//
// CONVENTIONS THE TEXT DOES NOT FIX, each one applied the same way everywhere
// and published in the output's `conventions` so a reader can see them:
// medians of an even count are the mean of the two central values; d_min's
// "below" is strict and d_near's "within" is inclusive (median ≥ 90); a knot is
// formed on raw (unclamped) unit medians; the pooled median is taken over the
// framework × cell unit medians that clear n_K, and the per-framework reading is
// printed beside it; the non-firing states are decided dispersion first
// (ŝ ≥ d_min → found-dispersion; ŝ < d_min ≤ U → interval-straddles; U < d_min
// with the median below the band → not-near-top); repeated opens of one
// document all count.
//
// TWO QUESTIONS THE TEXT LEAVES OPEN WERE DECIDED BY THE USER AT AUDIT §243,
// AND BOTH READINGS ARE STILL PUBLISHED BESIDE THE VERSION'S:
//   - which knots the K points are taken on at Stage 4 — the version reads the
//     ones the slice re-derives (the knot rows name Stage 4 on the slice as
//     where the value is set; "the registered knots stand" is read as not
//     moving after it); `at_provisional_knots` and `at_rederived_knots` stay;
//   - a pooled median at or below the point where x_cap ≤ x_floor, which no
//     text covers (the (iii) branch is for NO median, not a zero one) — the
//     re-derived scale is reported `degenerate`, and the version reads that
//     knot under the (iii) branch, its provisional value standing.
// `settled_knots`, `exclusion_set.settled` and `recomputed_knot_medians.settled`
// are the version's reading. ONE STAYS OPEN: the touch side's test-file
// predicate (§2.2's E \ R) needs inputs the trace does not carry; the tool
// counts edited files that look like tests, and where there are none the
// subtraction cannot change a value.

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { conditionOf } from './lib/condition.mjs';
import { round, median, pairTest as pairTestWith } from './lib/non-degeneracy.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--version', '--traces', '--out', '--d'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BS = String.fromCharCode(92);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};
const refuse = (why) => { console.error(`NOT READ: ${why}`); process.exit(2); };

const VERSION = flag('--version', '0.9');
if (VERSION !== '0.9') refuse(`no registered values for version ${VERSION} here; part (b) is read at 0.9`);
const REGISTERED = {
  n_K: 5, n_T: 5, n_D: 10, d_min: 5, d_near: 10, n_para: 2, s_base_floor: 5,
  knots: { k_ctx: { x_floor: 0, x_cap: 20000 }, k_touch: { x_floor: 1, x_cap: 10 } },
};
const tracesArg = flag('--traces', null);
if (!tracesArg) refuse('--traces names the slice pilot (a directory under traces/runs, or a path)');
const isBare = !tracesArg.includes('/') && !tracesArg.includes(BS);
const dir = resolve(ROOT, isBare ? join('traces', 'runs', tracesArg) : tracesArg);
if (!existsSync(dir)) refuse(`${dir} does not exist`);
const outPath = resolve(ROOT, flag('--out', `corpus/slice-${VERSION}.json`));

const PANEL_PATH = process.env.AOI_PANEL_PATH || join(ROOT, 'catalog', 'panel.proposed.json');
const panel = JSON.parse(readFileSync(PANEL_PATH, 'utf8'));
const PANEL_FW = (panel.proposed ?? []).map((p) => p.framework);
const SLICE_MODEL = panel.models?.slice_model ?? null;
const TASKS_DIR = process.env.AOI_TASKS_DIR || join(ROOT, 'tasks');
const manifestCache = new Map();
const manifestOf = (id) => {
  if (!manifestCache.has(id)) {
    const p = join(TASKS_DIR, id, 'task.json');
    manifestCache.set(id, existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null);
  }
  return manifestCache.get(id);
};

// ---- the views on the slice's cells ---------------------------------------
const VIEWS = [
  { view: 'K_ctx', kind: 'count', knot: 'k_ctx', cond: 'c2', cells: ['Comprehension L2', 'Comprehension L3', 'Modification L3', 'Modification L4'] },
  { view: 'K_touch', kind: 'count', knot: 'k_touch', cond: 'c2', cells: ['Modification L3', 'Modification L4'] },
  { view: 'V_reg', kind: 'rate', smallerIsBetter: true, cond: 'c2', cells: ['Modification L3', 'Modification L4'] },
  { view: 'A', kind: 'rate', cond: 'c2', cells: ['Modification L3', 'Modification L4', 'Generation L1'] },
  { view: 'P', kind: 'rate', cond: 'c0', cells: ['Generation L1'] },
];
const D_PAIRS = [{ view: 'D', cell: 'Generation L1', conds: ['c0', 'c2'] }];

// ---- read the runs ---------------------------------------------------------
const LOOKS_LIKE_TEST = /(^|\/)(__tests__|tests?|e2e)\/|\.(test|spec)\.[cm]?[jt]sx?$/i;
const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
if (!files.length) refuse(`${dir} holds no traces`);
const runs = [];
const offModel = [];
const unknownTask = [];
for (const f of files) {
  const t = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const id = t.run?.task?.id;
  const m = manifestOf(id);
  if (!m) { unknownTask.push(`${f} (${id})`); continue; }
  if (SLICE_MODEL && t.run.model?.name !== SLICE_MODEL && !String(t.run.model?.name).startsWith('stub')) offModel.push(f);
  const ev = t.events ?? [];
  const end = ev.find((e) => e.type === 'run.end');
  const accepts = ev.filter((e) => e.type === 'exec.accept');
  const at1 = accepts.find((e) => e.submission_index === 1);
  const last = accepts.reduce((a, e) => (a && a.submission_index > e.submission_index ? a : e), null);
  const snap1 = ev.findIndex((e) => e.type === 'artifact.snapshot' && e.submission_index === 1);
  const before1 = snap1 >= 0 ? ev.slice(0, snap1) : ev;
  const edited = new Set(ev.filter((e) => e.type === 'gen.edit').flatMap((e) => e.files ?? []));
  const testLike = [...edited].filter((x) => LOOKS_LIKE_TEST.test(x));
  runs.push({
    file: f,
    task: id,
    cell: `${m.type} ${m.level}`,
    framework: t.run.framework?.name,
    condition: conditionOf(t.run.condition),
    variant: t.run.prompt_variant,
    seed: t.run.seed,
    green: end?.status === 'green',
    status: end?.status ?? null,
    stop_reason: end?.stop_reason ?? null,
    submitted: ev.some((e) => e.type === 'artifact.snapshot' && e.submission_index >= 1),
    hints: ev.filter((e) => e.type === 'hint.given').length,
    pass1: Boolean(at1 && at1.green && (at1.core ?? []).length > 0),
    window_fault: before1.some((e) => e.type === 'hint.given' || String(e.type).startsWith('exec.')),
    regression: Boolean(last && (last.new_regressions ?? []).length > 0),
    ctx_tokens: ev.filter((e) => e.type === 'doc.open').reduce((s, e) => s + (e.tokens ?? 0), 0),
    doc_opens: ev.filter((e) => e.type === 'doc.open').length,
    retrieval_queries: ev.filter((e) => e.type === 'retrieval.query').length,
    touched: edited.size - testLike.length,
    test_like_edits: testLike,
  });
}
if (unknownTask.length) refuse(`traces of tasks the catalogue does not hold: ${unknownTask.join(', ')}`);
if (offModel.length) refuse(`part (b) runs at slice_model ${SLICE_MODEL}, and ${offModel.length} trace(s) ran at another model: ${offModel.slice(0, 3).join(', ')}`);

// ---- composition: what §12 asks for against what ran -----------------------
const SLICE_TASKS = {};
for (const r of runs) SLICE_TASKS[`${r.task}|${r.condition}`] = r.cell;
const expectedPerUnit = REGISTERED.n_para * REGISTERED.s_base_floor;
const composition = [];
for (const fw of PANEL_FW) {
  for (const key of Object.keys(SLICE_TASKS).sort()) {
    const [task, condition] = key.split('|');
    const xs = runs.filter((r) => r.framework === fw && r.task === task && r.condition === condition);
    composition.push({ framework: fw, task, condition, runs: xs.length, expected: expectedPerUnit, short: Math.max(0, expectedPerUnit - xs.length) });
  }
}
const shortfall = composition.filter((c) => c.short > 0);

// ---- helpers ----------------------------------------------------------------
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const toPoints = (x, k) => 100 * (k.x_cap - clamp(x, k.x_floor, k.x_cap)) / (k.x_cap - k.x_floor);
const perRun = { K_ctx: (r) => r.ctx_tokens, K_touch: (r) => r.touched };

// ---- per framework × cell values ------------------------------------------
function unitOf(v, cell, fw) {
  const xs = runs.filter((r) => r.framework === fw && r.cell === cell && r.condition === v.cond);
  if (v.kind === 'count') {
    const greens = xs.filter((r) => r.green);
    const raw = greens.map(perRun[v.view]);
    return { framework: fw, runs: xs.length, greens: greens.length, below_floor: greens.length < REGISTERED.n_K, raw_values: raw, raw_median: median(raw) };
  }
  if (v.view === 'V_reg') {
    const sub = xs.filter((r) => r.submitted);
    const k = sub.filter((r) => r.regression).length;
    return { framework: fw, runs: xs.length, submitted: sub.length, below_floor: sub.length < REGISTERED.n_T, k, rate: sub.length ? k / sub.length : null };
  }
  const hit = v.view === 'A' ? (r) => r.green && r.hints === 0 : (r) => r.pass1;
  const k = xs.filter(hit).length;
  return { framework: fw, runs: xs.length, k, below_floor: xs.length === 0, rate: xs.length ? k / xs.length : null };
}
const units = {};
for (const v of VIEWS) for (const cell of v.cells) units[`${v.view}|${cell}|${v.cond}`] = PANEL_FW.map((fw) => unitOf(v, cell, fw));

// ---- 1. the K knots ----------------------------------------------------------
function knotFrom(view, cells, excludedCells = []) {
  const keep = cells.filter((c) => !excludedCells.includes(c));
  if (!keep.length) return { state: 'not-measurable', reason: 'the exclusion set empties this knot\'s cell family (§12)' };
  const us = keep.flatMap((c) => units[`${view}|${c}|c2`].map((u) => ({ ...u, cell: c })));
  const clearing = us.filter((u) => !u.below_floor);
  const removed = us.length - clearing.length;
  if (!clearing.length) return { state: 'not-re-derived', units: us.length, removed_by_n_K: removed, reason: 'no framework × cell unit clears n_K: the registered provisional value stands and the version records the knot was not re-derived (§12 Stage 4(b), the (iii) branch)' };
  const pooled = median(clearing.map((u) => u.raw_median));
  const perFw = PANEL_FW.map((fw) => clearing.filter((u) => u.framework === fw).map((u) => u.raw_median)).filter((xs) => xs.length).map(median);
  return {
    state: 'formed',
    units: us.length,
    removed_by_n_K: removed,
    pooled_median_over_units: pooled,
    pooled_median_over_framework_medians: median(perFw),
    readings_agree: median(perFw) === pooled,
    per_unit: us.map((u) => ({ framework: u.framework, cell: u.cell, greens: u.greens, raw_median: u.raw_median, below_n_K: u.below_floor })),
  };
}
const KNOT_CELLS = { k_ctx: VIEWS[0].cells, k_touch: VIEWS[1].cells };
const knots = {};
for (const [k, view] of [['k_ctx', 'K_ctx'], ['k_touch', 'K_touch']]) {
  const reg = REGISTERED.knots[k];
  const f = knotFrom(view, KNOT_CELLS[k]);
  let rederived = null;
  if (f.state === 'formed') {
    const xCap = 2 * f.pooled_median_over_units;
    rederived = xCap > reg.x_floor
      ? { state: 'formed', x_floor: reg.x_floor, x_cap: xCap }
      : { state: 'degenerate', x_floor: reg.x_floor, x_cap: xCap, reason: `twice the pooled median (${f.pooled_median_over_units}) is not above x_floor (${reg.x_floor}), so the bounded-linear map has no scale; the (iii) branch covers no median, not this one, and no text covers it` };
  }
  knots[k] = { view, provisional: reg, formation: f, rederived };
}
// THE VERSION'S READING (audit §243, the user's two decisions). The K points
// at Stage 4 are taken on the knots the slice re-derives: the knot rows name
// "Stage 4, on the multi-FW slice" as where the value is set and x_cap as
// twice the slice's median, and "the registered knots stand" is read as the
// knot not moving after that. Where the slice supplies no median, or twice its
// median forms no scale (x_cap ≤ x_floor — at 0.9 the doc.open total was 0 in
// every green unit), the knot is read under the (iii) branch: the provisional
// value stands and the version records that the knot was not re-derived. No
// text covers the second case; the reading extends the branch for no median
// to it, and the gap is carried to the next version. Both readings stay in the
// output (`at_provisional_knots`, `at_rederived_knots`) beside this one.
for (const kn of Object.values(knots)) {
  if (kn.rederived?.state === 'formed') {
    kn.settled = { x_floor: kn.rederived.x_floor, x_cap: kn.rederived.x_cap, reading: 'rederived', why: 'the slice re-derived the knot (§12 Stage 4(b); audit §243)' };
  } else {
    const why = kn.rederived?.state === 'degenerate'
      ? 'twice the pooled median forms no scale; read under the (iii) branch, the provisional value standing and the knot recorded as not re-derived (audit §243 — no text covers a median that forms no scale)'
      : 'the slice supplies no median: the (iii) branch, the provisional value standing and the knot recorded as not re-derived';
    kn.settled = { x_floor: kn.provisional.x_floor, x_cap: kn.provisional.x_cap, reading: 'provisional', why };
  }
}

// ---- 2. the exclusion set -----------------------------------------------------
// The test itself is tools/lib/non-degeneracy.mjs, shared with measure-d.
const pairTest = (values) => pairTestWith(values, REGISTERED);
// Count views: clamp-then-median-then-map on the knots given (§7.1). Rate
// views: 100p, or 100(1 − p) where smaller is better. A unit under its floor
// contributes nothing to the pair's spread (§7.1).
function pointsFor(v, cell, k) {
  return units[`${v.view}|${cell}|${v.cond}`].filter((u) => !u.below_floor).map((u) => {
    if (v.kind === 'count') {
      const m = median(u.raw_values.map((x) => clamp(x, k.x_floor, k.x_cap)));
      return { framework: u.framework, points: m === null ? null : toPoints(m, k) };
    }
    return { framework: u.framework, points: 100 * (v.smallerIsBetter ? 1 - u.rate : u.rate) };
  }).filter((x) => x.points !== null);
}
const pairs = [];
for (const v of VIEWS) {
  for (const cell of v.cells) {
    const us = units[`${v.view}|${cell}|${v.cond}`];
    const entry = { view: v.view, cell, condition: v.cond, units: us.map(({ raw_values, ...rest }) => rest) };
    if (v.kind === 'count') {
      const k = knots[v.knot];
      const onProv = pointsFor(v, cell, k.provisional);
      entry.at_provisional_knots = { knots: k.provisional, values: onProv.map((x) => ({ ...x, points: round(x.points) })), test: pairTest(onProv.map((x) => x.points)) };
      if (k.rederived?.state === 'formed') {
        const onRe = pointsFor(v, cell, k.rederived);
        entry.at_rederived_knots = { knots: { x_floor: k.rederived.x_floor, x_cap: k.rederived.x_cap }, values: onRe.map((x) => ({ ...x, points: round(x.points) })), test: pairTest(onRe.map((x) => x.points)) };
      } else {
        entry.at_rederived_knots = { state: k.rederived ? k.rederived.state : k.formation.state, test: null };
      }
      const a = entry.at_provisional_knots.test.state;
      const b = entry.at_rederived_knots.test?.state ?? null;
      entry.knot_readings_agree = b === null ? null : a === b;
      entry.settled_reading = k.settled.reading;
    } else {
      const vals = pointsFor(v, cell, null);
      entry.values = vals.map((x) => ({ ...x, points: round(x.points) }));
      entry.test = pairTest(vals.map((x) => x.points));
    }
    pairs.push(entry);
  }
}
// THE D PAIR IS READ FROM THE ARM THAT KEEPS ITS ARTIFACTS (audit §244). The
// slice's traces carry a file list and a hash, so D_conv is not computable
// from them; --d names tools/measure-d.mjs's read-out of that arm, and its
// verdict — excluded only where both conditions exclude — is the pair's.
const dPath = flag('--d', null);
let dRead = null;
if (dPath) {
  const p = resolve(ROOT, dPath);
  if (!existsSync(p)) refuse(`--d names ${p}, which does not exist`);
  dRead = JSON.parse(readFileSync(p, 'utf8'));
  if (dRead.measured_by !== 'tools/measure-d.mjs') refuse(`--d names ${p}, which is not a tools/measure-d.mjs read-out`);
  if (dRead.version !== VERSION) refuse(`--d names a read-out for version ${dRead.version}, and this is read for ${VERSION}`);
  dRead.path = p.startsWith(ROOT) ? p.slice(ROOT.length + 1).split(BS).join('/') : p;
}
for (const d of D_PAIRS) {
  const greens = Object.fromEntries(d.conds.map((c) => [c, Object.fromEntries(PANEL_FW.map((fw) => [fw, runs.filter((r) => r.framework === fw && r.cell === d.cell && r.condition === c && r.green).length]))]));
  if (dRead) {
    pairs.push({
      view: d.view, cell: d.cell, conditions: d.conds, state: dRead.verdict.state,
      reason: dRead.verdict.why,
      from: { read_out: dRead.path, traces: dRead.traces.dir, judge: dRead.judge },
      per_condition: Object.fromEntries(d.conds.map((c) => [c, { values: dRead.pairs[c].values, test: dRead.pairs[c].test }])),
      reading_whole_tree: dRead.verdict_whole_tree.state,
    });
    continue;
  }
  pairs.push({
    view: d.view, cell: d.cell, conditions: d.conds, state: 'not-computed',
    reason: 'D_conv judges each green run\'s final artifact against the reference equivalence class (§5.2-D); the trace carries the artifact\'s file list and hash only, and the slice\'s work trees were not kept',
    greens_per_condition: greens,
  });
}

// The pair's verdict, by knot reading where the knots matter; 'settled' is the
// version's reading, knot by knot.
const verdictOf = (p, reading) => {
  if (p.state) return p.state;
  if (p.test) return p.test.state;
  const r = reading === 'settled' ? p.settled_reading : reading;
  const t = r === 'rederived' ? p.at_rederived_knots.test : p.at_provisional_knots.test;
  return t ? t.state : p.at_rederived_knots.state;
};
const exclusionSet = (reading) => pairs.filter((p) => verdictOf(p, reading) === 'excluded').map((p) => `${p.view} × ${p.cell} (${p.condition ?? p.conditions.join('+')})`);

// ---- 3. the knot medians over the family the exclusion set leaves -------------
const recomputed = {};
for (const reading of ['settled', 'provisional', 'rederived']) {
  recomputed[reading] = {};
  for (const [k, view] of [['k_ctx', 'K_ctx'], ['k_touch', 'K_touch']]) {
    const excludedCells = pairs.filter((p) => p.view === view && verdictOf(p, reading) === 'excluded').map((p) => p.cell);
    const f = knotFrom(view, KNOT_CELLS[k], excludedCells);
    recomputed[reading][k] = {
      excluded_cells: excludedCells,
      state: f.state,
      median_after_exclusion: f.pooled_median_over_units ?? null,
      median_the_knot_was_set_from: knots[k].formation.pooled_median_over_units ?? null,
    };
  }
}

// ---- output ---------------------------------------------------------------------
const frameworks = [...new Set(runs.map((r) => r.framework))].sort();
const out = {
  _what: '§12 Stage 4 part (b), the multi-FW slice: the two K knots, the non-degeneracy exclusion set of §7.1 and the knot medians recomputed over the family that set leaves, read from the slice\'s traces. It registers nothing; D and the effective-weight norm are not computed here (see `not_computed`).',
  measured_by: 'tools/measure-slice.mjs',
  version: VERSION,
  registered: REGISTERED,
  traces: { dir: dir.startsWith(ROOT) ? dir.slice(ROOT.length + 1).split(BS).join('/') : dir, read: runs.length, frameworks, slice_model: SLICE_MODEL },
  composition: { expected_per_framework_task_condition: expectedPerUnit, units: composition.length, shortfall },
  run_facts: {
    green: runs.filter((r) => r.green).length,
    not_green: runs.filter((r) => !r.green).length,
    hinted: runs.filter((r) => r.hints > 0).length,
    one_shot_window_faults: runs.filter((r) => r.condition === 'c0' && r.window_fault).map((r) => r.file),
    doc_opens: runs.reduce((s, r) => s + r.doc_opens, 0),
    retrieval_queries: runs.reduce((s, r) => s + r.retrieval_queries, 0),
    runs_with_a_retrieval_query: runs.filter((r) => r.retrieval_queries > 0).length,
    test_like_edits: runs.filter((r) => r.test_like_edits.length).map((r) => ({ file: r.file, edits: r.test_like_edits })),
  },
  knots,
  pairs,
  settled_knots: Object.fromEntries(Object.entries(knots).map(([k, kn]) => [k, kn.settled])),
  exclusion_set: { settled: exclusionSet('settled'), at_provisional_knots: exclusionSet('provisional'), at_rederived_knots: exclusionSet('rederived') },
  recomputed_knot_medians: recomputed,
  not_computed: {
    ...(dRead ? {} : { D: 'needs the equivalence judge on each green run\'s final artifact; the slice\'s trees were not kept — read from the arm that keeps them with --d (tools/measure-d.mjs)' }),
    effective_weight_norm: 'reads the §4.1 matrix and the registered weights over every cell; checked at the settled exclusion set by a separate step',
    touch_test_predicate: 'the touch side subtracts the task\'s test files (§2.2\'s E \\ R), whose inputs the trace does not carry; edited files that look like tests are counted in run_facts.test_like_edits, and where there are none the subtraction changes no value',
  },
  conventions: [
    'the median of an even count is the mean of the two central values',
    'd_min\'s "below" is strict (U < 5); d_near\'s "within" is inclusive (median >= 90)',
    'a knot is formed on raw unit medians, unclamped; points are clamp-then-median-then-map (§7.1)',
    'the pooled knot median is taken over the framework x cell unit medians that clear n_K; the median over per-framework medians is printed beside it',
    'non-firing states are decided dispersion first: s_hat >= d_min -> found-dispersion; s_hat < d_min <= U -> interval-straddles-d_min; U < d_min with the median below the band -> not-near-top',
    'repeated opens of one document all count toward the doc.open token total',
    'green is run.end.status, which the harness reads at the highest submission index (index 1 for Comprehension)',
  ],
};
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(out, null, 2) + String.fromCharCode(10));

// ---- console ---------------------------------------------------------------------
console.log(`§12 Stage 4(b), ${runs.length} run(s) from ${out.traces.dir} at ${frameworks.join(', ')} — read for ${VERSION}`);
console.log(`  composition: ${composition.length} framework × task × condition units, ${shortfall.length} short of ${expectedPerUnit} runs`);
console.log(`  runs: ${out.run_facts.green} green, ${out.run_facts.not_green} not green, ${out.run_facts.hinted} hinted; doc.open ${out.run_facts.doc_opens}, retrieval.query ${out.run_facts.retrieval_queries} in ${out.run_facts.runs_with_a_retrieval_query} run(s); test-like edits in ${out.run_facts.test_like_edits.length} run(s)`);
for (const [k, kn] of Object.entries(knots)) {
  const f = kn.formation;
  const tail = f.state === 'formed'
    ? `pooled median ${f.pooled_median_over_units} (per-FW reading ${f.pooled_median_over_framework_medians}), ${f.removed_by_n_K} unit(s) under n_K -> re-derived ${kn.rederived.state === 'formed' ? `${kn.rederived.x_floor} / ${kn.rederived.x_cap}` : kn.rederived.state}`
    : f.state;
  console.log(`  knot ${k} (provisional ${kn.provisional.x_floor} / ${kn.provisional.x_cap}): ${tail}; settled ${kn.settled.x_floor} / ${kn.settled.x_cap} (${kn.settled.reading})`);
}
for (const p of pairs) {
  const label = `${p.view} × ${p.cell} (${p.condition ?? p.conditions.join('+')})`.padEnd(40);
  if (p.state) { console.log(`  ${label} ${p.state}${p.per_condition ? `  [${Object.entries(p.per_condition).map(([c, x]) => `${c}: ${x.test.state}`).join(', ')}; from ${p.from.read_out}]` : ''}`); continue; }
  if (p.test) { const t = p.test; console.log(`  ${label} ${t.state}  n_eff ${t.n_eff}${t.s_hat !== undefined ? `, ŝ ${t.s_hat}, U ${t.U}, median ${t.median}` : ''}  [${p.values.map((x) => `${x.framework} ${x.points}`).join(', ')}]`); continue; }
  const a = p.at_provisional_knots.test;
  const b = p.at_rederived_knots.test;
  console.log(`  ${label} provisional: ${a.state}${a.s_hat !== undefined ? ` (ŝ ${a.s_hat}, U ${a.U}, median ${a.median})` : ''}; re-derived: ${b ? `${b.state}${b.s_hat !== undefined ? ` (ŝ ${b.s_hat}, U ${b.U}, median ${b.median})` : ''}` : p.at_rederived_knots.state}`);
}
console.log(`  exclusion set, the version's reading: ${out.exclusion_set.settled.join('; ') || 'empty'}`);
console.log(`  exclusion set at the provisional knots: ${out.exclusion_set.at_provisional_knots.join('; ') || 'empty'}`);
console.log(`  exclusion set at the re-derived knots:  ${out.exclusion_set.at_rederived_knots.join('; ') || 'empty'}`);
console.log(`wrote ${outPath.startsWith(ROOT) ? outPath.slice(ROOT.length + 1).split(BS).join('/') : outPath}`);
