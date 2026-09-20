#!/usr/bin/env node
// The self-test of tools/measure-aux-views.mjs.
//
//   node tools/test-measure-aux-views.mjs
//
// §7.5's rows are read BESIDE the composite, so an error here does not move a
// score — it misinforms a reader about why a score is what it is, which is the
// one thing an auxiliary view exists to prevent. Every check below is written
// so that a plausible wrong reading fails it:
//
//   §0.3 is read at the HIGHEST submission index, except Comprehension at
//   index 1 — a tool counting "any green" and a tool counting "the last
//   green" give different answers on the same run, and both fixtures are here.
//
//   An empty core[] is NO VERDICT (§2.2, audit §196) — a tool reading
//   exec.accept.green alone calls the run green.
//
//   The censored-mass denominator is the UNAIDED capped runs and not every
//   capped run — a tool pooling them reports a share over the wrong base.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const TOOL = join(HERE, 'measure-aux-views.mjs');
// The tool reads the task catalogue for each task's type and level, so the
// fixtures name REAL tasks; a fixture inventing an id would exercise the
// null-cell path and not the grain these checks are about.
const NAME = `test-aux-${process.pid}`;
const DIR = join(ROOT, 'traces', 'runs', NAME);
const OUT = join(tmpdir(), `${NAME}.json`);

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy}`); }
};

const CONDITION = { c0: { tau: 0, pull: 'none' }, c1: { tau: 8000, pull: 'none' }, c2: { tau: 0, pull: 'clean' } };
const KNOBS = { n_sub: 10, N_stall: 3, N_idle: 30, run_limit: { wall_clock: 60, tokens: 2000000, tool_calls: 600 } };
const assertionsOf = (task) => JSON.parse(readFileSync(join(ROOT, 'tasks', task, 'task.json'), 'utf8')).core_assertions;

// A trace built from an explicit script, because these rows read the ORDER of
// the events: a green at index 1 followed by a red one is a different run from
// the same two the other way round, and §0.3 separates them by name.
//   'step'      one agent-emitted event
//   'hint'      one hint.given
//   'green'     a submission whose whole core passed
//   'red'       a submission with one failing assertion
//   'ungraded'  a submission whose core report could not be read (core: [])
//   'ungraded-green'  the same, but the trace CLAIMS green — the state the
//               core-length guard exists for, which this harness cannot emit
//               (its coreGreen requires a non-empty core) and which a reader
//               must not take on trust from another harness
function writeTrace(name, o) {
  const task = o.task ?? 't-tally-board';
  const ids = assertionsOf(task);
  const ev = [];
  let subs = 0;
  for (const item of o.script) {
    if (item === 'step') { ev.push({ type: 'agent.step', tool: 'read', args_digest: 'd' }); continue; }
    if (item === 'hint') { ev.push({ type: 'hint.given', ladder_step: 1, kind: 'stall' }); continue; }
    subs += 1;
    const ungraded = item === 'ungraded' || item === 'ungraded-green';
    const core = ungraded ? [] : ids.map((id, i) => ({ test_id: id, passed: item === 'green' || i > 0 }));
    ev.push({ type: 'artifact.snapshot', submission_index: subs, tree_hash: `h${subs}`, files: ['src/App.tsx'] });
    ev.push({ type: 'exec.build', ok: !ungraded });
    ev.push({ type: 'exec.accept', submission_index: subs, core, new_regressions: [], green: item === 'green' || item === 'ungraded-green' });
  }
  ev.push({
    type: 'run.end',
    status: o.status ?? 'not_green',
    ...(o.stop_reason ? { stop_reason: o.stop_reason } : {}),
    ...(o.ceiling ? { ceiling: o.ceiling } : {}),
    gates: o.gates ?? { boot: true, core: true },
  });
  writeFileSync(join(DIR, `${name}.json`), JSON.stringify({
    schema: 'aoi-trace/0.7',
    run: {
      task: { id: task },
      framework: { name: o.framework ?? 'react' },
      condition: CONDITION[o.condition ?? 'c2'],
      trial: o.trial ?? 1,
      knobs: o.knobs === null ? undefined : (o.knobs ?? KNOBS),
    },
    events: ev,
  }));
}

function measure() {
  const r = spawnSync(process.execPath, [TOOL, '--dir', DIR, '--out', OUT], { encoding: 'utf8' });
  return {
    status: r.status,
    stdout: r.stdout ?? '',
    stderr: r.stderr ?? '',
    json: r.status === 0 && existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : null,
  };
}
const reset = () => { if (existsSync(DIR)) rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true }); };
const rates = (m) => m.json.rows.submission_and_green_rates;
const steps = (m) => m.json.rows.agent_steps_and_unhinted_phase.per_framework.react;

// ---- §0.3 is read at the highest submission index ------------------------------------
{
  reset();
  writeTrace('intermediate', { script: ['step', 'green', 'step', 'red'] });
  writeTrace('ends-green', { script: ['step', 'red', 'step', 'green'], status: 'green' });
  const m = measure();
  check(m.status === 0, 'the fixture reads', `exit ${m.status}${String.fromCharCode(10)}${m.stderr}`);
  const t = rates(m).totals_over_this_pilot;
  check(t.ended_green.k === 1,
    '§0.3 reads green at the highest index: of two runs each holding one green submission, one ended green',
    `ended_green counted ${t.ended_green.k} of 2 — 2 would mean any green was taken for the run's`);
  check(t.green_at_an_intermediate_index_but_not_the_highest.k === 1,
    'and the run green at an intermediate index only is published as the state §0.3 distinguishes',
    `counted ${t.green_at_an_intermediate_index_but_not_the_highest.k}`);
}

