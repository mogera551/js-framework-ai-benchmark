#!/usr/bin/env node
// What 1.0's scored values would have been had its core runner not failed the
// submissions tools/regrade-core.mjs graded again (audit §324).
//
//   node tools/score/reanalyze-regrade.mjs --regrade corpus/regrade-happy-dom-1.0.json
//        [--dir stage5-0.9-claude-sonnet-5-5 --dir stage5-0.9-claude-opus-5-5]
//        [--out corpus/reanalysis-happy-dom-1.0.json]
// and for the angular runner's defect (audit §332) the same over
// corpus/regrade-angular-jit-1.0.json, into corpus/reanalysis-angular-jit-1.0.json.
//
// THE READING. The harness ends a run at its first green submission. A run of the
// regrade record is read again submission by submission, each regraded submission
// carrying its regraded verdict and every other its recorded one, and it ends at
// the first that is green: a submission that built and passes every core
// assertion. Where that is the run's recorded end, nothing changes; where it is an
// earlier submission, the run is cut there — its events up to that submission's
// verdict, a run.end green, and the checkpoint trees up to that submission, whose
// tree is the run's end tree. What the agent did after it, it would not have done.
// The cut run is read by tools/score/lib/runs.mjs as any run is, and scored through
// score.mjs's mapRuns hook beside the runs as recorded; 1.0's publication is not
// touched (the user's decision on the recommendation, audit §324).
//
// What is not read: a later submission whose verdict the defect also decided is
// never reached once the run is cut, and a run the defect cost nothing (its first
// green submission unchanged) is scored as recorded.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runRecord } from './lib/runs.mjs';
import { treesOf } from './lib/trees.mjs';
import { compareReadings, differences } from './lib/compare-readings.mjs';
import { guardArgs } from '../lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export { differences };

/** The regraded verdicts by run: Map<"model|run", Map<submission, now>>. */
export function regradedByRun(record) {
  const by = new Map();
  for (const s of record.submissions ?? []) {
    if (!s.now || s.now.error) throw new Error(`${s.model} ${s.run} submission ${s.submission}: no regraded verdict (${s.now?.error ?? 'none'})`);
    const k = `${s.model}|${s.run}`;
    if (!by.has(k)) by.set(k, new Map());
    by.get(k).set(s.submission, s.now);
  }
  return by;
}

/**
 * A run read again under regraded verdicts: the trace cut at its first green
 * submission, or null where that is its recorded end. `trace` is the run's trace,
 * `trees` its checkpoint trees ({ manifest, blob }).
 */
export function cutTrace(trace, regraded, trees = null) {
  const end = trace.events.at(-1);
  const events = trace.events.slice(0, -1);
  const builtOk = new Map();
  const out = [];
  let cut = null;
  // The harness's build of a submission follows its snapshot; a 0.7 trace's
  // exec.build names no index and belongs to the snapshot before it, as
  // tools/score/lib/runs.mjs reads it (0.8's harness.build names one).
  const harnessBuild = trace.schema === 'aoi-trace/0.7' ? 'exec.build' : 'harness.build';
  let current = null;
  for (const e0 of events) {
    let e = e0;
    if (e.type === 'artifact.snapshot') current = e.submission_index;
    if (e.type === harnessBuild && !builtOk.has(e.submission_index ?? current)) builtOk.set(e.submission_index ?? current, e.ok === true);
    if (e.type === 'exec.accept' && regraded.has(e.submission_index)) {
      const now = regraded.get(e.submission_index);
      const core = now.core.map((c) => ({ test_id: c.test_id, passed: c.passed }));
      e = { ...e, core, green: builtOk.get(e.submission_index) === true && core.length > 0 && core.every((c) => c.passed) };
    }
    out.push(e);
    if (e.type === 'exec.accept' && e.green === true) { cut = e.submission_index; break; }
  }
  const lastGreen = events.filter((e) => e.type === 'exec.accept' && e.green === true).map((e) => e.submission_index).at(-1) ?? null;
  if (cut === null || (cut === lastGreen && end.status === 'green')) return null;
  const subCps = (end.checkpoints ?? []).filter((c) => c.kind === 'submission').slice(0, cut);
  subCps[cut - 1] = { ...subCps[cut - 1], core_passed_any: true };
  const checkpoints = [...subCps, { ...subCps[cut - 1], kind: 'run_end' }];
  const cutEnd = { ...end, status: 'green', gates: { ...(end.gates ?? {}), boot: true, core: true }, checkpoints };
  delete cutEnd.stop_reason;
  let cutTrees = null;
  if (trees) {
    const subs = trees.manifest.checkpoints.filter((c) => c.kind === 'submission').slice(0, cut);
    cutTrees = { manifest: { ...trees.manifest, checkpoints: [...subs, { ...subs[cut - 1], index: subs.length + 1, kind: 'run_end' }] }, blob: trees.blob };
  }
  return { trace: { ...trace, events: [...out, cutEnd] }, cut, was: { submissions: events.filter((e) => e.type === 'exec.accept').length, status: end.status }, trees: cutTrees };
}

