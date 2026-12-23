// 1.1's pilot as the pre-registration allocates it (docs/AOI-spec-1.1-draft.md,
// "Pre-registration", audit §298), and the smoke run that prices it first (audit §328).
// tools/pilot.mjs runs both: --plan p1.1 and --plan p1.1-smoke; and between them the
// screen of the candidates' difficulty, --plan p1.1-screen (audit §330), and the runs of
// a rewritten candidate's prototype, --plan p1.1-proto --task <id> (audit §332, §333).
//
// WITHDRAWN: the second part of the pre-registration (audit §335) withdraws the pilot of
// 1,020 runs and the rule its candidates were to be admitted by. No run of --plan p1.1 or
// --plan p1.1-proto was ever made, and tools/pilot.mjs starts no paid session of either;
// the smoke and the screen were run (audit §329, §331) and no criterion reads them. What
// 1.1 runs is tools/lib/effort-1.1.mjs, which takes a run's form, the registered values,
// the arm's chaining and the session record from here.
//
// THE FOUR PARTS, 1,020 runs at both models of the version's set:
//   candidates  the three scored candidates under C2 — 5 frameworks × 2 models × the 2
//               public wordings × 5 seeds, 100 a task, 300 in all. A candidate is
//               admitted on the rate of its 100 runs green at their first submission.
//   c0          the Generation L3 candidate under C0, for P's population: 100.
//   matrix      each framework's matrix (tools/lib/matrix.mjs) under C2, one seed a
//               wording: 16 × 5 × 2 × 2 = 320, Comprehension included. The
//               pre-registration (audit §298) wrote "1.0's 16 tasks" a day before §304
//               drew svelte's and solid's trap tasks again; §304 and §320 made the
//               pilot's plan read each framework's own sixteen, which are 1.0's at
//               react, vue and angular. N_idle and run_limit are derived from these.
//   arm         the continuous-change arm: 60 series (5 × 2 × 2 × 3 seeds) of the
//               register series' five stages, chained (tools/lib/series.mjs): 300.
//
// THE VALUES EVERY RUN EXECUTES UNDER are §6.4's registered ones, 1.0's (which kept
// 0.9's figures). §2.3 reads a pilot that ran a value it re-derives at anything else
// under its stand-in branch, where the registered value stands un-derived; the arm's
// first plan (p1.1-arm, audit §327) passed none and would have run at the harness's
// stand-ins (n_sub 6, N_stall 2, 40 calls). idle_counts is 1.1's counting (audit
// §294), the harness's default, named so that the argv says it.
//
// THE ORDER. Part by part — the candidates first, since the scored measurement runs
// only if one is admitted; then c0, which only an admitted Generation L3 candidate
// needs; then the matrix, which sets §6.4's rows; then the unscored arm — and within a
// part seed-major, so a plan the cap or the credit stops leaves every task, framework
// and model short by the same seeds.
//
// THE SUBMITTED TREES are kept (--keep-submissions): the discrimination check reads
// every axis and view on the pilot, and B, F and T read the tree.
//
// THE INSTRUMENT A PAID SESSION RAN is recorded (openSession): 1.1 freezes at Step 5,
// after the pilot, so the pilot's traces stamp "unfrozen" and only the commit says
// what ran. A paid session starts only from clean trees, this repository's and the
// private one's, and a session whose instrument differs from the last one's is a
// departure, recorded with its reason; a commit that moved the ledger or the documents
// alone is not one (audit §329).
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { FRAMEWORKS, liveMatrix } from './matrix.mjs';
import { seriesRuns } from './series.mjs';

/** §6.4's registered values (1.0's), with 1.1's idle counting named. */
export const KNOBS_1_0 = ['--n-sub', '10', '--n-stall', '3', '--n-idle', '10', '--run-limit', '600',
  '--wall-clock-min', '60', '--token-limit', '920100', '--idle-counts', 'unchanging_steps'];

export const PARTS = ['candidates', 'c0', 'matrix', 'arm'];
/** The pre-registration's table. */
export const REGISTERED_RUNS = { candidates: 300, c0: 100, matrix: 320, arm: 300 };
const SEEDS = { candidates: 5, c0: 5, matrix: 1, arm: 3 };
const WORDINGS = ['v1', 'v2'];
const MATRIX_TASKS = 16;
const TIMEOUT_MS = 120 * 60000;

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

