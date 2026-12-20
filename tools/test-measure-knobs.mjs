#!/usr/bin/env node
// The self-test of tools/measure-knobs.mjs.
//
//   node tools/test-measure-knobs.mjs
//
// measure-knobs resolves §2.3's three calibration criteria, and every one of
// them is a statistic over a POPULATION the spec restricts three ways at once:
// by condition and task type (the cells the ladder is live in), by whether the
// run reached the event unaided, and — for N_stall — by a cut at the run's
// first green. A tool that quietly dropped any one restriction would still
// print a plausible number. So each fixture below is built so that removing
// the restriction it tests CHANGES the answer, and the check asserts the
// restricted value and denies the unrestricted one.

import {
  writeFileSync, readFileSync, mkdirSync, rmSync, existsSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const TOOL = join(HERE, 'measure-knobs.mjs');
// measure-knobs reads directories under traces/runs by name, so the fixtures
// live there and are removed at the end. traces/runs is gitignored.
const NAME = `test-knobs-${process.pid}`;
const DIR = join(ROOT, 'traces', 'runs', NAME);

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

const CONDITION = {
  c0: { tau: 0, pull: 'none' },
  c1: { tau: 8000, pull: 'none' },
  c2: { tau: 0, pull: 'clean' },
};

// A trace built from an explicit script, because what these criteria read is
// the ORDER of the events and not their counts: a hint before a submission and
// a hint after it put the same run in different populations.
//   'step'        one agent-emitter event
//   'hint'        one hint.given
//   number        one submission whose green distance is that number
function writeTrace(name, o) {
  const ev = [];
  let subs = 0;
  for (const item of o.script) {
    if (item === 'step') ev.push({ type: 'agent.step', tool: 'read', args_digest: 'd' });
    else if (item === 'hint') ev.push({ type: 'hint.given', ladder_step: 1, kind: o.hintKind ?? 'idle' });
    else {
      // §2.2 emits the snapshot, the build and the acceptance for one
      // submission, and the criteria read different members of that triple:
      // N_idle asks whether a SUBMISSION has occurred (the snapshot), N_stall
      // and n_sub read the green distance (the acceptance). A fixture that
      // emitted only the acceptance put every run outside the N_idle
      // population, which is how this builder failed the first time it ran.
      subs += 1;
      // 'unreadable' is a submission whose core report could not be read: the
      // harness emitted an empty core[] (p5, t-saved-notes s1), which §2.2's
      // constancy rule forbids and which a reader must not take for green.
      const core = item === 'unreadable' ? [] : Array.from({ length: 3 }, (_, i) => ({ test_id: `a${i}`, passed: i >= item }));
      ev.push({ type: 'artifact.snapshot', submission_index: subs, tree_hash: `h${subs}`, files: ['src/App.tsx'] });
      ev.push({ type: 'exec.build', ok: item !== 'unreadable' });
      ev.push({ type: 'exec.accept', submission_index: subs, core, new_regressions: [], green: item === 0 });
    }
  }
  ev.push({ type: 'run.end', status: 'not_green', gates: { boot: true, core: false } });
  // A 0.7 trace carries the values it executed under (§2.1); `o.knobs` is
  // merged over the registered values, so a fixture names only its stand-in.
  const knobs = o.knobs === undefined ? null
    : { n_sub: 10, N_stall: 3, N_idle: 30, ...o.knobs, run_limit: { wall_clock: 60, tokens: 2000000, tool_calls: 600, ...(o.knobs.run_limit ?? {}) } };
  writeFileSync(join(DIR, `${name}.json`), JSON.stringify({
    ...(knobs ? { schema: 'aoi-trace/0.7' } : {}),
    run: {
      task: { id: o.task ?? 't-note-list' },
      framework: { name: o.framework ?? 'react' },
      condition: CONDITION[o.condition ?? 'c2'],
      trial: 1,
      ...(knobs ? { knobs } : {}),
    },
    events: ev,
  }));
}

// The fixtures below are written at 0.8's registered values (N_idle 30, a
// 2,000,000-token ceiling), so they are read for 0.8 unless a case says
// otherwise; 0.9's values are held by the cases after §237's heading.
function measure(extra = ['--version', '0.8']) {
  const out = join(DIR, 'out.json');
  const r = spawnSync(process.execPath, [TOOL, '--dirs', NAME, '--out', out, ...extra], { encoding: 'utf8' });
  return {
    status: r.status,
    stdout: r.stdout ?? '',
    stderr: r.stderr ?? '',
    json: r.status === 0 && existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null,
  };
}
const reset = () => { if (existsSync(DIR)) rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true }); };

