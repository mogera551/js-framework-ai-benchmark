#!/usr/bin/env node
// §12 Stage 4 part (b)'s D pair, read from the arm that keeps its artifacts.
//
//   node tools/measure-d.mjs --traces pilot-p27 [--artifacts pilot-p27-artifacts]
//                            [--version 0.9] [--out corpus/d-slice-0.9.json]
//
// WHAT D IS (§5.2-D). D_conv = P(the artifact belongs to the reference
// equivalence class | green), judged by tools/judge.mjs, pooled within a
// condition over the Generation cells (§7.1's D row) — at the slice, the one
// Generation L1 cell of two tasks — and read per condition, C0 and C2, never as
// a mean across them (§12 Stage 4(b)). The floor is n_D green runs per
// framework and condition. The pair's point is s_D = 100 · D_conv, and §7.1's
// non-degeneracy test is tools/lib/non-degeneracy.mjs, the one the rest of
// the slice is read with. The pair is excluded only where both conditions
// exclude: "exclusion then needs the conjunction in both, and a C0 arm that
// comes back under-powered blocks it outright" (§12 Stage 4(b)).
//
// WHAT THE ARTIFACT IS. §0.3's reference equivalence class is the artifacts
// the reference implementation reaches under the task's declared
// transformations, so the artifact is the whole tree and not one file. The
// reference tree is the one the harness lays down for the reference: the
// frozen scaffold (tools/scaffolds/<fw>/files) with the task's reference
// edition (tasks/<task>/reference/<fw>/files) over it. The candidate is the
// tree the run's last submission was graded on, kept by --keep-submissions
// under <artifacts>/<trace name>/aoi-run-<fw>-*/submissions/<index>/. The two
// are compared path by path over the source files under src/ the judge reads
// (.ts, .tsx, .vue, .svelte — the extensions tools/check-judge.mjs measures
// the judge on): a path on one side only is a difference, a byte-identical
// file is the same file, and any other pair of files goes to the judge. The
// artifact is in the class when every path is the same or judged equivalent.
//
// WHY THE WHOLE TREE (audit §244). t-tally-board's pair set sits on
// src/lib/tally.ts, which the task hands over (its `given`, audit §224): a D
// read on that file alone would put every artifact in the class whatever the
// run wrote, and D_conv would be 1 by construction.
//
// EACH ARTIFACT IS CHECKED AGAINST ITS TRACE before it is judged: the kept
// files must be the snapshot's file list and hash to its tree_hash, the
// harness's own formula. A run whose artifact is missing, incomplete or does
// not hash to its trace is left out of the population and counted, not judged.
//
// THE VERSION'S READING LEAVES THE TEST FILES OUT, ON BOTH SIDES. §5.2-D: "The
// judge reads each artifact less its shipped test files (§2.2), so two
// artifacts differing only in the tests they were handed fall in the same
// equivalence class"; and §2.2 takes the subtraction in the scored readings
// "over the paths and the runner manifest the task ships ... together with the
// test files the run itself writes". So a test-like path is out of the
// comparison whichever side holds it — the predicate measure-slice reads test
// edits with. The angular scaffold ships src/app/app.spec.ts, one reference
// edition rewrites it and the other does not, and runs edit it either way.
//
// THE WHOLE TREE IS PUBLISHED BESIDE IT, and the pair test is run on both.
// Audit §244 had the two the other way round, on the ground that the text did
// not settle whether a spec file is part of the artifact; it does, in the two
// sentences above, and audit §246 records the correction. On p27 the two
// readings agree (0 in the class on both), so nothing read before moved.

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { conditionOf } from './lib/condition.mjs';
import { round, pairTest as pairTestWith } from './lib/non-degeneracy.mjs';
import { judge, VERSION as JUDGE } from './judge.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--version', '--traces', '--artifacts', '--out'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BS = String.fromCharCode(92);
const LF = String.fromCharCode(10);
const NUL = String.fromCharCode(0);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};
const refuse = (why) => { console.error(`NOT READ: ${why}`); process.exit(2); };

const VERSION = flag('--version', '0.9');
if (VERSION !== '0.9') refuse(`no registered values for version ${VERSION} here; part (b) is read at 0.9`);
const REGISTERED = { n_D: 10, d_min: 5, d_near: 10 };
const D_CELL = 'Generation L1';
const CONDS = ['c0', 'c2'];
const SOURCE = /\.(ts|tsx|vue|svelte)$/;
const LOOKS_LIKE_TEST = /(^|\/)(__tests__|tests?|e2e)\/|\.(test|spec)\.[cm]?[jt]sx?$/i;

