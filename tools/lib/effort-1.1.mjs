// The runs of 1.1's measurement, the effort of reaching green, as the second part of the
// pre-registration allocates them (docs/AOI-spec-1.1-draft.md, "Pre-registration, second
// part", audit §335), and the smoke that prices the tasks no live run has met.
// tools/pilot.mjs runs both: --plan e1.1 and --plan e1.1-smoke; tools/measure-effort.mjs
// --measurement reads the first.
//
// THE PARTS, 1,000 runs at both models of the version's set, all under C2:
//   new     the fifteen tasks 1.0 did not run, at every framework, both public wordings,
//           two seeds: 15 × 5 × 2 × 2 × 2 = 600. The main test is over these alone.
//   first   1.0's ten code tasks that are no trap, the same at one seed: 200. Read beside.
//   arm     the continuous-change arm, unscored: 5 × 2 × 2 × 2 series of the register
//           series' five stages, chained: 200.
//
// THE VALUES are §6.4's registered ones, 1.0's; no pilot derives them again.
//
// THE ORDER. Part by part, and within one seed-major, then task, wording and model, with
// the five frameworks one after another inside: a plan the cap or the credit stops leaves
// every framework short by the same cells, and an hour in which the provider is slow is an
// hour of all five.
//
// THE INSTRUMENT is the two commits a paid session records (openSession). The first
// session of e1.1 is the freeze the registration speaks of: a later one at another
// instrument is a departure, with its reason. There is one (audit §337): runs 1 to 460
// were made by a harness whose run_tests named the failed tests and not why they failed,
// and the rest by the repaired one. SILENT_HARNESS is the first's digest, as the traces
// stamp it, by which the reader knows its runs.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FRAMEWORKS, liveMatrix } from './matrix.mjs';
import { oneRun, armRuns } from './pilot-1.1.mjs';

/** The tasks 1.0 did not run, as the pre-registration names them: eight make a page, seven change one. */
export const EFFORT_TASKS = [
  't-day-takings', 't-seat-plan', 't-bill-split', 't-quiz-round', 't-member-table', 't-packing-bags', 't-parcel-lookup', 't-habit-week',
  't-department-discount', 't-book-search', 't-week-board', 't-stock-room', 't-contact-edit', 't-playlist-order', 't-album-choose',
];
/** Those no live run has met: the smoke's. The other three were run at the smoke and the screen of the first part. */
export const UNMET_TASKS = EFFORT_TASKS.filter((id) => !['t-day-takings', 't-department-discount', 't-book-search'].includes(id));
/** The records of the tasks' validity (tools/check-candidate.mjs), the arm's stages among the first's. */
export const RECORDS = ['corpus/candidates-1.1.json', 'corpus/effort-tasks-1.1.json'];

/** The harness that did not say why a shipped test failed: tools/harness.mjs at 77f53d99, as run.components.harness stamps it. */
export const SILENT_HARNESS = '1a3b0e0586aca89e';

export const PARTS = ['new', 'first', 'arm'];
export const REGISTERED_RUNS = { new: 600, first: 200, arm: 200 };
const SEEDS = { new: 2, first: 1, arm: 2 };
const WORDINGS = ['v1', 'v2'];
const RUNS_OF_A_REFERENCE = 10;

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const dirOf = (model) => `effort-1.1-${model}`;

/** The run directories of e1.1, for the reader. */
export function measurementDirs(root) {
  const panel = readJson(join(root, 'catalog', 'panel.proposed.json'));
  return [...panel.models.chosen].sort().map(dirOf);
}

/**
 * The tasks of the plan, refused where one does not stand as registered: its validity
 * record says that it holds, at all five frameworks and over ten runs of the reference;
 * its manifest says what it is run for and selects it for no cell; it publishes both
 * wordings. `records` replaces the record files (the self-test).
 */