// ---- Comprehension is read at index 1 ------------------------------------------------
{
  reset();
  writeTrace('comp', { task: 't-clear-while-filtered', script: ['step', 'green', 'red'] });
  const m = measure();
  check(rates(m).totals_over_this_pilot.ended_green.k === 1,
    "a Comprehension run green at index 1 ended green, whatever a later submission did (§0.3's index-1 reading)",
    `ended_green ${rates(m).totals_over_this_pilot.ended_green.k} — 0 would mean the highest index was read`);
  check(rates(m).totals_over_this_pilot.green_at_an_intermediate_index_but_not_the_highest.k === 0,
    'and it is not also counted as green at an intermediate index only',
    `counted ${rates(m).totals_over_this_pilot.green_at_an_intermediate_index_but_not_the_highest.k}`);
  check(Object.keys(rates(m).at_the_stated_grain)[0] === 'react | Comprehension L2 | c2',
    "the cell comes from the task catalogue's type and level, not from a list in the tool",
    `grain key read ${Object.keys(rates(m).at_the_stated_grain)[0]}`);
}

// ---- an empty core[] is no verdict ---------------------------------------------------
{
  reset();
  writeTrace('ungraded', { script: ['step', 'ungraded'] });
  writeTrace('claims-green', { script: ['step', 'ungraded-green'], status: 'green' });
  const m = measure();
  const t = rates(m).totals_over_this_pilot;
  check(t.ended_green.k === 0,
    'a submission whose core report could not be read is not green, whatever exec.accept.green says (§2.2, audit §196)',
    `ended_green ${t.ended_green.k} — 1 would mean the green field was read without its core`);
  check(t.submissions_that_could_not_be_graded === 2,
    'and the ungradeable submission is counted and published rather than silently dropped',
    `counted ${t.submissions_that_could_not_be_graded}`);
}

// ---- the censored mass is read on the UNAIDED capped runs -----------------------------
{
  reset();
  const cap = Array(10).fill('red');
  writeTrace('capped-unaided', { script: ['step', ...cap] });
  writeTrace('capped-aided', { script: ['step', 'red', 'hint', ...cap.slice(1)] });
  writeTrace('short', { script: ['step', 'green'], status: 'green' });
  const m = measure();
  const cell = Object.values(rates(m).at_the_stated_grain)[0];
  const c = cell.unaided_runs_the_submission_cap_ended_without_a_green_verdict;
  check(c.n === 1 && c.k === 1,
    "the censored mass counts the UNAIDED runs the cap ended without green: one of the two capped runs was aided and is outside the denominator",
    `denominator ${c.n}, numerator ${c.k} — n of 2 would mean the aided run was pooled in`);
  check(typeof c._denominator === 'string' && /unaided/.test(c._denominator),
    'and the denominator is named beside the share, as §7.5 requires of it',
    JSON.stringify(c._denominator));
}

// ---- the green boundary, and the stretch past it --------------------------------------
{
  reset();
  writeTrace('crossed-green', { script: ['step', 'green', 'step', 'step', 'green'], status: 'green' });
  writeTrace('crossed-red', { script: ['step', 'green', 'step', 'red'] });
  writeTrace('never', { script: ['step', 'red'] });
  const m = measure();
  const a = steps(m);
  check(a.crossed_the_green_boundary_and_ended_not_green.k === 1,
    'the row counts the runs that crossed §2.3\'s green boundary and ended not_green, and not every run that crossed',
    `counted ${a.crossed_the_green_boundary_and_ended_not_green.k} of the 2 that crossed`);
  check(a.crossed_the_green_boundary_and_ended_not_green.post_boundary_agent_steps.n === 1,
    'and their post-boundary steps are distributed over those runs alone',
    JSON.stringify(a.crossed_the_green_boundary_and_ended_not_green.post_boundary_agent_steps));
  check(a.post_green_stretch_of_every_run_that_crossed.n === 2,
    'while the stretch past the boundary is published over every run that crossed it — the uninterruptible stretch the ladder prices at nothing',
    JSON.stringify(a.post_green_stretch_of_every_run_that_crossed));
}