/** The mapRuns that replaces each regraded run with its cut, and what it cut. */
export function regradeMap(record, root) {
  const by = regradedByRun(record);
  const cuts = [];
  const mapRuns = (rs) => rs.map((r) => {
    const k = `${r.model?.name}|${basename(r.file).replace(/\.json$/, '')}`;
    if (!by.has(k)) return r;
    const trace = JSON.parse(readFileSync(r.path, 'utf8'));
    const c = cutTrace(trace, by.get(k), treesOf(r));
    if (!c) return r;
    const rec = runRecord({ trace: c.trace, file: r.file, root, path: r.path });
    rec._trees = c.trees;
    if (!cuts.some((x) => x.key === k)) cuts.push({ key: k, framework: r.framework, model: r.model?.name, run: basename(r.file), cut_at: c.cut, recorded_submissions: c.was.submissions });
    return rec;
  });
  return { mapRuns, cuts };
}

function main() {
  guardArgs(import.meta.url, { string: ['--regrade', '--dir', '--out'], multiple: ['--dir'] });
  const args = process.argv.slice(2);
  const flag = (n, f) => { const i = args.indexOf(n); return i >= 0 && i + 1 < args.length ? args[i + 1] : f; };
  const regradePath = flag('--regrade', null);
  if (!regradePath) { console.error('--regrade <record> is required'); process.exit(2); }
  const dirsArg = args.filter((a, i) => i > 0 && args[i - 1] === '--dir');
  const dirs = dirsArg.length ? dirsArg : ['stage5-0.9-claude-sonnet-5-5', 'stage5-0.9-claude-opus-5-5'];
  const record = JSON.parse(readFileSync(join(ROOT, regradePath), 'utf8'));
  const { mapRuns, cuts } = regradeMap(record, ROOT);
  const { points_moved: moved, curves_moved: curves, views_moved: views, frameworks, order } = compareReadings({ root: ROOT, dirs, mapRuns });
  const out = {
    _what: `1.0's scored values with the runs tools/regrade-core.mjs graded again read under their regraded verdicts, each cut at its first green submission (tools/score/reanalyze-regrade.mjs, audit ${record.audit ?? (record.remedy ? '§332' : '§324')}). 1.0's publication is not changed: this is the size of the core runner defect's effect on it.`,
    regrade: { path: regradePath, task: record.task, framework: record.framework, ...(record.remedy ? { remedy: record.remedy } : { happy_dom: record.happy_dom }), submissions: record.submissions.length },
    runs_cut: cuts.length,
    cuts,
    points_moved: moved,
    ...(curves.length ? { l_curves_moved: curves } : {}),
    views_moved: views,
    frameworks,
    order,
  };
  const OUT = flag('--out', null);
  if (OUT) writeFileSync(join(ROOT, OUT), JSON.stringify(out, null, 2) + '\n');
  console.log(`${cuts.length} run(s) cut; ${moved.length} point(s) moved`);
  for (const p of moved) console.log(`  ${p.framework} × ${p.model}: ${Object.entries(p.moved).map(([a, v]) => `${a} ${v.recorded} → ${v.regraded}`).join(', ')}`);
  for (const c of curves) console.log(`  L's curve, ${c.path} tokens: ${c.recorded} → ${c.regraded}`);
  console.log(`  frameworks recorded ${JSON.stringify(out.frameworks.recorded)}`);
  console.log(`  frameworks regraded ${JSON.stringify(out.frameworks.regraded)}`);
  console.log(`  order ${out.order.recorded.join(' > ')}  →  ${out.order.regraded.join(' > ')}`);
  for (const [name, d] of Object.entries(views)) {
    console.log(`  ${name}: ${d.length} value(s) moved`);
    for (const x of d.slice(0, 12)) console.log(`    ${x.path}: ${JSON.stringify(x.recorded)} → ${JSON.stringify(x.regraded)}`);
  }
}

// Run only as the entry point: tools/test-reanalyze-regrade.mjs imports the functions above.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