export function effortTasks(root, { records = null } = {}) {
  const rec = Object.assign({}, ...(records ?? RECORDS.map((p) => readJson(join(root, p)))).map((r) => r.tasks ?? {}));
  const manifestOf = (id) => readJson(join(root, 'tasks', id, 'task.json'));
  const problems = [];
  const series = readJson(join(root, 'tools', 'series', 'register', 'series.json'));
  const stages = Array.from({ length: series.stages }, (_, i) => `${series.task_prefix}${i + 1}`);
  for (const id of [...EFFORT_TASKS, ...stages]) {
    const r = rec[id];
    if (!r) { problems.push(`${id} has no validity record`); continue; }
    if (r.holds !== true) problems.push(`${id}: its record does not say the validity conditions hold`);
    if (!(r.runs >= RUNS_OF_A_REFERENCE)) problems.push(`${id}: its record is of ${r.runs} run(s) of the reference and not ${RUNS_OF_A_REFERENCE}`);
    const unchecked = FRAMEWORKS.filter((fw) => !r.frameworks?.[fw]);
    if (unchecked.length) problems.push(`${id}: not checked at ${unchecked.join(', ')}`);
  }
  for (const id of EFFORT_TASKS) {
    const m = manifestOf(id);
    if (m.selected !== false) problems.push(`${id} says selected, and it is in no cell of the matrix`);
    if (!m.effort_task) problems.push(`${id}: its manifest does not say it is a task of the effort's comparison (effort_task)`);
  }
  const count = (type) => EFFORT_TASKS.filter((id) => manifestOf(id).type === type).length;
  if (count('Generation') !== 8 || count('Modification') !== 7) problems.push(`${count('Generation')} of the new tasks make a page and ${count('Modification')} change one, and the registration says 8 and 7`);
  const matrix = liveMatrix(root, '1.1').byFramework;
  const first = matrix[FRAMEWORKS[0]].filter((id) => !['Trap', 'Comprehension'].includes(manifestOf(id).type));
  if (first.length !== 10 || !FRAMEWORKS.every((fw) => first.every((id) => matrix[fw].includes(id)))) problems.push(`1.0's code tasks that are no trap come to ${first.length} at every framework, and the registration runs ten`);
  for (const id of [...EFFORT_TASKS, ...first, ...stages]) for (const v of WORDINGS) if (!existsSync(join(root, 'tasks', id, 'variants', `${v}.md`))) problems.push(`${id} publishes no ${v}`);
  if (problems.length) throw new Error(problems.join('; '));
  return { tasks: EFFORT_TASKS, first, series, manifestOf };
}

/**
 * The measurement's runs. `models` is the version's set. `stub` runs each distinct cell of
 * task, framework and wording once at the stub driver, at no cost. `only` names one part.
 */
export function effortRuns({ root, models, stub = false, only = null, records = null }) {
  if (only !== null && !PARTS.includes(only)) throw new Error(`no part ${only} — the parts are ${PARTS.join(', ')}`);
  const t = effortTasks(root, { records });
  const runModels = stub ? ['stub'] : models;
  const seedsOf = (part) => Array.from({ length: stub ? 1 : SEEDS[part] }, (_, i) => i + 1);
  const artifacts = (m) => (stub ? 'effort-1.1-stub-artifacts' : join('effort-1.1-artifacts', m));
  const driverOf = (m) => (m === 'stub' ? ['--driver', 'stub-green'] : ['--driver', 'anthropic', '--model', m]);
  const tasksOf = (part, tasks) => seedsOf(part).flatMap((seed) => tasks.flatMap((task) => WORDINGS.flatMap((variant) => runModels.flatMap((model) => FRAMEWORKS.map((framework) => oneRun({
    root, dir: dirOf(model), artifacts: artifacts(model), part, task, framework, model, condition: 'c2', variant, seed, driver: driverOf(model),
  }))))));
  const build = {
    new: () => tasksOf('new', t.tasks),
    first: () => tasksOf('first', t.first),
    arm: () => armRuns({
      root, t, dir: dirOf, artifacts, driverOf,
      cells: seedsOf('arm').flatMap((seed) => WORDINGS.flatMap((variant) => runModels.flatMap((model) => FRAMEWORKS.map((framework) => ({ framework, model, variant, seed }))))),
    }),
  };
  return (only ? [only] : PARTS).flatMap((p) => build[p]());
}

/**
 * The smoke: each task no live run has met, once, at v1 — the i-th at frameworks[i mod 5]
 * and models[i mod 2], so every framework meets both models. Twelve runs, in directories of
 * their own; no rule reads them, and no task is dropped after them.
 */
export function effortSmokeRuns({ root, models, records = null }) {
  effortTasks(root, { records });
  return UNMET_TASKS.map((task, i) => {
    const model = models[i % models.length];
    return oneRun({
      root, dir: `effort-1.1-smoke-${model}`, artifacts: join('effort-1.1-smoke-artifacts', model), part: 'smoke', task,
      framework: FRAMEWORKS[i % FRAMEWORKS.length], model, condition: 'c2', variant: 'v1', seed: 1, driver: ['--driver', 'anthropic', '--model', model],
    });
  });
}