// ---- the populations are restricted, and each restriction changes the answer ---------
{
  reset();
  // Four runs that submit after 3 steps — the N_idle population.
  for (let i = 0; i < 4; i += 1) writeTrace(`live${i}`, { script: ['step', 'step', 'step', 2] });
  // Three runs that would dominate the statistic if the restrictions were not
  // applied: a C0 run, a C1 run and a Comprehension run, each taking 40 steps
  // to a first submission, plus one C2 run that was hinted BEFORE submitting.
  writeTrace('c0', { condition: 'c0', script: [...Array(40).fill('step'), 2] });
  writeTrace('c1', { condition: 'c1', script: [...Array(40).fill('step'), 2] });
  writeTrace('comp', { task: 't-clear-while-filtered', script: [...Array(40).fill('step'), 2] });
  writeTrace('aided', { script: [...Array(40).fill('step'), 'hint', 2] });
  const m = measure();
  check(m.status === 0, 'the fixture reads', `exit ${m.status}\n${m.stderr}`);
  check(m.json.N_idle.k === 4,
    'C0, C1, Comprehension and hinted-first runs are all outside the N_idle population',
    `k is ${m.json.N_idle.k}, expected 4 — a restriction is not being applied`);
  // Read through a guard: a control that throws instead of reporting turns a
  // clean FAIL into a crash, and the run stops before the checks after it.
  check(m.json.N_idle.statistic?.max === 3,
    'the statistic is the live unaided runs\' and not the 40-step runs\'',
    `max is ${m.json.N_idle.statistic?.max}, expected 3`);
}

// ---- N_stall is cut at the first green, and counts from the second submission --------
{
  reset();
  // Green at the first submission, then three worse submissions. The pre-green
  // stretch is EMPTY, so the longest non-shrinking streak is 0. Without §2.3's
  // domain cut the three post-green submissions give a streak of 2.
  writeTrace('greenfirst', { script: ['step', 0, 5, 5, 5] });
  const m = measure();
  check(m.json.N_stall.k === 1, 'the unaided-green run is in the N_stall population', `k is ${m.json.N_stall.k}`);
  check(m.json.N_stall.statistic.max === 0,
    'the streak is read over the pre-green stretch only',
    `streak is ${m.json.N_stall.statistic.max}, expected 0 — the post-green submissions were counted`);
}
{
  reset();
  // Distances 3, 3, 3 then green: the first submission has no predecessor and
  // cannot be a member, so the streak is 2 and not 3.
  writeTrace('streak', { script: ['step', 3, 3, 3, 0] });
  const m = measure();
  check(m.json.N_stall.statistic.max === 2,
    'the first submission is not a member of the non-shrinking count',
    `streak is ${m.json.N_stall.statistic.max}, expected 2`);
}

// ---- the branches §2.3 registers ----------------------------------------------------
{
  reset();
  // Every unaided green arrives at the first submission, which is the pilot
  // shape §6.4's n_sub row predicts: the criterion returns 1 and that is under
  // the registered bound of 4.
  for (let i = 0; i < 12; i += 1) writeTrace(`g${i}`, { script: ['step', 0] });
  const m = measure();
  check(m.json.n_sub.returns === 1 && m.json.n_sub.branch === 'below_bound',
    'a criterion returning under a row\'s bound lands in §2.3\'s below-bound branch',
    `n_sub returned ${m.json.n_sub.returns} in branch ${m.json.n_sub.branch}`);
  check(/registered value 10 stands/.test(m.json.n_sub.disposition),
    'the below-bound branch stands the registered value and records it',
    m.json.n_sub.disposition);
}
{
  reset();
  // No run reaches a first submission unaided at all: k = 0.
  writeTrace('nosub', { script: ['step', 'hint', 'step', 2] });
  const m = measure();
  check(m.json.N_idle.k === 0 && m.json.N_idle.branch === 'empty_population',
    'a population with no qualifying run is §2.3\'s empty-population branch',
    `k ${m.json.N_idle.k}, branch ${m.json.N_idle.branch}`);
  check(m.json.N_idle.returns === null, 'an unevaluable criterion returns nothing', `returned ${m.json.N_idle.returns}`);
}
{
  reset();
  // k under the reciprocal of the share: ⌊0.10 · k⌋ is 0, so the share test
  // degenerates into "no run would have been interrupted at all".
  for (let i = 0; i < 5; i += 1) writeTrace(`few${i}`, { script: ['step', 'step', 2] });
  const m = measure();
  check(m.json.N_idle.k === 5 && m.json.N_idle.point_test === true,
    'a population under 1/share is reported as a point test, not as a share test',
    `k ${m.json.N_idle.k}, point_test ${m.json.N_idle.point_test}`);
}