const tracesArg = flag('--traces', null);
if (!tracesArg) refuse('--traces names the D arm (a directory under traces/runs, or a path)');
const under = (a) => resolve(ROOT, !a.includes('/') && !a.includes(BS) ? join('traces', 'runs', a) : a);
const dir = under(tracesArg);
if (!existsSync(dir)) refuse(`${dir} does not exist`);
const artifactsDir = under(flag('--artifacts', `${tracesArg}-artifacts`));
if (!existsSync(artifactsDir)) refuse(`${artifactsDir} does not exist — the D arm keeps its artifacts there (tools/pilot.mjs, --keep-submissions)`);
const outPath = resolve(ROOT, flag('--out', `corpus/d-slice-${VERSION}.json`));
const shown = (p) => (p.startsWith(ROOT) ? p.slice(ROOT.length + 1).split(BS).join('/') : p);

const PANEL_PATH = process.env.AOI_PANEL_PATH || join(ROOT, 'catalog', 'panel.proposed.json');
const panel = JSON.parse(readFileSync(PANEL_PATH, 'utf8'));
const PANEL_FW = (panel.proposed ?? []).map((p) => p.framework);
const SLICE_MODEL = panel.models?.slice_model ?? null;
const TASKS_DIR = process.env.AOI_TASKS_DIR || join(ROOT, 'tasks');
const SCAFFOLDS_DIR = process.env.AOI_SCAFFOLDS_PATH || join(ROOT, 'tools', 'scaffolds');

const sha = (text) => createHash('sha256').update(text).digest('hex');
function walk(base, prefix = '') {
  const out = [];
  if (!existsSync(base)) return out;
  for (const e of readdirSync(base, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walk(join(base, e.name), rel));
    else if (e.isFile()) out.push(rel);
  }
  return out;
}
const srcSources = (paths) => paths.filter((p) => p.startsWith('src/') && SOURCE.test(p));

// The reference tree's source files under src/, scaffold first and the
// reference edition over it — the order the harness lays them down in.
const referenceCache = new Map();
function referenceTree(task, fw) {
  const key = `${task}|${fw}`;
  if (!referenceCache.has(key)) {
    const scaffold = join(SCAFFOLDS_DIR, fw, 'files');
    const edition = join(TASKS_DIR, task, 'reference', fw, 'files');
    if (!existsSync(scaffold)) refuse(`no frozen scaffold for ${fw} at ${scaffold}`);
    if (!existsSync(edition)) refuse(`${task} has no reference edition for ${fw}`);
    const tree = new Map();
    for (const p of srcSources(walk(scaffold))) tree.set(p, readFileSync(join(scaffold, p), 'utf8'));
    for (const p of srcSources(walk(edition))) tree.set(p, readFileSync(join(edition, p), 'utf8'));
    referenceCache.set(key, tree);
  }
  return referenceCache.get(key);
}

// ---- read the runs ---------------------------------------------------------
const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
if (!files.length) refuse(`${dir} holds no traces`);
const runs = [];
const problems = [];
for (const f of files) {
  const t = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const task = t.run?.task?.id;
  const mPath = join(TASKS_DIR, String(task), 'task.json');
  if (!existsSync(mPath)) { problems.push(`${f}: a task the catalogue does not hold (${task})`); continue; }
  const m = JSON.parse(readFileSync(mPath, 'utf8'));
  const cell = `${m.type} ${m.level}`;
  if (cell !== D_CELL) { problems.push(`${f}: ${cell}, and the D pair at the slice is ${D_CELL}`); continue; }
  const model = String(t.run.model?.name);
  if (SLICE_MODEL && model !== SLICE_MODEL && !model.startsWith('stub')) { problems.push(`${f}: ran at ${model}, and part (b) runs at slice_model ${SLICE_MODEL}`); continue; }
  const condition = conditionOf(t.run.condition);
  if (!CONDS.includes(condition)) { problems.push(`${f}: condition ${condition}, and D is read under ${CONDS.join(' and ')}`); continue; }
  const ev = t.events ?? [];
  const green = ev.find((e) => e.type === 'run.end')?.status === 'green';
  runs.push({ file: f, base: f.replace(/\.json$/, ''), task, framework: t.run.framework?.name, condition, variant: t.run.prompt_variant, seed: t.run.seed, green, ev });
}
if (problems.length) refuse(`${problems.length} trace(s) the D arm cannot hold: ${problems.slice(0, 3).join('; ')}`);