/**
 * The pilot's tasks: the candidates and the series' stages from their validity record
 * (corpus/candidates-1.1.json, tools/check-candidate.mjs), each framework's matrix from
 * the live selection. Refuses what does not stand as registered. `record` replaces the
 * record file (the self-test).
 */
export function pilotTasks(root, { record = null } = {}) {
  const rec = (record ?? readJson(join(root, 'corpus', 'candidates-1.1.json'))).tasks ?? {};
  const manifestOf = (id) => readJson(join(root, 'tasks', id, 'task.json'));
  const problems = [];
  for (const [id, r] of Object.entries(rec)) {
    if (r.holds !== true) problems.push(`${id}: its record does not say the validity conditions hold`);
    const unchecked = FRAMEWORKS.filter((fw) => !r.frameworks?.[fw]);
    if (unchecked.length) problems.push(`${id}: not checked at ${unchecked.join(', ')}`);
  }
  const ids = Object.keys(rec);
  const scored = ids.filter((id) => !manifestOf(id).series);
  const is = (id, type, level) => { const m = manifestOf(id); return m.type === type && m.level === level; };
  const gen = scored.filter((id) => is(id, 'Generation', 'L3'));
  const mod = scored.filter((id) => is(id, 'Modification', 'L4')).sort();
  if (scored.length !== 3 || gen.length !== 1 || mod.length !== 2) {
    problems.push(`the scored candidates are one Generation L3 task and two Modification L4 tasks, and the record holds ${scored.join(', ') || 'none'}`);
  }
  for (const id of scored) if (manifestOf(id).selected !== false) problems.push(`${id} says selected, and a candidate stays out until the pilot admits it`);
  const series = readJson(join(root, 'tools', 'series', 'register', 'series.json'));
  const stages = Array.from({ length: series.stages }, (_, i) => `${series.task_prefix}${i + 1}`);
  for (const id of stages) if (!rec[id]) problems.push(`${id}, stage of the ${series.id} series, has no validity record`);
  const matrix = liveMatrix(root, '1.1').byFramework;
  for (const fw of FRAMEWORKS) {
    if (matrix[fw].length !== MATRIX_TASKS) problems.push(`${fw}'s matrix holds ${matrix[fw].length} tasks, and the matrix part registers ${MATRIX_TASKS}`);
    const inside = [...scored, ...stages].filter((id) => matrix[fw].includes(id));
    if (inside.length) problems.push(`${fw}'s matrix already holds ${inside.join(', ')}`);
  }
  for (const id of new Set([...scored, ...stages, ...Object.values(matrix).flat()])) {
    for (const v of WORDINGS) if (!existsSync(join(root, 'tasks', id, 'variants', `${v}.md`))) problems.push(`${id} publishes no ${v}`);
  }
  if (problems.length) throw new Error(problems.join('; '));
  return { candidates: [...gen, ...mod], c0: gen[0], matrix, series, manifestOf };
}

/** One run of a plan, under traces/runs/<dir>, its submitted trees kept under <artifacts>. */
export function oneRun({ root, dir, artifacts, part, task, framework, model, condition, variant, seed, driver }) {
  const base = `${task}.${framework}.${condition}.${variant}.s${seed}`;
  return {
    part, task, framework, condition: `${condition}.${variant}`, trial: seed, model,
    out: join(root, 'traces', 'runs', dir, `${base}.json`),
    timeoutMs: TIMEOUT_MS,
    argv: [task, framework, ...driver, '--condition', condition, '--variant', variant, '--trial', '1', '--seed', String(seed),
      ...KNOBS_1_0, '--keep-submissions', '--work', join(root, 'traces', 'runs', artifacts, base)],
  };
}

/** The runs of the arm's series, stage by stage, over the cells given. */
export function armRuns({ root, t, cells, dir, artifacts, driverOf }) {
  const base = (c, k) => `${t.series.task_prefix}${k}.${c.framework}.c2.${c.variant}.s${c.seed}`;
  return seriesRuns({
    root,
    series: t.series,
    cells,
    harnessArgs: (c) => [...driverOf(c.model, `${t.series.task_prefix}1`), ...KNOBS_1_0],
    outOf: (c, k) => join(root, 'traces', 'runs', dir(c.model), `${base(c, k)}.json`),
    workOf: (c, k) => join(root, 'traces', 'runs', artifacts(c.model), base(c, k)),
  }).map((r) => ({ part: 'arm', ...r }));
}