// ---- the unhinted phase is the steps before the first hint ----------------------------
{
  reset();
  writeTrace('hinted', { script: ['step', 'step', 'step', 'hint', 'step', 'step', 'red'] });
  writeTrace('unhinted', { script: ['step', 'step', 'green'], status: 'green' });
  const m = measure();
  const a = steps(m);
  check(a.achieved_unhinted_phase_steps.max === 3 && a.achieved_unhinted_phase_steps.min === 2,
    'the achieved unhinted phase counts the agent steps before the first hint, and the whole run where none fired',
    JSON.stringify(a.achieved_unhinted_phase_steps));
  check(a.runs_that_never_reached_the_ladder.k === 1,
    'and the runs the ladder never reached are counted beside it',
    `counted ${a.runs_that_never_reached_the_ladder.k} of 2`);
}

// ---- the gate population's SIZE is published with the shares --------------------------
{
  reset();
  writeTrace('g1', { task: 't-tally-board', script: ['step', 'red'], gates: { boot: false, core: false } });
  writeTrace('g2', { task: 't-tally-board', script: ['step', 'red'], gates: { boot: true, core: false } });
  writeTrace('g3', { task: 't-basket', script: ['step', 'green'], status: 'green', gates: { boot: true, core: true } });
  const m = measure();
  const g = m.json.rows.gate_evidence.per_framework.react;
  check(g.cells_in_each_gate_population === 2,
    "the number of cells in each gate's population is published, because the cell-weighted share is a fraction of it",
    `read ${g.cells_in_each_gate_population}`);
  check(g.per_cell['Generation L1'].boot_failing.k === 1 && g.per_cell['Generation L1'].core_failing.k === 2,
    'and the failing shares are per cell and per gate, not one share for both',
    JSON.stringify(g.per_cell['Generation L1']));
  check(g.per_cell['Generation L2'].core_failing.k === 0,
    'a cell whose runs passed carries a zero of its own rather than the pooled figure',
    JSON.stringify(g.per_cell['Generation L2']));
}

// ---- run_limit aborts are read off the trace, by ceiling ------------------------------
{
  reset();
  writeTrace('cut', { script: ['step', 'red'], status: 'aborted', stop_reason: 'run_limit', ceiling: 'wall_clock' });
  writeTrace('fault', { script: ['step', 'red'], status: 'aborted', stop_reason: 'harness_fault' });
  writeTrace('ok', { script: ['step', 'green'], status: 'green' });
  const m = measure();
  const rl = m.json.rows.agent_steps_and_unhinted_phase.run_limit_aborts;
  check(rl.total === 1 && rl.by_ceiling.wall_clock === 1,
    'the abort breakdown counts the run_limit stops by the ceiling that bound, and leaves a harness fault out of it',
    JSON.stringify(rl));
  check(rates(m).totals_over_this_pilot.runs_a_harness_fault_stopped === 1,
    'the faulted run is counted in the submission and green rates row, which is where §13-11 reads it',
    `counted ${rates(m).totals_over_this_pilot.runs_a_harness_fault_stopped}`);
}

// ---- what a single-framework pilot cannot fill is NAMED --------------------------------
{
  reset();
  writeTrace('one', { script: ['step', 'green'], status: 'green' });
  const m = measure();
  const notFilled = rates(m).not_filled_by_this_pilot.join(' ');
  check(/one framework/.test(notFilled) && /one condition/.test(notFilled),
    'a pilot at one framework and one condition says so in the row rather than presenting its column as the table',
    notFilled);
  check(m.json.rows_this_pilot_cannot_fill_at_all.length >= 3,
    'and the rows no pilot of this shape reaches at all are listed rather than omitted',
    JSON.stringify(m.json.rows_this_pilot_cannot_fill_at_all));
}

// ---- a read-out over nothing refuses ---------------------------------------------------
{
  reset();
  const m = measure();
  check(m.status === 2, 'a directory with no traces is refused, not read as a pilot of zero runs', `exit ${m.status}`);
  const r = spawnSync(process.execPath, [TOOL, '--dir', join(ROOT, 'traces', 'runs', 'does-not-exist'), '--out', OUT], { encoding: 'utf8' });
  check(r.status === 2, 'a directory that does not exist is refused', `exit ${r.status}`);
}

if (existsSync(DIR)) { try { rmSync(DIR, { recursive: true, force: true }); } catch { /* leave it */ } }
if (existsSync(OUT)) { try { rmSync(OUT, { force: true }); } catch { /* leave it */ } }
console.log(`${String.fromCharCode(10)}${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