// ---- judge each green run's artifact --------------------------------------------
for (const r of runs) {
  if (!r.green) { r.state = 'not-green'; continue; }
  const accepts = r.ev.filter((e) => e.type === 'exec.accept' && e.green);
  const index = accepts.reduce((a, e) => Math.max(a, e.submission_index), 0);
  const snap = r.ev.find((e) => e.type === 'artifact.snapshot' && e.submission_index === index);
  r.index = index;
  if (!index || !snap) { r.state = 'artifact-missing'; r.why = 'the trace has no green submission with a snapshot'; continue; }
  const holder = join(artifactsDir, r.base);
  const runDirs = existsSync(holder) ? readdirSync(holder).filter((d) => d.startsWith(`aoi-run-${r.framework}-`)) : [];
  if (runDirs.length !== 1) { r.state = runDirs.length ? 'artifact-ambiguous' : 'artifact-missing'; r.why = `${runDirs.length} run director${runDirs.length === 1 ? 'y' : 'ies'} under ${shown(holder)}`; continue; }
  const sub = join(holder, runDirs[0], 'submissions', String(index));
  const missing = (snap.files ?? []).filter((p) => !existsSync(join(sub, p)));
  if (!existsSync(sub) || missing.length) { r.state = 'artifact-incomplete'; r.why = existsSync(sub) ? `${missing.length} file(s) of the snapshot are not kept: ${missing.slice(0, 3).join(', ')}` : `no ${shown(sub)}`; continue; }
  // The harness's formula exactly: path, a NUL, the file read as UTF-8, one
  // line per file in the snapshot's order, joined by LF. A space in place of
  // the NUL hashed to something else for every real run while agreeing with
  // a stand-in written the same wrong way — the stub arm found it (audit §244).
  const hash = sha(snap.files.map((p) => `${p}${NUL}${readFileSync(join(sub, p), 'utf8')}`).join(LF));
  if (hash !== snap.tree_hash) { r.state = 'artifact-mismatch'; r.why = 'the kept files do not hash to the snapshot\'s tree_hash'; continue; }

  const ref = referenceTree(r.task, r.framework);
  const cand = new Map(srcSources(snap.files).map((p) => [p, readFileSync(join(sub, p), 'utf8')]));
  const paths = [...new Set([...ref.keys(), ...cand.keys()])].sort();
  const verdicts = [];
  for (const p of paths) {
    if (!cand.has(p)) { verdicts.push({ path: p, verdict: 'missing-in-candidate' }); continue; }
    if (!ref.has(p)) { verdicts.push({ path: p, verdict: 'extra-in-candidate' }); continue; }
    if (cand.get(p) === ref.get(p)) { verdicts.push({ path: p, verdict: 'identical' }); continue; }
    try {
      const v = await judge(cand.get(p), ref.get(p), { candidate: p, reference: p });
      verdicts.push({ path: p, verdict: v.equivalent ? 'equivalent' : 'not-equivalent' });
    } catch (e) {
      verdicts.push({ path: p, verdict: 'judge-error', error: String(e?.message ?? e).split(LF)[0] });
    }
  }
  if (verdicts.some((v) => v.verdict === 'judge-error')) { r.state = 'judge-error'; r.verdicts = verdicts; continue; }
  const same = (v) => v.verdict === 'identical' || v.verdict === 'equivalent';
  r.judged_paths = verdicts.filter((v) => v.verdict === 'equivalent' || v.verdict === 'not-equivalent').length;
  r.state = 'judged';
  r.in_class = verdicts.filter((v) => !LOOKS_LIKE_TEST.test(v.path)).every(same);
  r.in_class_whole_tree = verdicts.every(same);
  r.differences = verdicts.filter((v) => !same(v)).map((v) => (LOOKS_LIKE_TEST.test(v.path) ? { ...v, test_file: true } : v));
}

// ---- per framework and condition, and the pair per condition ------------------
const units = {};
const pairs = {};
for (const c of CONDS) {
  units[c] = PANEL_FW.map((fw) => {
    const xs = runs.filter((r) => r.framework === fw && r.condition === c);
    const judged = xs.filter((r) => r.state === 'judged');
    const k = judged.filter((r) => r.in_class).length;
    const kWhole = judged.filter((r) => r.in_class_whole_tree).length;
    return {
      framework: fw,
      runs: xs.length,
      green: xs.filter((r) => r.green).length,
      judged: judged.length,
      below_floor: judged.length < REGISTERED.n_D,
      in_class: k,
      d_conv: judged.length ? round(k / judged.length) : null,
      in_class_whole_tree: kWhole,
      d_conv_whole_tree: judged.length ? round(kWhole / judged.length) : null,
    };
  });
  const clearing = units[c].filter((u) => !u.below_floor);
  const points = clearing.map((u) => ({ framework: u.framework, points: round(100 * u.in_class / u.judged) }));
  const pointsWhole = clearing.map((u) => ({ framework: u.framework, points: round(100 * u.in_class_whole_tree / u.judged) }));
  pairs[c] = {
    values: points,
    test: pairTestWith(points.map((x) => x.points), REGISTERED),
    whole_tree: { values: pointsWhole, test: pairTestWith(pointsWhole.map((x) => x.points), REGISTERED) },
  };
}
const verdictBy = (pick) => {
  const states = Object.fromEntries(CONDS.map((c) => [c, pick(pairs[c]).state]));
  const excluded = CONDS.every((c) => states[c] === 'excluded');
  return {
    state: excluded ? 'excluded' : 'kept',
    per_condition: states,
    why: excluded
      ? 'excluded under both conditions — the conjunction §12 Stage 4(b) asks of the D pair'
      : `not excluded under ${CONDS.filter((c) => states[c] !== 'excluded').join(' and ')}, which the conjunction needs (§12 Stage 4(b))`,
  };
};