/**
 * The pilot's runs. `models` is the version's set, slice_model first. `stub` runs each
 * distinct cell once — v1, seed 1 — at the stub drivers, at no cost. `only` names one part.
 */
export function pilotRuns({ root, models, stub = false, only = null }) {
  if (only !== null && !PARTS.includes(only)) throw new Error(`no part ${only} — the parts are ${PARTS.join(', ')}`);
  const t = pilotTasks(root);
  const runModels = stub ? ['stub'] : models;
  const wordings = stub ? ['v1'] : WORDINGS;
  const seedsOf = (part) => Array.from({ length: stub ? 1 : SEEDS[part] }, (_, i) => i + 1);
  const dir = (m) => (stub ? 'pilot-1.1-stub' : `pilot-1.1-${m}`);
  const artifacts = (m) => (stub ? 'pilot-1.1-stub-artifacts' : join('pilot-1.1-artifacts', m));
  const driverOf = (m, task) => (m === 'stub'
    ? ['--driver', t.manifestOf(task).type === 'Comprehension' ? 'stub-answer' : 'stub-green']
    : ['--driver', 'anthropic', '--model', m]);
  const run = (part, task, framework, model, condition, variant, seed) => oneRun({
    root, dir: dir(model), artifacts: artifacts(model), part, task, framework, model, condition, variant, seed, driver: driverOf(model, task),
  });
  const build = {
    candidates: () => seedsOf('candidates').flatMap((seed) => runModels.flatMap((model) => FRAMEWORKS.flatMap((fw) =>
      t.candidates.flatMap((task) => wordings.map((v) => run('candidates', task, fw, model, 'c2', v, seed)))))),
    c0: () => seedsOf('c0').flatMap((seed) => runModels.flatMap((model) => FRAMEWORKS.flatMap((fw) =>
      wordings.map((v) => run('c0', t.c0, fw, model, 'c0', v, seed))))),
    matrix: () => seedsOf('matrix').flatMap((seed) => wordings.flatMap((v) => runModels.flatMap((model) => FRAMEWORKS.flatMap((fw) =>
      t.matrix[fw].map((task) => run('matrix', task, fw, model, 'c2', v, seed)))))),
    arm: () => armRuns({
      root, t, dir, artifacts, driverOf,
      cells: seedsOf('arm').flatMap((seed) => runModels.flatMap((model) => FRAMEWORKS.flatMap((framework) => wordings.map((variant) => ({ framework, model, variant, seed }))))),
    }),
  };
  return (only ? [only] : PARTS).flatMap((p) => build[p]());
}

/**
 * The smoke run (audit §328): one run of each new part at each model, at v1 and seed 1,
 * the frameworks rotated so that each part meets two of them — the three candidates
 * under C2, the Generation L3 candidate under C0 and one series of the arm, item i at
 * frameworks[(i + 2·m) mod 5] for the m-th model — and, beside the candidate of its
 * type and level at the same framework and model, the task of 1.0's matrix that holds
 * that cell, which 1.0 priced without the tools and counting the pilot runs under.
 * 22 runs. Its traces are not the pilot's and no criterion reads them.
 */
export function smokeRuns({ root, models }) {
  const t = pilotTasks(root);
  const dir = (m) => `pilot-1.1-smoke-${m}`;
  const artifacts = (m) => join('pilot-1.1-smoke-artifacts', m);
  const driverOf = (m) => ['--driver', 'anthropic', '--model', m];
  const nonTrapEverywhere = t.matrix[FRAMEWORKS[0]].filter((id) => t.manifestOf(id).type !== 'Trap' && FRAMEWORKS.every((fw) => t.matrix[fw].includes(id)));
  const cellOf = (id) => `${t.manifestOf(id).type} ${t.manifestOf(id).level}`;
  const peered = new Set();
  const peerOf = (cand) => {
    const cell = cellOf(cand);
    if (peered.has(cell)) return null;
    peered.add(cell);
    return nonTrapEverywhere.find((id) => cellOf(id) === cell) ?? null;
  };
  const items = [...t.candidates.map((task) => ({ part: 'candidates', task, condition: 'c2' })), { part: 'c0', task: t.c0, condition: 'c0' }, { part: 'arm' }];
  const peers = items.map((it) => (it.part === 'candidates' ? peerOf(it.task) : null));
  const runs = [];
  models.forEach((model, mi) => {
    items.forEach((it, i) => {
      const framework = FRAMEWORKS[(i + 2 * mi) % FRAMEWORKS.length];
      if (it.part === 'arm') {
        runs.push(...armRuns({ root, t, dir, artifacts, driverOf, cells: [{ framework, model, variant: 'v1', seed: 1 }] }));
        return;
      }
      const one = (part, task, condition) => oneRun({ root, dir: dir(model), artifacts: artifacts(model), part, task, framework, model, condition, variant: 'v1', seed: 1, driver: driverOf(model) });
      runs.push(one(it.part, it.task, it.condition));
      if (peers[i]) runs.push(one('peer', peers[i], 'c2'));
    });
  });
  return runs;
}

