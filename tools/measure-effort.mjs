#!/usr/bin/env node
// The effort of reaching green, compared between the frameworks: the reading 1.1's
// pre-registration fixes before its runs (docs/AOI-spec-1.1-draft.md, "Pre-registration,
// second part"; audit §334).
//
//   node tools/measure-effort.mjs --measurement [--out corpus/effort-1.1.json]
//   node tools/measure-effort.mjs --dir <run directory> [--dir …] [--new <task,task>] [--out <file>]
//   node tools/measure-effort.mjs --first-measurement [--out corpus/effort-1.0.json]
//   node tools/measure-effort.mjs --design [--out corpus/effort-design-1.1.json]
//
// --measurement reads 1.1's own runs, tools/pilot.mjs --plan e1.1's, with the fifteen tasks
// the pre-registration names as the new ones (tools/lib/effort-1.1.mjs).
// --first-measurement reads 1.0's C2 runs, whose usage only the ledger holds. Its figures
// are why this comparison was chosen, so they are its motivation and never its result.
// --design says how often the main test would separate the frameworks, by the number of
// new tasks and of seeds a wording: tasks drawn with replacement from the ten of
// corpus/effort-1.0.json, the noise of the runs added, 2,000 measurements a line of 400
// relabellings each; once with 1.0's differences and once with 0.7 of them.
// --new names the tasks 1.0 did not run. The main test is over them alone: the comparison
// was chosen after 1.0's ten tasks showed a difference, so those ten can repeat it and
// cannot confirm it.
//
// THE QUANTITY. A run's effort is the output tokens the model spent from its first call to
// its first green submission, which ends the run. The tokens of a call whose write_files
// the harness refused are left out: the call is made again whole, and what is refused is
// the shape of an argument to this harness's tool, not the code. The reading with them in
// is given beside. A trace before aoi-trace/0.8 names no refusal, so 1.0 is read with
// every token.
//
// WHICH RUNS. C2, the public wordings, code tasks that are no trap: a trap task's
// placement is each framework's own. A stage of a series is read apart, below. A run that
// did not end green has no effort of
// reaching green; it is left out and counted.
//
// THE PRECONDITION. A task is compared where, at every framework and model, at least
// three quarters of its runs end green; one that is not is left out for all of them, and
// named. With fewer than ten tasks left to the main test nothing is tested.
//
// THE LAYOUT. For each task and framework: the mean over the models of the mean over the
// wordings of the mean of the natural logarithm of the effort. A framework's index is the
// mean over the tasks of its difference from the task's mean over the five frameworks,
// given as a percentage of that (geometric) mean.
//
// THE MAIN TEST, over tasks. F is the frameworks' mean square over that of framework ×
// task. Its p is the share of 20,000 random relabellings of the frameworks within each
// task, from a fixed seed, whose F is as large, the layout as given counted among them.
// The frameworks are read as separated where p is at or under 0.05. Repeating runs does
// not make this test surer; more tasks do.
//
// THE PAIRS. Each pair of frameworks: a paired t test over the tasks, the ten p values
// adjusted by Holm's step-down. A pair is named where the adjusted p is at or under 0.05,
// and no other order between frameworks is stated. A framework's 95% interval is over
// tasks and not adjusted.
//
// BESIDE IT, and deciding nothing: the same at each model; on these tasks alone, where
// the noise is the runs' (the discrimination ratio of the first part, read at 3); making
// a page (Generation) and changing one apart; every task, 1.0's among them, and 1.0's
// alone; the runs given no hint; the other measures — calls, API time, and output tokens
// other than the code written.
//
// THE DEPARTURE (audit §337), written after 460 of the 1,000 runs were made and before any
// figure by framework was read. Those runs' harness told the agent which shipped tests
// failed and not why, so a run whose own code failed one looked for the reason blind, and
// some wrote many times what the task's other runs did. The rest are made with the reason
// handed over. Every run stays in the reading above, which is the registered one. Beside
// it the main test is read again without the runs so hurt: the harness of the first 460,
// named by its digest in the trace, and a shipped test failing after the agent had written
// a file. The registered reading overstates what those runs' frameworks cost, and this one
// understates it, since a run whose code failed a test had also gone wrong of itself. So
// the frameworks are said to be separated, and a pair is named, only where both readings
// have it (`stated`).
//
// THE CONTINUOUS-CHANGE ARM (H2), unscored: does the effort of a change grow with what is
// already there, and more at some framework than at others? A series is five stages, the
// first making the page and stages 2 to 5 each changing the tree the stage before left. A
// block is a model, a wording and a seed: one series at each framework. Four things are read.
//   - The stages each series ends green, by framework and model.
//   - At each stage, the frameworks' indices as above, over the blocks whose five runs of
//     the stage all end green.
//   - The growth: a series' least-squares slope of log effort over stages 2 to 5, over the
//     blocks whose five series are green at all four. The table of blocks × frameworks is
//     tested as the main one is, by relabelling within each block; the growth is read as
//     differing between the frameworks at p ≤ 0.05. A framework's own is given as a percent
//     a stage above or below the five's mean. With fewer than four such blocks nothing is
//     tested.
//   - The five frameworks' mean effort at each stage, which is no measure of growth by
//     itself: the stages ask for different things.
// It is one series of changes: what the test sets the frameworks against is the noise of
// repeated runs, and the result is about that series alone.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRuns } from './score/lib/runs.mjs';
import { guardArgs } from './lib/cli.mjs';
import { EFFORT_TASKS, SILENT_HARNESS, measurementDirs } from './lib/effort-1.1.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const FRAMEWORKS = ['angular', 'react', 'solid', 'svelte', 'vue'];
const PUBLIC = ['v1', 'v2'];
export const RULE = { green_share: 0.75, least_tasks: 10, alpha: 0.05, draws: 20000, seed: 334 };
const mean = (x) => x.reduce((a, b) => a + b, 0) / x.length;
const round = (x, d = 4) => (x === null || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d);
const percent = (d) => round(100 * (Math.exp(d) - 1), 1);