// ---- the censoring detector ---------------------------------------------------------
{
  reset();
  // Every pre-submission idle firing lands on the same step count: that count
  // is the wall the harness ran under, read out of the data rather than named.
  for (let i = 0; i < 3; i += 1) writeTrace(`wall${i}`, { script: [...Array(7).fill('step'), 'hint', 2] });
  writeTrace('ok0', { script: ['step', 2] });
  const m = measure();
  check(m.json.censoring.detected_wall === 7,
    'a stand-in the trace does not record is detected from where the firings land',
    `detected wall ${m.json.censoring.detected_wall}, expected 7`);
  check(/BY CONSTRUCTION/.test(m.json.censoring.verdict),
    'the verdict says the returned value is the stand-in\'s and not the subjects\'',
    m.json.censoring.verdict);
}
{
  reset();
  // Firings that disagree: there is no single wall, and the tool must not
  // invent one.
  writeTrace('a', { script: [...Array(5).fill('step'), 'hint', 2] });
  writeTrace('b', { script: [...Array(9).fill('step'), 'hint', 2] });
  writeTrace('c', { script: ['step', 2] });
  const m = measure();
  check(m.json.censoring.detected_wall === null,
    'disagreeing firings detect no wall',
    `detected wall ${m.json.censoring.detected_wall}, expected null`);
}

// ---- post-green firings are counted, because they are what §2.3 does not have --------
{
  reset();
  writeTrace('post', { script: ['step', 0, 'hint', 5] });
  writeTrace('pre', { script: ['step', 3, 'hint', 0] });
  const m = measure();
  check(m.json.post_green_firings.hints_after_first_green === 1
    && m.json.post_green_firings.hints_before_first_green === 1,
    'hints are split at the first green, which is where §2.3 closes the domain',
    JSON.stringify(m.json.post_green_firings));
}

// ---- §2.3's stand-in branch, read off run.knobs (0.7) --------------------------------
// A 0.7 trace says what it executed under, so the stand-in is READ rather than
// detected. The three controls are the three things the branch says: at the
// registered values nothing is touched; a run_limit stand-in touches every row;
// an N_stall stand-in touches the two rows reading unaided greens and not the
// one reading first submissions. Each fails on a tool that ignores knobs.
{
  reset();
  for (let i = 0; i < 12; i += 1) writeTrace(`reg${i}`, { knobs: {}, script: ['step', 'step', 'step', 0] });
  const m = measure();
  check(m.status === 0 && m.json.executed_under.traces_carrying_knobs === 12 && m.json.executed_under.rows_the_stand_in_branch_reaches.length === 0,
    'twelve runs at the registered values: every trace carries knobs and no row is touched',
    `exit ${m.status}; executed_under ${JSON.stringify(m.json?.executed_under)}`);
  check(m.json.N_idle.branch !== 'stand_in' && m.json.N_stall.branch !== 'stand_in' && m.json.n_sub.branch !== 'stand_in',
    'and no criterion lands in the stand-in branch', `${m.json.N_idle.branch} / ${m.json.N_stall.branch} / ${m.json.n_sub.branch}`);
}
{
  reset();
  for (let i = 0; i < 12; i += 1) writeTrace(`reg${i}`, { knobs: {}, script: ['step', 'step', 'step', 0] });
  writeTrace('cut', { knobs: { run_limit: { tool_calls: 40 } }, script: ['step', 'step', 0] });
  const m = measure();
  check(JSON.stringify(m.json.executed_under.rows_the_stand_in_branch_reaches) === JSON.stringify(['N_idle', 'N_stall', 'n_sub']),
    'one run at a run_limit stand-in touches every row',
    JSON.stringify(m.json?.executed_under));
  check(m.json.N_idle.branch === 'stand_in' && m.json.N_idle.stands === 30 && /tool_calls = 40 \(registered 600\)/.test(m.json.N_idle.disposition),
    'N_idle lands in the stand-in branch, the registered 30 stands, and the stand-in is named',
    `${m.json.N_idle.branch}: ${m.json.N_idle.disposition}`);
  check(typeof m.json.N_idle.returns === 'number', 'what the criterion would have returned is still shown', `returns ${m.json.N_idle.returns}`);
}
{
  reset();
  for (let i = 0; i < 12; i += 1) writeTrace(`reg${i}`, { knobs: {}, script: ['step', 'step', 'step', 0] });
  writeTrace('stall', { knobs: { N_stall: 2 }, script: ['step', 3, 3, 0] });
  const m = measure();
  check(JSON.stringify(m.json.executed_under.rows_the_stand_in_branch_reaches) === JSON.stringify(['N_stall', 'n_sub']),
    'an N_stall stand-in touches N_stall and n_sub and not N_idle', JSON.stringify(m.json?.executed_under));
  check(m.json.N_idle.branch !== 'stand_in' && m.json.N_stall.branch === 'stand_in' && m.json.n_sub.branch === 'stand_in',
    'and the branches follow', `${m.json.N_idle.branch} / ${m.json.N_stall.branch} / ${m.json.n_sub.branch}`);
}

