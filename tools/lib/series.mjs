// The runs of a continuous-change series, chained stage to stage (§10-1, #12, audit §327).
//
// A series is run in order: stage 1 from its own starting tree (the reference start),
// and each later stage from the tree the stage before it last submitted — kept by the
// harness under --keep-submissions — or, where that stage submitted nothing, from the
// later stage's own starting tree. Which of the two a stage starts from is known only
// once the stage before it has run, so a run here carries argvAt(), which tools/pilot.mjs
// calls just before it starts the run.
//
// The tree a stage hands on is its last submission less the files its shipped tests
// laid in (tasks/<task>/shipped/<framework>/files/): those are the harness's, and the
// next stage lays its own.
import { existsSync, readdirSync, mkdirSync, cpSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { filesUnder } from './frozen-digest.mjs';

/** The last submission a run kept under its --work directory, or null where it submitted nothing. */
export function lastSubmission(work) {
  if (!existsSync(work)) return null;
  // A run tried again under the same --work leaves one aoi-run- directory a try: the latest is the run's.
  const runDir = readdirSync(work).filter((d) => d.startsWith('aoi-run-')).sort((a, b) => statSync(join(work, a)).mtimeMs - statSync(join(work, b)).mtimeMs).at(-1);
  if (!runDir) return null;
  const subs = join(work, runDir, 'submissions');
  if (!existsSync(subs)) return null;
  const last = readdirSync(subs).map(Number).filter(Number.isInteger).sort((a, b) => a - b).at(-1);
  return last === undefined ? null : join(subs, String(last));
}

/**
 * The tree the next stage starts from, written to `into`: the previous stage's last
 * submission less its shipped tests' files. Null where it submitted nothing.
 */
export function handOn({ root, prevTask, framework, prevWork, into }) {
  const last = lastSubmission(prevWork);
  if (!last) return null;
  const shipped = new Set(filesUnder(join(root, 'tasks', prevTask, 'shipped', framework, 'files')));
  mkdirSync(into, { recursive: true });
  for (const f of filesUnder(last)) {
    if (shipped.has(f)) continue;
    cpSync(join(last, ...f.split('/')), join(into, ...f.split('/')), { recursive: true });
  }
  return into;
}

/**
 * The runs of the series, stage by stage within each series. `cells` lists the
 * series to run as { framework, model, variant, seed }; `harnessArgs(cell)` gives the
 * driver and the rest of the argv a run takes; `outOf(cell, stage)` and
 * `workOf(cell, stage)` say where a stage's trace and kept submissions go.
 */
export function seriesRuns({ root, series, cells, harnessArgs, outOf, workOf, condition = 'c2' }) {
  const runs = [];
  for (const cell of cells) {
    for (let k = 1; k <= series.stages; k++) {
      const task = `${series.task_prefix}${k}`;
      const prevTask = `${series.task_prefix}${k - 1}`;
      const common = [task, cell.framework, ...harnessArgs(cell), '--condition', condition, '--variant', cell.variant,
        '--trial', '1', '--seed', String(cell.seed), '--keep-submissions', '--work', workOf(cell, k)];
      runs.push({
        task, framework: cell.framework, condition: `${condition}.${cell.variant} series ${series.id} stage ${k}/${series.stages}`,
        trial: cell.seed, model: cell.model, out: outOf(cell, k), timeoutMs: 120 * 60000,
        argvAt() {
          if (k === 1) return [...common, '--series', `${series.id}:1:${series.stages}:reference`];
          const prevWork = workOf(cell, k - 1);
          if (!existsSync(prevWork)) throw new Error(`stage ${k - 1} of this series has not run (no ${prevWork})`);
          // A run the OS killed leaves submissions and no trace, and is run again: the stage
          // after it waits for that run, or it would start from a tree no trace records.
          if (!existsSync(outOf(cell, k - 1))) throw new Error(`stage ${k - 1} of this series ended without a trace (no ${outOf(cell, k - 1)}) — run it again first`);
          // A fresh directory each try, so a stage run again never meets an earlier try's tree.
          const into = join(workOf(cell, k), `start-tree-${Date.now()}`);
          const from = handOn({ root, prevTask, framework: cell.framework, prevWork, into });
          return from
            ? [...common, '--series', `${series.id}:${k}:${series.stages}:own`, '--start-tree', from]
            : [...common, '--series', `${series.id}:${k}:${series.stages}:reference`];
        },
      });
    }
  }
  return runs;
}

/** How many stages of each series ended green, read off the stages' traces: the arm's view (§10-1). */
export function stagesSurvived(traces) {
  const by = new Map();
  for (const t of traces) {
    const s = t.run?.series;
    if (!s) continue;
    const key = `${s.id}|${t.run.framework?.name}|${t.run.model?.name}|${t.run.prompt_variant}|${t.run.seed}`;
    if (!by.has(key)) by.set(key, { key, stages: s.stages, green: new Set(), seen: new Set() });
    const e = by.get(key);
    e.seen.add(s.stage);
    if (t.events?.at(-1)?.status === 'green') e.green.add(s.stage);
  }
  return [...by.values()].map((e) => ({ key: e.key, stages: e.stages, run: e.seen.size, survived: e.green.size }));
}