// ---- the statistics ---------------------------------------------------------------------

/** F of the columns of a tasks × frameworks table against rows × columns. */
export function fOf(table) {
  const T = table.length; const k = table[0].length;
  const g = mean(table.flat());
  const col = table[0].map((_, i) => mean(table.map((r) => r[i])));
  let within = 0;
  for (const r of table) { const m = mean(r); r.forEach((x, i) => { within += (x - col[i] - m + g) ** 2; }); }
  return (T * col.reduce((s, x) => s + (x - g) ** 2, 0) / (k - 1)) / (within / ((k - 1) * (T - 1)));
}

/** A uniform stream from a seed (mulberry32), so a reading comes out the same each time. */
export function stream(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** The share of relabellings within each row whose F is as large as the table's own, itself counted. */
export function permutationP(table, { draws = RULE.draws, seed = RULE.seed } = {}) {
  const u = stream(seed); const own = fOf(table); let as = 1;
  for (let n = 1; n < draws; n++) {
    const t = table.map((r) => { const x = [...r]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; });
    if (fOf(t) >= own - 1e-12) as += 1;
  }
  return as / draws;
}

/** The regularized incomplete beta function, by its continued fraction. */
function beta(x, a, b) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const lg = (z) => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953]; let y = z; const t = z + 5.5; let s = 1.000000000190015; for (const k of c) { y += 1; s += k / y; } return -(t - (z + 0.5) * Math.log(t)) + Math.log((2.5066282746310005 * s) / z); };
  if (x > (a + 1) / (a + b + 2)) return 1 - beta(1 - x, b, a);
  let c = 1; let d = 1 / (1 - ((a + b) * x) / (a + 1)); let h = d;
  for (let m = 1; m < 300; m++) {
    const e = (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m)); d = 1 / (1 + e * d); c = 1 + e / c; h *= d * c;
    const o = (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1)); d = 1 / (1 + o * d); c = 1 + o / c; h *= d * c;
    if (Math.abs(d * c - 1) < 1e-13) break;
  }
  return (Math.exp(lg(a + b) - lg(a) - lg(b) + a * Math.log(x) + b * Math.log(1 - x)) * h) / a;
}
/** The two-sided p of Student's t. */
export const tP = (t, df) => beta(df / (df + t * t), df / 2, 0.5);
/** The two-sided 95% point of Student's t, by bisection on tP. */
export function t95(df) { let lo = 0; let hi = 100; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (tP(m, df) > 0.05) lo = m; else hi = m; } return (lo + hi) / 2; }

