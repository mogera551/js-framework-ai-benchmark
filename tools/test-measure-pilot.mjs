#!/usr/bin/env node
// The self-test of tools/measure-pilot.mjs.
//
//   node tools/test-measure-pilot.mjs
//
// WHY THIS FILE EXISTS AT ALL. measure-pilot is the instrument §171, §172 and
// §173's numbers are read from, and until §174 it was the only tool in tools/
// with no control of any kind. What that absence cost is on the record: three
// separate sentences describing the data went stale inside it (the pilot it
// names, the seed allocation, the framework-less key), and a run the HARNESS
// ended sat in every denominator as though the subject had lost it. None of
// those are subtle. They survived because nothing ever asked the tool what it
// had computed — §153's shape, in the one place that publishes numbers.
//
// EVERY CHECK HERE MUST BE ABLE TO FAIL. A read-out over synthetic traces will
// happily agree with whatever the tool does, so the fixtures are built so that
// the excluded run WOULD move the numbers if it were counted: the rates below
// are asserted to be the scored ones AND asserted not to be the counted-in
// ones. A check that cannot fail is the green that means nothing was looked at.

import {
  writeFileSync, readFileSync, mkdtempSync, mkdirSync, rmSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const TOOL = join(HERE, 'measure-pilot.mjs');
const work = mkdtempSync(join(tmpdir(), 'aoi-measure-pilot-test-'));

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

// §3's grid, as the harness stamps it into a trace. measure-pilot reads the
// condition back OUT of these two fields rather than from a filename, so the
// fixtures have to carry them the way a real run does.
const CONDITION = {
  c0: { tau: 0, pull: 'none' },
  c1: { tau: 8000, pull: 'none' },
  c2: { tau: 0, pull: 'clean' },
};

// The minimum a trace needs for this tool to read a row out of it. Not a
// validating trace — validate-trace owns that, and the harness's own self-test
// exercises it. What is faithful here is the SHAPE the row builder reads.
function writeTrace(dir, name, o) {
  const ev = [];
  for (let i = 0; i < (o.steps ?? 0); i += 1) ev.push({ type: 'agent.step', tool: 'read' });
  for (let i = 0; i < (o.queries ?? 0); i += 1) ev.push({ type: 'retrieval.query', query: 'q' });
  for (let i = 0; i < (o.opens ?? 0); i += 1) ev.push({ type: 'doc.open', doc_id: 'd' });
  for (const h of o.hints ?? []) {
    const [kind, step] = h.split(':');
    ev.push({ type: 'hint.given', kind, ladder_step: Number(step) });
  }
  const subs = o.submissions ?? 0;
  for (let i = 0; i < subs; i += 1) {
    const last = i === subs - 1;
    const passed = last && o.status === 'green';
    ev.push({ type: 'exec.build', ok: last ? (o.buildOk ?? true) : true });
    ev.push({ type: 'exec.accept', green: passed, core: [{ id: 'a', passed }] });
  }
  // §2.2 / §2.1 at 0.7: a fixture names its stop_reason, its ceiling and the
  // knobs it executed under, and one that names none is a 0.6-shaped trace.
  ev.push({ type: 'run.end', status: o.status, ...(o.stop_reason ? { stop_reason: o.stop_reason } : {}), ...(o.ceiling ? { ceiling: o.ceiling } : {}), gates: { boot: true, core: o.status === 'green' } });
  writeFileSync(join(dir, name), JSON.stringify({
    run: {
      task: { id: o.task },
      framework: { name: o.framework },
      condition: CONDITION[o.condition],
      trial: o.trial ?? 1,
      ...(o.knobs ? { knobs: o.knobs } : {}),
    },
    events: ev,
  }));
}

function measure(dirPath, label) {
  const out = join(work, `${label}.out.json`);
  const r = spawnSync(process.execPath, [TOOL, '--dir', dirPath, '--out', out], { encoding: 'utf8' });
  return {
    status: r.status,
    stdout: r.stdout ?? '',
    stderr: r.stderr ?? '',
    json: r.status === 0 ? JSON.parse(readFileSync(out, 'utf8')) : null,
  };
}

function fixture(name) {
  const d = join(work, name);
  mkdirSync(d, { recursive: true });
  return d;
}

// The eight scored runs both arms share. react takes 1 of its 4, vue 3 of 4,
// which is a spread the aborted run below would visibly disturb.
function layScoredRuns(dir) {
  writeTrace(dir, 'a.react.1.json', { task: 't-a', framework: 'react', condition: 'c2', trial: 1, status: 'green', submissions: 1, steps: 3, queries: 4, opens: 2, hints: ['stall:1'] });
  writeTrace(dir, 'a.react.2.json', { task: 't-a', framework: 'react', condition: 'c2', trial: 2, status: 'not_green', submissions: 6, steps: 9, queries: 4, opens: 0 });
  writeTrace(dir, 'a.vue.1.json', { task: 't-a', framework: 'vue', condition: 'c2', trial: 1, status: 'green', submissions: 1, steps: 3, queries: 2, opens: 1 });
  writeTrace(dir, 'a.vue.2.json', { task: 't-a', framework: 'vue', condition: 'c2', trial: 2, status: 'green', submissions: 2, steps: 4, queries: 2, opens: 1 });
  writeTrace(dir, 'b.react.1.json', { task: 't-b', framework: 'react', condition: 'c0', trial: 1, status: 'not_green', submissions: 6, steps: 8 });
  writeTrace(dir, 'b.react.2.json', { task: 't-b', framework: 'react', condition: 'c0', trial: 2, status: 'not_green', submissions: 3, steps: 7 });
  writeTrace(dir, 'b.vue.1.json', { task: 't-b', framework: 'vue', condition: 'c0', trial: 1, status: 'green', submissions: 1, steps: 3 });
  writeTrace(dir, 'b.vue.2.json', { task: 't-b', framework: 'vue', condition: 'c0', trial: 2, status: 'not_green', submissions: 4, steps: 6 });
}

// ---- an aborted run is IN the denominator ---------------------------------------------
// This block asserted the opposite until §184, and it was wrong in the way the
// spec names: §5.2-A fixes A's denominator as "every scored run ... Excluding
// them would compute the rate over exactly the runs that never needed help,
// which is close to one by construction and measures nothing", and §2.2 gives
// `aborted` one meaning — the harness stopped the run on run_limit — which is
// the subject spending the resource ceiling, not an instrument fault.
//
// So the two directories differing by ONE aborted run must NOT read alike: the
// aborted run is a non-completion and it moves every rate it belongs to. The
// checks below name the moved values, so a tool that went back to excluding
// fails on each of them rather than on a single aggregate.
{
  const without = fixture('pilot-alpha');
  const with_ = fixture('pilot-beta');
  layScoredRuns(without);
  layScoredRuns(with_);
  writeTrace(with_, 'a.react.3.json', {
    task: 't-a', framework: 'react', condition: 'c2', trial: 3, status: 'aborted',
    submissions: 0, steps: 5, queries: 5, opens: 1, hints: ['idle:1'],
  });

  const a = measure(without, 'alpha');
  const b = measure(with_, 'beta');
  check(a.status === 0 && b.status === 0, 'both fixtures read',
    `exit codes ${a.status} / ${b.status}\n${a.stderr}${b.stderr}`);

  const scoredView = (j) => JSON.stringify({
    completed: j.completed_build_and_core,
    by_condition: j.green_rate_by_condition,
    frameworks: j.frameworks,
    across: j.across_frameworks,
    cells: j.cells,
    invocations: j.invocations,
    submissions: j.submissions,
    hints: j.hints_fired,
    ceiling: j.runs_ended_by_n_sub,
    pull: j.pull_channel,
  });
  check(scoredView(a.json) !== scoredView(b.json),
    'one aborted run MOVES the rates it belongs to — §5.2-A counts it',
    `the read-out did not move, so the run was excluded:\n  ${scoredView(a.json)}`);

  // The moved values, named one by one. An aggregate inequality would pass on
  // a tool that moved the wrong thing; these say which rate took the run.
  check(b.json.frameworks.react.rate === 0.2 && b.json.frameworks.react.runs === 5,
    'react is 1/5 — the aborted run is a non-completion in its denominator',
    `react is ${b.json.frameworks.react.completed}/${b.json.frameworks.react.runs} rate ${b.json.frameworks.react.rate}`);
  check(b.json.across_frameworks.completion_rate_mean === 0.475,
    'the cross-framework mean counts it too (0.475, not the excluded 0.5)',
    `mean is ${b.json.across_frameworks.completion_rate_mean}`);
  check(b.json.hints_fired['idle:1'] === 1 && b.json.hints_fired['stall:1'] === 1,
    'a hint fired inside an aborted run is in the calibration distribution',
    `hints_fired is ${JSON.stringify(b.json.hints_fired)}`);
  check(b.json.pull_channel.opens_total === 5,
    'the aborted run\'s doc.open is in the pull-channel total',
    `opens_total is ${b.json.pull_channel.opens_total}`);
  check(b.json.cells['t-a c2'].by_framework.react === '1/3',
    'the cell counts it as one of react\'s runs in that cell',
    `cell says ${b.json.cells['t-a c2'].by_framework.react}`);

  // ---- counted, and still visible as what it was --------------------------------------
  // Two things have to hold at once: §5.2-A puts the run in the denominator,
  // and §2.2 still calls it aborted. Counting it must not erase what it was,
  // and showing what it was must not take it out of the rate. What closes is
  // the GAP between traces read and runs scored.
  check(b.json.runs === 9 && b.json.runs_scored === 9,
    'every trace read is a run scored — the gap the exclusion opened is closed',
    `runs ${b.json.runs}, runs_scored ${b.json.runs_scored}`);
  check(b.json.statuses.aborted === 1,
    'and the run is still visible as aborted in statuses',
    `statuses ${JSON.stringify(b.json.statuses)}`);
  check(b.json.excluded_as_harness_failure.length === 0,
    'the exclusion set is empty: no artifact yet marks a harness fault (hole 12)',
    `excluded: ${JSON.stringify(b.json.excluded_as_harness_failure)}`);
  check(!/OUT OF EVERY RATE/.test(b.stdout),
    'and the console claims no exclusion it did not make',
    `stdout still announced an exclusion:\n${b.stdout}`);

  // ---- the three sentences that went stale, each one now a check ---------------------
  check(/pilot-beta/.test(b.json._what) && !/pilot-p1/.test(b.json._what),
    'the read-out names the directory it actually read',
    `_what says: ${b.json._what}`);
  // "2 / 3" and not "2": counting the aborted run gives react three runs in
  // t-a c2 where the other cells have two, and the allocation is read out of
  // the data rather than asserted — which is the whole point of the check, and
  // why its expected string moved when the counting rule did.
  check(/2 \/ 3 seed\(s\) per cell/.test(b.json.across_frameworks._not_d_min)
    && !/one seed/.test(b.json.across_frameworks._not_d_min),
    'the seed allocation in the JSON is read from the data, not asserted',
    `_not_d_min says: ${b.json.across_frameworks._not_d_min}`);
  check(/2 \/ 3 seed\(s\) per cell/.test(b.stdout),
    'the console and the JSON report the same allocation',
    `stdout disagreed:\n${b.stdout}`);
}

// ---- build AND core, and a key that keeps the frameworks apart -----------------------
// §0.3: a run whose build failed is not green however the trace labels it. Two
// frameworks failing the same task in the same condition must come out as two
// entries — the key carried no framework until §173, which would have collapsed
// exactly this pair into one indistinguishable string.
{
  const d = fixture('pilot-gamma');
  writeTrace(d, 'c.react.json', { task: 't-c', framework: 'react', condition: 'c2', trial: 1, status: 'green', submissions: 1, buildOk: false, steps: 2 });
  writeTrace(d, 'c.vue.json', { task: 't-c', framework: 'vue', condition: 'c2', trial: 1, status: 'green', submissions: 1, buildOk: false, steps: 2 });
  const g = measure(d, 'gamma');
  check(g.status === 0, 'the build-failure fixture reads', `exit ${g.status}\n${g.stderr}`);
  check(g.json.green_by_trace_label === 2 && g.json.completed_build_and_core === 0,
    'a green label over a failed build is not a completion',
    `label ${g.json.green_by_trace_label}, completed ${g.json.completed_build_and_core}`);
  check(new Set(g.json.green_with_failed_build).size === 2,
    'two frameworks failing the same task in the same condition are two entries',
    `green_with_failed_build: ${JSON.stringify(g.json.green_with_failed_build)}`);
}

// ---- the condition comes from the stamp, by §3's grid --------------------------------
{
  const d = fixture('pilot-delta');
  writeTrace(d, 'd.c0.json', { task: 't-d', framework: 'react', condition: 'c0', trial: 1, status: 'green', submissions: 1 });
  writeTrace(d, 'd.c1.json', { task: 't-d', framework: 'react', condition: 'c1', trial: 1, status: 'green', submissions: 1 });
  writeTrace(d, 'd.c2.json', { task: 't-d', framework: 'react', condition: 'c2', trial: 1, status: 'not_green', submissions: 2 });
  const e = measure(d, 'delta');
  check(e.status === 0, 'the condition fixture reads', `exit ${e.status}\n${e.stderr}`);
  check(JSON.stringify(e.json.green_rate_by_condition) === JSON.stringify({ c0: '1/1', c1: '1/1', c2: '0/1' }),
    'a push budget reads c1, no budget with the pull channel closed reads c0, open reads c2',
    `by condition: ${JSON.stringify(e.json.green_rate_by_condition)}`);
  check(e.json.frameworks === undefined && e.json.cells === undefined,
    'a single-framework pilot publishes no cross-framework block',
    'a one-framework read-out carried a frameworks or cells block');
}

// ---- §0.3 reads a Comprehension run's green at submission index 1 --------------------
//
// "Green ... read at the HIGHEST submission index for every task type except
// Comprehension, where it is read at index 1", and that type is capped at one
// submission on the same row. The harness ran one ceiling for every type until
// §179, so the pilot traces hold Comprehension runs that answered wrong, tried
// again and were recorded green — ten of them.
//
// THE CHECK IS A PAIR, BECAUSE ONE HALF CANNOT FAIL ALONE. The same event
// sequence is read under a Comprehension task and under a Generation one: the
// rule has to fire on the first and not on the second. A tool applying it to
// everything, or to nothing, fails exactly one of the two.
{
  const d = fixture('c03-comprehension');
  writeTrace(d, 'comp.json', { task: 't-clear-while-filtered', framework: 'react', condition: 'c2', trial: 1, status: 'green', submissions: 2, steps: 2 });
  const m = measure(d, 'comp');
  check(m.status === 0, 'the Comprehension fixture reads', `exit ${m.status}\n${m.stderr}`);
  check(m.json.rows[0].status === 'not_green' && m.json.rows[0].status_recorded === 'green',
    'a green reached on the second answer is not green at index 1, and what the harness wrote stays beside it',
    `status ${m.json.rows[0].status}, recorded ${m.json.rows[0].status_recorded}`);
  check(m.json.comprehension_read_at_index_1.readings_changed === 1
    && m.json.comprehension_read_at_index_1.submissions_beyond_the_cap === 1,
    'the read-out names the correction and counts the submissions past the cap',
    JSON.stringify(m.json.comprehension_read_at_index_1));
  check(m.json.completed_build_and_core === 0,
    'and the corrected reading is what the completion rate counts',
    `completed ${m.json.completed_build_and_core}`);
}
{
  // The identical sequence on a Generation task: green is read at the highest
  // index, so it stays green. Without this half, a tool that called every
  // second submission not-green would pass the half above.
  const d = fixture('c03-generation');
  writeTrace(d, 'gen.json', { task: 't-note-list', framework: 'react', condition: 'c2', trial: 1, status: 'green', submissions: 2, steps: 2 });
  const m = measure(d, 'gen');
  check(m.json.rows[0].status === 'green' && m.json.rows[0].read_at_index_1 === false,
    'the same sequence on a non-Comprehension task keeps the highest-index reading',
    `status ${m.json.rows[0].status}, changed ${m.json.rows[0].read_at_index_1}`);
  check(m.json.comprehension_read_at_index_1.comprehension_runs === 0,
    'and the type is read from the task catalogue rather than from a list in the tool',
    `${m.json.comprehension_read_at_index_1.comprehension_runs} run(s) were taken for Comprehension`);
}

// ---- §2.2's stop_reason and §2.1's knobs, read off 0.7 traces -----------------------
// The fault count is §7.5's submission and green rates row's, split by how the
// run ended; the ceiling breakdown is the agent steps row's; and the cap a run
// ended at is its own knobs' and not a digit in this file. A tool reading none
// of the fields fails every check here.
{
  const d = fixture('pilot-0.7');
  const KN = { n_sub: 10, N_stall: 3, N_idle: 30, run_limit: { wall_clock: 60, tokens: 2000000, tool_calls: 600 } };
  writeTrace(d, 'a.json', { task: 't-a', framework: 'react', condition: 'c2', trial: 1, status: 'green', submissions: 1, steps: 3, knobs: KN });
  writeTrace(d, 'b.json', { task: 't-a', framework: 'react', condition: 'c2', trial: 2, status: 'aborted', submissions: 0, steps: 9, knobs: KN, stop_reason: 'run_limit', ceiling: 'tool_calls' });
  writeTrace(d, 'c.json', { task: 't-a', framework: 'react', condition: 'c2', trial: 3, status: 'green', submissions: 2, steps: 4, knobs: KN, stop_reason: 'harness_fault' });
  writeTrace(d, 'e.json', { task: 't-a', framework: 'react', condition: 'c2', trial: 4, status: 'not_green', submissions: 6, steps: 8, knobs: KN });
  writeTrace(d, 'f.json', { task: 't-a', framework: 'react', condition: 'c2', trial: 5, status: 'aborted', submissions: 0, steps: 2, knobs: KN, stop_reason: 'run_limit', ceiling: 'wall_clock' });
  const m = measure(d, '0.7');
  check(m.status === 0, 'the 0.7 fixture reads', `exit ${m.status}\n${m.stderr}`);
  const s = m.json.stops;
  check(s.traces_that_could_carry_stop_reason === 5 && s.harness_fault.total === 1 && s.harness_fault.ended_green === 1 && s.harness_fault.ended_aborted === 0,
    'one fault, and it ended green — a run stopped after its verdict keeps its status and records why it stopped',
    JSON.stringify(s.harness_fault));
  check(s.run_limit.total === 2 && s.run_limit.by_ceiling.tool_calls === 1 && s.run_limit.by_ceiling.wall_clock === 1,
    'two runs stopped on run_limit, one by the call ceiling and one by the wall-clock', JSON.stringify(s.run_limit));
  check(s.ended_on_their_own_or_at_the_cap === 2, 'two ended on their own or at the cap', `${s.ended_on_their_own_or_at_the_cap}`);
  check(m.json.runs_ended_by_n_sub === 0,
    'a run with six submissions under n_sub = 10 did not end at the cap — the cap is read off the run\'s knobs, not assumed at 6',
    `runs_ended_by_n_sub ${m.json.runs_ended_by_n_sub}`);
  check(Object.keys(m.json.executed_under).length === 1 && m.json.executed_under[JSON.stringify(KN)] === 5,
    'every run executed under one set of values, read off the header', JSON.stringify(m.json.executed_under));
  check(m.json.runs_scored === 5 && m.json.statuses.aborted === 2,
    'every run stays scored, the faulted one included (§2.2 at 0.7 keeps it in every denominator)', `scored ${m.json.runs_scored}`);
  check(/stops \(§2\.2, 0\.7\): harness_fault 1 \(0 aborted, 1 green\)/.test(m.stdout), 'and the console says so', m.stdout.split('\n').find((l) => /stops/.test(l)) ?? '(no stops line)');
}

// ---- a read-out that cannot be taken refuses, rather than publishing zeros -----------
{
  const empty = fixture('pilot-empty');
  const r = measure(empty, 'empty');
  check(r.status === 2, 'a directory with no traces is refused, not read as a pilot of zero runs',
    `exit ${r.status} — an empty read-out was published`);
  const missing = measure(join(work, 'pilot-does-not-exist'), 'missing');
  check(missing.status === 2, 'a directory that does not exist is refused',
    `exit ${missing.status}`);
}

if (work) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }
console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