// ---- the version a pilot is read for (0.9's Stage 1, audit §237)
//
// 0.9 registers N_idle 10 and a token ceiling of 920,100. A pilot run at 0.8's
// values, read for 0.9, ran at stand-ins on both — the state that makes 0.9 take
// its own Stage 4 pilot — and one run at 0.9's values touches nothing.
{
  reset();
  for (let i = 0; i < 12; i += 1) writeTrace(`reg${i}`, { knobs: {}, script: ['step', 'step', 'step', 0] });
  const m = measure(['--version', '0.9']);
  check(m.status === 0 && m.json.registered?.version === '0.9' && m.json.registered?.N_idle?.value === 10
    && m.json.registered?.run_limit?.value?.tokens === 920100,
    'read for 0.9, the registered values are N_idle 10 and a 920,100-token ceiling',
    `exit ${m.status}; registered ${JSON.stringify(m.json?.registered)}`);
  check(m.json.N_idle.branch === 'stand_in' && m.json.N_idle.stands === 10
    && /N_idle = 30 \(registered 10\)/.test(m.json.N_idle.disposition) && /tokens = 2000000 \(registered 920100\)/.test(m.json.N_idle.disposition),
    'a pilot at 0.8\'s values, read for 0.9, is a stand-in on N_idle and the token ceiling, and 0.9\'s 10 stands',
    `${m.json.N_idle.branch}: ${m.json.N_idle.disposition}`);
}
{
  reset();
  for (let i = 0; i < 12; i += 1) writeTrace(`reg${i}`, { knobs: { N_idle: 10, run_limit: { tokens: 920100 } }, script: ['step', 'step', 'step', 0] });
  const m = measure(['--version', '0.9']);
  check(m.status === 0 && m.json.executed_under.rows_the_stand_in_branch_reaches.length === 0 && m.json.N_idle.branch !== 'stand_in',
    'twelve runs at 0.9\'s values, read for 0.9, touch no row',
    `exit ${m.status}; executed_under ${JSON.stringify(m.json?.executed_under)}`);
  const bad = measure(['--version', '0.7']);
  check(bad.status === 2 && /no registered values for version 0.7/.test(bad.stderr),
    'a version with no registered table is refused rather than read against another',
    `exit ${bad.status}\n${bad.stderr}`);
}

// ---- an unreadable core report is no verdict --------------------------------------
// p5's t-saved-notes s1: two submissions whose core[] came back empty read as
// a green distance of 0, and the stall hint after them as a post-green firing
// that §2.3's domain does not have. Neither is true of the run.
{
  reset();
  writeTrace('unreadable', { script: ['step', 3, 'unreadable', 'unreadable', 3, 3, 'hint', 3] });
  const m = measure();
  const r = m.json.runs[0];
  check(r.reached_green === false && r.first_green_submission === null, 'an empty core[] is not green', `reached_green ${r.reached_green}, first green ${r.first_green_submission}`);
  check(m.json.post_green_firings.hints_after_first_green === 0 && m.json.post_green_firings.runs_with_a_post_green_hint === 0,
    'so the stall hint after it is not a post-green firing', JSON.stringify(m.json.post_green_firings));
  check(r.longest_non_shrinking_streak === 5,
    'and the unreadable submissions count as no progress, not as a shrink: the streak runs through them',
    `streak ${r.longest_non_shrinking_streak} (expected 5: the five submissions after the first, none shrinking)`);
}