/** Every pair of columns: a paired t test over the rows, adjusted by Holm. */
export function pairsOf(table, names = FRAMEWORKS) {
  const out = [];
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
    const d = table.map((r) => r[i] - r[j]); const m = mean(d); const se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
    const h = t95(d.length - 1) * se;
    out.push({ pair: [names[i], names[j]], difference_percent: percent(m), interval_percent: [percent(m - h), percent(m + h)], p: se === 0 ? (m === 0 ? 1 : 0) : tP(m / se, d.length - 1) });
  }
  let worst = 0;
  [...out].sort((a, b) => a.p - b.p).forEach((x, k) => { worst = Math.max(worst, Math.min(1, x.p * (out.length - k))); x.p_holm = worst; x.separated = worst <= RULE.alpha; });
  return out.map((x) => ({ ...x, p: round(x.p), p_holm: round(x.p_holm) }));
}

// ---- from runs to the layout ------------------------------------------------------------

/** Whether the agent's own code failed a shipped test under the harness that did not say why (audit §337). */
export function failedBlind(run) {
  if (!String(run.stamps?.harness ?? '').includes(`self@${SILENT_HARNESS}`)) return false;
  const wrote = run.events.findIndex((e) => e.type === 'gen.edit');
  return wrote >= 0 && run.events.some((e, i) => i > wrote && e.type === 'exec.test' && (e.failed.length > 0 || e.passed.length === 0));
}

/** What a run spent. `entry` is its ledger entry, for a trace that carries no usage. */
export function effortOf(run, entry = null) {
  const written = run.events.filter((e) => e.type === 'gen.edit').reduce((s, e) => s + (e.tokens_out ?? 0), 0);
  const base = { task: run.task, type: run.type, framework: run.framework, model: run.model.name, wording: run.variant, seed: run.seed, stage: run.series?.stage ?? null, green: run.green, hinted: run.hints.length > 0, blind: failedBlind(run), written };
  if (!run.usage) {
    if (!entry) throw new Error(`${run.file}: the trace carries no usage and no ledger entry was given`);
    return { ...base, output: entry.output_tokens, output_all: entry.output_tokens, calls: entry.calls, api_ms: entry.api_ms ?? null, refused_calls: null };
  }
  // A tool event belongs to the model.call before it.
  let call = null; let refused = 0; const calls = new Set();
  for (const e of run.events) {
    if (e.type === 'model.call') call = e;
    if (e.type === 'agent.rejected' && e.tool === 'write_files' && call && !calls.has(call)) { calls.add(call); refused += call.output_tokens ?? 0; }
  }
  return { ...base, output: run.usage.output_tokens - refused, output_all: run.usage.output_tokens, calls: run.usage.calls, api_ms: entry?.api_ms ?? null, refused_calls: calls.size };
}

