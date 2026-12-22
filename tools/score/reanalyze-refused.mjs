#!/usr/bin/env node
// What 1.0's values would have been had its harness not carried out a submission that
// came in the same response as a refused write (audit §333, §334).
//
//   node tools/score/reanalyze-refused.mjs [--dir stage5-0.9-claude-sonnet-5-5 --dir stage5-0.9-claude-opus-5-5]
//        [--skip 850] [--out corpus/reanalysis-refused-writes-1.0.json]
//
// THE FAULT. The model writes and submits in one response. Where the harness could not
// read the write it refused it, and went on to the submission, which snapshotted, built
// and graded the tree as it stood before. Until aoi-trace/0.8 a refused call left no
// event, so 1.0's traces do not name such a run.
//
// WHICH RUNS. A run whose first submission's tree is the tree it was handed — the
// checkpoint record names no changed and no deleted file — and whose trace holds no
// gen.edit before it, but holds one after it. An agent that submits the untouched tree on
// purpose would read the same; the traces of 1.1, which name the refusal, show it before
// the one such submission they hold (audit §333).
//
// THE READING. That submission is taken out: its snapshot, its build and its verdict, its
// checkpoint and its tree, and every later submission counts one less. What the agent did
// after reading the verdict it would have done after reading the refusal alone. Nothing
// is graded again.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runRecord } from './lib/runs.mjs';
import { treesOf } from './lib/trees.mjs';
import { compareReadings, rowsMoved } from './lib/compare-readings.mjs';
import { guardArgs } from '../lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OF_A_SUBMISSION = new Set(['artifact.snapshot', 'exec.build', 'harness.build', 'exec.accept']);

/** A run without its untouched first submission, or null where it has none. `trees` is { manifest, blob }. */
export function withoutUntouched(trace, trees) {
  const cps = trees?.manifest?.checkpoints;
  const untouched = (c) => c?.kind === 'submission' && Object.keys(c.changed ?? {}).length === 0 && (c.deleted ?? []).length === 0;
  if (!cps || !untouched(cps[0]) || cps.filter((c) => c.kind === 'submission').length < 2) return null;
  const events = trace.events.slice(0, -1);
  const from = events.findIndex((e) => e.type === 'artifact.snapshot');
  const to = events.findIndex((e) => e.type === 'exec.accept');
  if (from < 0 || to < from || events.slice(0, from).some((e) => e.type === 'gen.edit') || !events.slice(to).some((e) => e.type === 'gen.edit')) return null;
  // The first submission is everything between its snapshot and its verdict: the harness
  // produces those events and no agent event falls among them.
  if (events.slice(from, to + 1).some((e) => !OF_A_SUBMISSION.has(e.type))) return null;
  const rest = [...events.slice(0, from), ...events.slice(to + 1)]
    .map((e) => (typeof e.submission_index === 'number' ? { ...e, submission_index: e.submission_index - 1 } : e));
  const end = trace.events.at(-1);
  return {
    trace: { ...trace, events: [...rest, { ...end, checkpoints: end.checkpoints.slice(1) }] },
    trees: { manifest: { ...trees.manifest, checkpoints: cps.slice(1).map((c, i) => ({ ...c, index: i + 1 })) }, blob: trees.blob },
    was_green: events[to].green === true,
  };
}

/** The mapRuns that takes those submissions out, and the runs it changed. */
export function refusedMap(root) {
  const runs = [];
  const mapRuns = (rs) => rs.map((r) => {
    const out = withoutUntouched(JSON.parse(readFileSync(r.path, 'utf8')), treesOf(r));
    if (!out) return r;
    const rec = runRecord({ trace: out.trace, file: r.file, root, path: r.path });
    rec._trees = out.trees;
    const run = basename(r.file);
    if (!runs.some((x) => x.model === r.model?.name && x.run === run)) runs.push({ framework: r.framework, model: r.model?.name, run, first_submission_was_green: out.was_green });
    return rec;
  });
  return { mapRuns, runs };
}

function main() {
  guardArgs(import.meta.url, { string: ['--dir', '--skip', '--out'], multiple: ['--dir'] });
  const args = process.argv.slice(2);
  const flag = (n, f) => { const i = args.indexOf(n); return i >= 0 && i + 1 < args.length ? args[i + 1] : f; };
  const given = args.filter((a, i) => i > 0 && args[i - 1] === '--dir');
  const dirs = given.length ? given : ['stage5-0.9-claude-sonnet-5-5', 'stage5-0.9-claude-opus-5-5'];
  const skip = String(flag('--skip', '')).split(',').filter(Boolean).map(Number);
  const { mapRuns, runs } = refusedMap(ROOT);
  const c = compareReadings({ root: ROOT, dirs, mapRuns });
  const rows = rowsMoved({ root: ROOT, dirs, mapRuns, scores: c._scores, skip });
  const count = (l, k) => Object.fromEntries(Object.entries(l.reduce((g, r) => ({ ...g, [k(r)]: (g[k(r)] ?? 0) + 1 }), {})).sort());
  const out = {
    _what: "1.0's values with each first submission of an untouched tree taken out: the submission its harness carried out although the write before it, in the same response, had been refused (tools/score/reanalyze-refused.mjs, audit §334). 1.0's publication is not changed: this is the size of the fault's effect on it.",
    runs_changed: runs.length,
    first_submissions_not_green: runs.filter((r) => !r.first_submission_was_green).length,
    by_framework: count(runs, (r) => r.framework),
    by_task: count(runs, (r) => r.run.split('.')[0]),
    runs,
    points_moved: c.points_moved,
    rows_moved: rows,
    ...(skip.length ? { rows_not_read: skip } : {}),
    frameworks: c.frameworks,
    order: c.order,
  };
  const OUT = flag('--out', null);
  if (OUT) writeFileSync(join(ROOT, OUT), JSON.stringify(out, null, 2) + '\n');
  console.log(`${runs.length} run(s) changed, ${out.first_submissions_not_green} of their first submissions not green; ${c.points_moved.length} point(s) moved`);
  for (const p of c.points_moved) console.log(`  ${p.framework} × ${p.model}: ${JSON.stringify(p.moved)}`);
  console.log(`  frameworks ${JSON.stringify(c.frameworks)}`);
  for (const [line, d] of Object.entries(rows)) { console.log(`  L${line}: ${d.length} value(s) moved`); for (const x of d.slice(0, 14)) console.log(`    ${x.path}: ${JSON.stringify(x.recorded)?.slice(0, 80)} → ${JSON.stringify(x.regraded)?.slice(0, 80)}`); }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