/**
 * The difficulty screen (audit §330): each scored candidate under C2 at both models, every
 * framework and both public wordings, once — 20 runs a candidate, 60 in all. It was
 * added after the smoke's 22 runs all went green at their first submission and before
 * any run of the pilot; tools/measure-candidates.mjs --screen reads it by the rule fixed
 * before it ran. Its seed is none of the pilot's or the smoke's, its traces are not the
 * pilot's, and it admits nothing. `stub` runs the second wording once a framework at the
 * stub driver, the first being in the pilot's own sweep.
 */
export const SCREEN_SEED = 101;
export function screenRuns({ root, models, stub = false }) {
  const t = pilotTasks(root);
  const dir = (m) => (stub ? 'pilot-1.1-screen-stub' : `pilot-1.1-screen-${m}`);
  const artifacts = (m) => (stub ? 'pilot-1.1-screen-stub-artifacts' : join('pilot-1.1-screen-artifacts', m));
  return (stub ? ['v2'] : WORDINGS).flatMap((variant) => (stub ? ['stub'] : models).flatMap((model) => FRAMEWORKS.flatMap((framework) => t.candidates.map((task) => oneRun({
    root, dir: dir(model), artifacts: artifacts(model), part: 'screen', task, framework, model, condition: 'c2', variant, seed: SCREEN_SEED,
    driver: stub ? ['--driver', 'stub-green'] : ['--driver', 'anthropic', '--model', model],
  })))));
}

/**
 * A prototype's runs (audit §332, §333): a candidate being rewritten is authored at one
 * framework first, and ten runs read its difficulty before the other four editions are
 * made — v1 under C2 at both models, five seeds, at the framework its manifest's
 * `prototype` names. No part of the pilot, and no difference between frameworks can be
 * read from it. tools/measure-candidates.mjs --prototype reads it by a rule fixed before
 * the runs. `stub` is one run at the stub driver.
 */
export const PROTOTYPE_SEEDS = [1, 2, 3, 4, 5];
export function prototypeRuns({ root, models, task, stub = false }) {
  const file = join(root, 'tasks', String(task), 'task.json');
  if (!task || !existsSync(file)) throw new Error(`no task ${task ?? '(--task names it)'}`);
  const m = readJson(file);
  if (!FRAMEWORKS.includes(m.prototype?.framework)) throw new Error(`${task} is not a prototype: its manifest names no framework it is authored at`);
  if (m.selected !== false) throw new Error(`${task} is a prototype and says selected`);
  const dir = (model) => (stub ? `pilot-1.1-proto-${task}-stub` : `pilot-1.1-proto-${task}-${model}`);
  const artifacts = (model) => (stub ? `pilot-1.1-proto-${task}-stub-artifacts` : join(`pilot-1.1-proto-${task}-artifacts`, model));
  return (stub ? [1] : PROTOTYPE_SEEDS).flatMap((seed) => (stub ? ['stub'] : models).map((model) => oneRun({
    root, dir: dir(model), artifacts: artifacts(model), part: 'prototype', task, framework: m.prototype.framework, model, condition: 'c2', variant: 'v1', seed,
    driver: stub ? ['--driver', 'stub-green'] : ['--driver', 'anthropic', '--model', model],
  })));
}

// ---- the instrument a paid session runs ----------------------------------------------------