const by = (xs, f) => { const m = new Map(); for (const x of xs) { const k = f(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; };

/** The tasks the precondition keeps, and why the others go: { kept, left_out }. */
export function precondition(rows, models) {
  const kept = []; const left_out = [];
  for (const [task, xs] of [...by(rows, (r) => r.task)].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const short = [];
    for (const f of FRAMEWORKS) for (const m of models) {
      const c = xs.filter((r) => r.framework === f && r.model === m); const g = c.filter((r) => r.green).length;
      if (!c.length || g < RULE.green_share * c.length || new Set(c.filter((r) => r.green).map((r) => r.wording)).size < new Set(xs.map((r) => r.wording)).size) short.push(`${f} × ${m}: ${g} of ${c.length} green`);
    }
    if (short.length) left_out.push({ task, short }); else kept.push(task);
  }
  return { kept, left_out };
}

/** The tasks × frameworks table of mean logs of one measure over the green runs. */
export function layout(rows, tasks, models, measure = (r) => r.output) {
  const green = by(rows.filter((r) => r.green), (r) => `${r.task}|${r.framework}|${r.model}`);
  return tasks.map((t) => FRAMEWORKS.map((f) => mean(models.map((m) => mean([...by(green.get(`${t}|${f}|${m}`), (r) => r.wording).values()].map((x) => mean(x.map((r) => Math.log(measure(r))))))))));
}

/** Each framework's index over the tasks, and its 95% interval over tasks. */
export function indexOf(table) {
  const d = table.map((r) => { const m = mean(r); return r.map((x) => x - m); });
  return Object.fromEntries(FRAMEWORKS.map((f, i) => {
    const x = d.map((r) => r[i]); const m = mean(x); const h = x.length > 1 ? t95(x.length - 1) * Math.sqrt(x.reduce((s, y) => s + (y - m) ** 2, 0) / (x.length - 1) / x.length) : null;
    return [f, { percent: percent(m), interval_percent: h === null ? null : [percent(m - h), percent(m + h)] }];
  }));
}

/** On these tasks alone: the frameworks' variance over the runs' noise, a replicate being a wording and a seed (mod 5). */
export function onTheseTasks(rows, tasks, models) {
  const green = rows.filter((r) => r.green && tasks.includes(r.task));
  const reps = [...by(green, (r) => `${r.wording}|${Number(r.seed) % 5}`).values()];
  const perRep = (f) => reps.map((x) => mean([...by(x.filter((r) => r.framework === f), (r) => `${r.task}|${r.model}`).values()].map((c) => mean(c.map((r) => Math.log(r.output))))));
  const table = layout(rows, tasks, models); const value = FRAMEWORKS.map((_, i) => mean(table.map((r) => r[i]))); const g = mean(value);
  const noise = mean(FRAMEWORKS.map((f) => { const x = perRep(f); const m = mean(x); return x.reduce((s, y) => s + (y - m) ** 2, 0) / (x.length - 1) / x.length; }));
  return { ratio: round(value.reduce((s, x) => s + (x - g) ** 2, 0) / (value.length - 1) / noise, 1), replicates: reps.length };
}

const CHANGES = [2, 3, 4, 5];
const LEAST_BLOCKS = 4;
/** The slope of y over the stages 2 to 5, by least squares. */
const slope = (y) => { const c = mean(CHANGES); const m = mean(y); return CHANGES.reduce((s, x, i) => s + (x - c) * (y[i] - m), 0) / CHANGES.reduce((s, x) => s + (x - c) ** 2, 0); };

/** The continuous-change arm's reading, over rows that are stages of the series. */
export function readArm(rows) {
  const blocks = [...by(rows, (r) => `${r.model}|${r.wording}|${r.seed}`).values()];
  const cell = (b, f, k) => b.find((r) => r.framework === f && r.stage === k && r.green) ?? null;
  const table = (bs, stages, value) => bs.filter((b) => FRAMEWORKS.every((f) => stages.every((k) => cell(b, f, k)))).map((b) => FRAMEWORKS.map((f) => value(stages.map((k) => Math.log(cell(b, f, k).output)))));
  const series = [...by(rows, (r) => `${r.framework}|${r.model}`)].sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([k, xs]) => [k, [...by(xs, (r) => `${r.wording}|${r.seed}`).values()].map((s) => s.filter((r) => r.green).length)]);
  const stages = [1, ...CHANGES].map((k) => { const t = table(blocks, [k], (y) => y[0]); return { stage: k, blocks: t.length, mean_effort: t.length ? round(Math.exp(mean(t.flat())), 0) : null, index: t.length ? indexOf(t) : null }; });
  const growth = table(blocks, CHANGES, slope); const p = growth.length >= LEAST_BLOCKS ? permutationP(growth) : null;
  return {
    runs: rows.length, blocks: blocks.length, stages_ended_green: Object.fromEntries(series), stages,
    growth: p !== null
      ? { blocks: growth.length, percent_a_stage: indexOf(growth), f: round(fOf(growth), 2), p: round(p), differs: p <= RULE.alpha }
      : { tested: false, why: `${growth.length} block(s) of five series green at stages 2 to 5, under the ${LEAST_BLOCKS} the test asks` },
  };
}

/** The standard deviation of the log effort between runs of one cell (task, framework, model, wording), pooled. */
export function runToRunSd(rows) {
  let ss = 0; let df = 0;
  for (const c of by(rows.filter((r) => r.green), (r) => `${r.task}|${r.framework}|${r.model}|${r.wording}`).values()) { const x = c.map((r) => Math.log(r.output)); const m = mean(x); ss += x.reduce((s, y) => s + (y - m) ** 2, 0); df += x.length - 1; }
  return df ? Math.sqrt(ss / df) : null;
}

/** The share of measurements the main test would separate, were the tasks drawn from the record's own. */
export function designShare(record, { tasks, seeds, kept = 1, sims = 2000, draws = 400 }) {
  const u = stream(RULE.seed); const z = () => Math.sqrt(-2 * Math.log(u() || 1e-12)) * Math.cos(2 * Math.PI * u());
  const d = Object.values(record.by_task_percent).map((t) => FRAMEWORKS.map((f) => Math.log(1 + t[f] / 100)));
  const m = FRAMEWORKS.map((_, i) => mean(d.map((x) => x[i]))); const sd = record.run_to_run_sd / Math.sqrt(record.models.length * 2 * seeds);
  let hit = 0;
  for (let i = 0; i < sims; i++) if (permutationP(Array.from({ length: tasks }, () => d[Math.floor(u() * d.length)].map((x, j) => x - (1 - kept) * m[j] + sd * z())), { draws, seed: i }) <= RULE.alpha) hit += 1;
  return round(hit / sims, 3);
}

const OTHER = { 'every output token, the refused calls\' too': (r) => r.output_all, 'output tokens other than the code written': (r) => Math.max(1, r.output - r.written), calls: (r) => r.calls, 'API time': (r) => r.api_ms };

/** The whole reading of rows made by effortOf. */
export function readEffort(rows, { newTasks = [] } = {}) {
  const models = [...new Set(rows.map((r) => r.model))].sort();
  const { kept, left_out } = precondition(rows, models);
  const type = new Map(rows.map((r) => [r.task, r.type]));
  const tested = newTasks.length ? kept.filter((k) => newTasks.includes(k)) : kept;
  const earlier = kept.filter((k) => !tested.includes(k));
  const enough = tested.length >= RULE.least_tasks;
  const test = (tasks, ms, measure) => { const t = layout(rows, tasks, ms, measure); return { tasks: tasks.length, index: indexOf(t), f: round(fOf(t), 2), p: round(permutationP(t)) }; };
  // The tasks that still have a green run in every cell once the hinted runs are out.
  const hintless = (tasks) => {
    const bare = rows.filter((r) => !r.hinted); const left = precondition(bare, models).kept.filter((k) => tasks.includes(k));
    if (left.length < 2) return null; const t = layout(bare, left, models);
    return { tasks: left.length, index: indexOf(t), f: round(fOf(t), 2), p: round(permutationP(t)) };
  };
  const part = (tasks, ms = models) => (tasks.length >= 2 ? { tasks, index: indexOf(layout(rows, tasks, ms)) } : { tasks, index: null });
  const all = kept.length ? layout(rows, kept, models) : [];
  const main = enough ? test(tested, models) : null;
  const withPairs = (m, table) => ({ ...m, separated: m.p <= RULE.alpha, pairs: pairsOf(table) });
  const registered = main ? withPairs(main, layout(rows, tested, models)) : null;
  // The departure's second reading (audit §337), and what both readings have.
  const departure = () => {
    const rest = rows.filter((r) => !r.blind); const left = precondition(rest, models).kept.filter((k) => tested.includes(k));
    const t = left.length >= RULE.least_tasks ? layout(rest, left, models) : null;
    const without = t ? withPairs({ tasks: left.length, index: indexOf(t), f: round(fOf(t), 2), p: round(permutationP(t)) }, t) : { tested: false, why: `${left.length} task(s) to test, under the ${RULE.least_tasks} the test asks` };
    const names = (m) => (m?.separated ? m.pairs.filter((x) => x.separated).map((x) => x.pair.join(' and ')) : []);
    return { runs_left_out: rows.length - rest.length, without_them: without, stated: { separated: Boolean(registered?.separated && without.separated), pairs: names(registered).filter((x) => names(without).includes(x)) } };
  };
  return {
    runs: rows.length, not_green: rows.filter((r) => !r.green).length, models, tasks_compared: kept, tasks_tested: tested, tasks_left_out: left_out,
    main: registered ?? { tested: false, why: `${tested.length} task(s) to test, under the ${RULE.least_tasks} the test asks` },
    ...(rows.some((r) => r.blind) ? { departure_337: departure() } : {}),
    by_task_percent: Object.fromEntries(kept.map((k, i) => [k, Object.fromEntries(FRAMEWORKS.map((f, j) => [f, percent(all[i][j] - mean(all[i]))]))])),
    each_model: enough ? Object.fromEntries(models.map((m) => [m, test(tested, [m])])) : null,
    on_these_tasks: tested.length ? Object.fromEntries([['both models', models], ...models.map((m) => [m, [m]])].map(([n, ms]) => [n, onTheseTasks(rows.filter((r) => ms.includes(r.model)), tested, ms)])) : null,
    making_a_page: part(tested.filter((k) => type.get(k) === 'Generation')),
    changing_a_page: part(tested.filter((k) => type.get(k) !== 'Generation')),
    ...(earlier.length ? { every_task: test(kept, models), tasks_of_the_first_measurement: earlier.length >= 2 ? test(earlier, models) : part(earlier) } : {}),
    run_to_run_sd: round(runToRunSd(rows)),
    runs_given_a_hint: rows.filter((r) => r.hinted).length,
    without_the_hinted_runs: enough && rows.some((r) => r.hinted) ? hintless(tested) : null,
    other_measures: Object.fromEntries(Object.entries(OTHER).map(([n, f]) => [n, enough && rows.every((r) => !r.green || Number.isFinite(f(r))) ? test(tested, models, f) : null])),
  };
}

function main() {
  guardArgs(import.meta.url, { string: ['--dir', '--new', '--out'], boolean: ['--measurement', '--first-measurement', '--design'], multiple: ['--dir'] });
  const args = process.argv.slice(2);
  const flag = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] ?? null : null; };
  const first = args.includes('--first-measurement'); const measured = args.includes('--measurement');
  if (measured && (first || args.includes('--dir') || args.includes('--new'))) { console.error('measure-effort: --measurement names its own runs and new tasks'); process.exit(2); }
  if (args.includes('--design')) {
    const record = JSON.parse(readFileSync(join(ROOT, 'corpus', 'effort-1.0.json'), 'utf8'));
    const lines = [10, 12, 15, 18].flatMap((tasks) => [2, 3].map((seeds) => ({ tasks, seeds, separated_with_these_differences: designShare(record, { tasks, seeds }), separated_with_0_7_of_them: designShare(record, { tasks, seeds, kept: 0.7 }) })));
    const design = { _what: 'How often the main test of tools/measure-effort.mjs would separate the frameworks, by the number of new tasks and of seeds a wording (--design, audit §334). The tasks are drawn from the ten of corpus/effort-1.0.json, so it says what those ten make likely and not what new tasks will show.', from: 'corpus/effort-1.0.json', lines };
    if (flag('--out')) writeFileSync(join(ROOT, flag('--out')), JSON.stringify(design, null, 2) + '\n');
    for (const l of lines) console.log(`${l.tasks} tasks × ${l.seeds} seeds: ${(100 * l.separated_with_these_differences).toFixed(0)}%, with 0.7 of the differences ${(100 * l.separated_with_0_7_of_them).toFixed(0)}%`);
    return;
  }
  const dirs = first ? ['stage5-0.9-claude-opus-5-5', 'stage5-0.9-claude-sonnet-5-5'] : measured ? measurementDirs(ROOT) : args.filter((a, i) => i > 0 && args[i - 1] === '--dir');
  if (!dirs.length) { console.error('measure-effort: --measurement, --first-measurement or --dir is required'); process.exit(2); }
  // The last entry of a trace: 1.0's sonnet half was measured twice into the same paths
  // (audit §258, §260), and the first one's entries name traces that are no longer there.
  const ledger = new Map(JSON.parse(readFileSync(join(ROOT, 'tools', 'run-ledger.json'), 'utf8')).runs.filter((e) => e.trace).map((e) => [e.trace.split('\\').join('/'), e]));
  const entry = (r) => ledger.get(relative(ROOT, r.path).split('\\').join('/')) ?? null;
  const all = dirs.flatMap((dir) => loadRuns({ root: ROOT, dir })).filter((r) => r.cond === 'c2' && PUBLIC.includes(r.variant) && !['Trap', 'Comprehension'].includes(r.type)).map((r) => effortOf(r, entry(r)));
  const rows = all.filter((r) => r.stage === null); const arm = all.filter((r) => r.stage !== null);
  if (!rows.length) { console.error('measure-effort: no C2 run of a code task there'); process.exit(2); }
  const out = {
    _what: first
      ? "The effort of reaching green over 1.0's C2 runs, read by the rule 1.1's pre-registration fixes (tools/measure-effort.mjs, audit §334). The comparison was chosen after these figures were seen: they are its motivation, and no result."
      : "The effort of reaching green, read by the rule 1.1's pre-registration fixed before the runs (tools/measure-effort.mjs, audit §334).",
    dirs, rule: RULE, ...readEffort(rows, { newTasks: measured ? EFFORT_TASKS : (flag('--new') ?? '').split(',').filter(Boolean) }),
    ...(arm.length ? { continuous_change_arm: readArm(arm) } : {}),
  };
  if (flag('--out')) writeFileSync(join(ROOT, flag('--out')), JSON.stringify(out, null, 2) + '\n');
  const line = (x) => FRAMEWORKS.map((f) => `${f} ${x[f].percent > 0 ? '+' : ''}${x[f].percent}%`).join('  ');
  console.log(`${out.runs} run(s), ${out.not_green} not green; ${out.tasks_compared.length} task(s) compared${out.tasks_left_out.length ? `, left out: ${out.tasks_left_out.map((x) => x.task).join(', ')}` : ''}`);
  if (out.continuous_change_arm) {
    const a = out.continuous_change_arm; const g = a.growth;
    console.log(`the arm: ${a.runs} stage run(s), ${a.blocks} block(s); ${g.tested === false ? g.why : `growth over stages 2 to 5 ${g.differs ? 'differs' : 'is not told apart'} between the frameworks, F ${g.f}, p ${g.p}, over ${g.blocks} block(s)\n  ${line(g.percent_a_stage)} a stage`}`);
  }
  if (out.main.tested === false) { console.log(out.main.why); return; }
  console.log(`main, over tasks: F ${out.main.f}, p ${out.main.p} — ${out.main.separated ? 'separated' : 'not separated'}\n  ${line(out.main.index)}`);
  const named = out.main.pairs.filter((x) => x.separated); console.log(`  pairs separated: ${named.map((x) => `${x.pair.join(' and ')} (${x.difference_percent}%)`).join(', ') || 'none'}`);
  if (out.departure_337) {
    const { runs_left_out, without_them: w, stated } = out.departure_337;
    console.log(`without the ${runs_left_out} run(s) that failed a shipped test unsaid why (audit §337): ${w.tested === false ? w.why : `F ${w.f}, p ${w.p}\n  ${line(w.index)}`}`);
    console.log(`  stated, as both readings have it: ${stated.separated ? 'separated' : 'not separated'}; pairs: ${stated.pairs.join(', ') || 'none'}`);
  }
  for (const [m, x] of Object.entries(out.each_model)) console.log(`${m}: F ${x.f}, p ${x.p}\n  ${line(x.index)}`);
  console.log(`on these tasks, ratio: ${Object.entries(out.on_these_tasks).map(([k, x]) => `${k} ${x.ratio}`).join(', ')}`);
  console.log(`making a page (${out.making_a_page.tasks.length}): ${line(out.making_a_page.index)}\nchanging one (${out.changing_a_page.tasks.length}): ${line(out.changing_a_page.index)}`);
  for (const [n, x] of [['every task', out.every_task], ["the first measurement's tasks", out.tasks_of_the_first_measurement]]) if (x?.index) console.log(`${n}: p ${x.p}  ${line(x.index)}`);
  for (const [n, x] of Object.entries(out.other_measures)) if (x) console.log(`${n}: p ${x.p}  ${line(x.index)}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