// ---- 1.1: aoi-trace/0.8 and N_idle's unit (audit §318) ----------------------------------
// A 0.8 trace written directly: 'r' a read (agent.step), 'w' a write (gen.edit),
// 'b' the agent's build (exec.build), 'x' a refused call (agent.rejected), and a
// number a submission at that green distance.
function write08(name, script, { idle = 'unchanging_steps', condition = { tau: 0, pull: 'clean' } } = {}) {
  const ev = [];
  let subs = 0;
  for (const it of script) {
    if (it === 'r') ev.push({ type: 'agent.step', tool: 'read_file', args_digest: 'd' });
    else if (it === 'w') ev.push({ type: 'gen.edit', files: ['src/App.tsx'], tokens_out: 1 });
    else if (it === 'b') ev.push({ type: 'exec.build', ok: true, diagnostics: [] });
    else if (it === 'x') ev.push({ type: 'agent.rejected', tool: 'nope', reason: 'unknown_tool' });
    else {
      subs += 1;
      ev.push({ type: 'artifact.snapshot', submission_index: subs, tree_hash: `h${subs}`, files: ['src/App.tsx'] });
      ev.push({ type: 'harness.build', submission_index: subs, ok: true, diagnostics: [] });
      ev.push({ type: 'exec.accept', submission_index: subs, core: Array.from({ length: 3 }, (_, i) => ({ test_id: `a${i}`, passed: i >= it })), new_regressions: [], green: it === 0 });
    }
  }
  ev.push({ type: 'run.end', status: 'not_green', gates: { boot: true, core: false } });
  writeFileSync(join(DIR, `${name}.json`), JSON.stringify({ schema: 'aoi-trace/0.8', run: { task: { id: 't-note-list' }, framework: { name: 'react' }, condition, trial: 1, knobs: { n_sub: 10, N_stall: 3, N_idle: 10, idle_counts: idle, run_limit: { wall_clock: 60, tokens: 920100, tool_calls: 600 } } }, events: ev }));
}
{
  reset();
  // Six steps before the first submission, of which the longest unchanging run is
  // three: a write and an exec.build reset it, a refused call does not.
  for (let i = 0; i < 4; i += 1) write08(`u${i}`, ['r', 'r', 'w', 'r', 'x', 'r', 'b', 2]);
  const m = measure(['--version', '1.1']);
  check(m.status === 0 && m.json.N_idle.k === 4 && m.json.N_idle.statistic.max === 3,
    'at 0.8, N_idle reads the longest run of steps that changed nothing before the first submission, a refused call among them',
    `exit ${m.status} ${m.stderr} statistic ${JSON.stringify(m.json?.N_idle?.statistic)}`);
  check(m.json.runs[0].steps_to_first_submission === 7,
    'control: every agent step is still counted, the agent\'s own exec.build among them at 0.8', `steps ${m.json.runs[0].steps_to_first_submission}`);
}
{
  reset();
  write08('new', ['r', 'w', 2]);
  writeTrace('old', { knobs: {}, script: ['step', 'step', 2] });
  const m = measure(['--version', '1.1']);
  check(m.status === 2 && /mixes two units/.test(m.stderr), 'a population mixing 0.7\'s every_step and 1.1\'s unit is refused', `exit ${m.status} ${m.stderr}`);
}
{
  reset();
  write08('c3', ['r', 'r', 2], { condition: { tau: 0, pull: 'adversarial' } });
  write08('c2', ['r', 2]);
  const m = measure(['--version', '1.1']);
  check(m.json.N_idle.k === 2, 'the trigger is live under C3 as under C2 (§2.3)', `k ${m.json.N_idle.k}`);
}
{
  reset();
  // Every unaided green at the third submission: the criterion returns 3, under n_sub's bound of 4.
  for (let i = 0; i < 12; i += 1) writeTrace(`s${i}`, { script: ['step', 2, 1, 0] });
  const m = measure();
  check(m.json.n_sub.returns === 3 && m.json.n_sub.branch === 'below_bound' && m.json.n_sub.registered_bound === 4,
    'n_sub\'s bound is 4, two above N_stall\'s', `returns ${m.json.n_sub.returns} branch ${m.json.n_sub.branch} bound ${m.json.n_sub.registered_bound}`);
}

// ---- a read-out over nothing refuses ------------------------------------------------
{
  reset();
  const m = measure();
  check(m.status === 2, 'a directory with no traces is refused', `exit ${m.status}`);
}

if (existsSync(DIR)) { try { rmSync(DIR, { recursive: true, force: true }); } catch { /* leave it */ } }
console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