// What may differ from the commit and still leave the instrument the commit's: the
// ledger the valve writes, the documents (no run reads them; the registry stamp reads
// §6.4's text and records it), and two untracked entries of this checkout's own.
const ALLOWED = [/^nul$/, /^\.claude\//, /^tools\/run-ledger\.json$/, /^docs\//];
const isInstrument = (path) => !ALLOWED.some((re) => re.test(path));

/** The lines of `git status --porcelain` that leave the instrument other than its commit. */
export function dirtyInstrument(porcelain) {
  return porcelain.split(/\r?\n/).filter(Boolean).filter((line) => {
    const raw = line.slice(3);
    const path = (raw.includes(' -> ') ? raw.split(' -> ')[1] : raw).replace(/^"|"$/g, '');
    return isInstrument(path);
  });
}

/**
 * The commits of this repository and the private one, what keeps either from being its
 * commit, and what of the instrument moved between another session's commits and these.
 */
export function instrumentState({ root, withheldRoot }) {
  const git = (cwd, ...a) => {
    const r = spawnSync('git', ['-C', cwd, ...a], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`git ${a.join(' ')} in ${cwd}: ${(r.stderr ?? '').trim()}`);
    return r.stdout;
  };
  const dirty = dirtyInstrument(git(root, 'status', '--porcelain'));
  const withheldDirty = git(withheldRoot, 'status', '--porcelain').split(/\r?\n/).filter(Boolean).map((l) => `private repository: ${l}`);
  const between = (cwd, from) => git(cwd, 'diff', '--name-only', from, 'HEAD').split(/\r?\n/).filter(Boolean);
  return {
    commit: git(root, 'rev-parse', 'HEAD').trim(),
    withheld_commit: git(withheldRoot, 'rev-parse', 'HEAD').trim(),
    dirty: [...dirty, ...withheldDirty],
    movedSince: (last) => [...between(root, last.commit).filter(isInstrument), ...between(withheldRoot, last.withheld_commit).map((p) => `private repository: ${p}`)],
  };
}

/**
 * The runs of a plan whose traces say something outside the run stopped them — a
 * credential, a budget, the host — before a green verdict. 1.1's §2.2 keeps such a run
 * in its denominators; 1.0 set aside and ran again the eleven that had never reached the
 * model, on the user's decision (audit §261). Skipping one as done would settle that
 * without anyone deciding it, so a paid session does not start while the plan has one.
 */
export function stoppedOutside(runs) {
  return runs.filter((r) => {
    if (!existsSync(r.out)) return false;
    const end = readJson(r.out).events?.at(-1);
    return end?.stop_reason === 'external' && end.status !== 'green';
  });
}

/**
 * Records a paid session of a plan in `file`, or says why it may not start: a tree that
 * is not its commit, or an instrument other than the last session's without a departure's
 * reason (and a reason where nothing moved).
 */
export function openSession({ file, plan, argv, state, departure = null, now = new Date() }) {
  if (state.dirty.length) {
    return { ok: false, why: `a paid session starts from clean trees, and ${state.dirty.length} path(s) differ from the commits — ${state.dirty.slice(0, 8).join('; ')}${state.dirty.length > 8 ? '; …' : ''}` };
  }
  const rec = existsSync(file) ? readJson(file) : {
    _what: `The paid sessions of pilot plan ${plan}: the commits of this repository and of the private one each ran at (tools/lib/pilot-1.1.mjs, audit §328). A session whose instrument differs from the one before it is a departure, with its reason and the paths that moved.`,
    plan,
    sessions: [],
  };
  const last = rec.sessions.at(-1);
  const paths = last ? state.movedSince(last) : [];
  const moved = paths.length > 0;
  if (moved && !departure) {
    return { ok: false, why: `the last session of ${plan} ran at ${last.commit.slice(0, 12)} (private ${last.withheld_commit.slice(0, 12)}) and the trees are at ${state.commit.slice(0, 12)} (private ${state.withheld_commit.slice(0, 12)}), and ${paths.length} path(s) of the instrument moved between them — ${paths.slice(0, 8).join(', ')}${paths.length > 8 ? ', …' : ''}: a pilot run across two instruments is a departure — say why with --departure "<reason>"` };
  }
  if (!moved && departure) return { ok: false, why: '--departure names a move, and nothing of the instrument moved since the last session' };
  rec.sessions.push({ started_utc: now.toISOString(), commit: state.commit, withheld_commit: state.withheld_commit, argv, ...(moved ? { departure, moved: paths } : {}) });
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(rec, null, 2)}\n`);
  return { ok: true, sessions: rec.sessions.length };
}