// ---- output ---------------------------------------------------------------------
const byState = (s) => runs.filter((r) => r.state === s).length;
const faults = runs.filter((r) => /^artifact-|^judge-error$/.test(r.state));
const out = {
  _what: '§12 Stage 4 part (b)\'s D pair — D_conv per framework and condition on the Generation L1 cell, and §7.1\'s non-degeneracy test per condition — read from the slice arm that keeps its artifacts. It registers nothing.',
  measured_by: 'tools/measure-d.mjs',
  version: VERSION,
  registered: REGISTERED,
  judge: `judge@${JUDGE}`,
  traces: { dir: shown(dir), artifacts: shown(artifactsDir), read: runs.length, slice_model: SLICE_MODEL },
  run_facts: {
    green: runs.filter((r) => r.green).length,
    judged: byState('judged'),
    in_class: runs.filter((r) => r.state === 'judged' && r.in_class).length,
    not_green: byState('not-green'),
    left_out: faults.map((r) => ({ file: r.file, state: r.state, why: r.why ?? null })),
  },
  units,
  pairs,
  verdict: verdictBy((p) => p.test),
  verdict_whole_tree: verdictBy((p) => p.whole_tree.test),
  runs: runs.map((r) => ({
    file: r.file, task: r.task, framework: r.framework, condition: r.condition, variant: r.variant, seed: r.seed,
    state: r.state, index: r.index ?? null, in_class: r.in_class ?? null, in_class_whole_tree: r.in_class_whole_tree ?? null,
    judged_paths: r.judged_paths ?? null,
    differences: r.differences ?? r.verdicts ?? null, why: r.why ?? null,
  })),
  not_computed: {
    equivalence_class_entropy: '§7.5\'s unscored diagnostic; this read-out reports class membership only',
  },
  conventions: [
    'the artifact is the tree, not one file: the reference tree is the frozen scaffold with the reference edition over it, compared path by path with the last green submission\'s tree',
    'compared: source files under src/ with the extensions the judge is measured on (.ts, .tsx, .vue, .svelte); other files are not compared',
    'a path on one side only is a difference; byte-identical files are the same file; every other pair goes to the judge',
    'the version\'s reading leaves test-like paths out on both sides (§5.2-D: the judge reads each artifact less its shipped test files; §2.2: together with the test files the run writes); the whole-tree reading is published beside it, and the pair test is run on both',
    'a run whose kept artifact is missing, incomplete or does not hash to its snapshot is left out of the population and listed',
  ],
};
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);

// ---- console ---------------------------------------------------------------------
console.log(`§12 Stage 4(b) D pair, ${runs.length} run(s) from ${out.traces.dir}, judge@${JUDGE} — read for ${VERSION}`);
console.log(`  ${out.run_facts.green} green, ${out.run_facts.judged} judged, ${out.run_facts.in_class} in the class; ${faults.length} left out`);
for (const r of faults.slice(0, 5)) console.log(`    left out: ${r.file} — ${r.state}${r.why ? ` (${r.why})` : ''}`);
for (const c of CONDS) {
  const t = pairs[c].test;
  console.log(`  ${c}: [${units[c].map((u) => `${u.framework} ${u.in_class}/${u.judged}${u.below_floor ? ' <n_D' : ''}`).join(', ')}] -> ${t.state}${t.s_hat !== undefined ? ` (ŝ ${t.s_hat}, U ${t.U}, median ${t.median})` : ''}; whole tree: ${pairs[c].whole_tree.test.state}`);
}
console.log(`  D x ${D_CELL}: ${out.verdict.state} — ${out.verdict.why}`);
console.log(`  on the whole tree, test files included: ${out.verdict_whole_tree.state}`);
console.log(`wrote ${shown(outPath)}`);
