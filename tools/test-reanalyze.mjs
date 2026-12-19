#!/usr/bin/env node
// The self-test of tools/score/reanalyze.mjs's readings of a run (issue #10).
//
//   node tools/test-reanalyze.mjs
//
// The reanalysis reads A at N_idle values the first measurement did not run. Its
// claim is that at or below the registered value the reading is exact, because the
// events up to the first hint are what the agent did unhinted and a lower value only
// fires earlier on them; and that above it the reading is a band. The cases run
// each claim on small made-up runs, both ways. On the real runs the tool also checks
// itself: at the registered value it reproduces every recorded hint.

import { firstIdleAt, hintsAt, churnOf } from './score/reanalyze.mjs';

let ran = 0;
let failures = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

const step = { type: 'agent.step', tool: 'read', args_digest: 'x' };
const edit = { type: 'gen.edit', files: ['a'], tokens_out: 10 };
const snap = { type: 'artifact.snapshot', submission_index: 1 };
const accept = (green) => ({ type: 'exec.accept', submission_index: 1, green, core: [] });
const hint = { type: 'hint.given', kind: 'idle', ladder_step: 1 };
const steps = (n) => Array.from({ length: n }, () => step);
const run = (events, { cond = 'c2', type = 'Generation' } = {}) => {
  const hints = [];
  events.forEach((e, i) => { if (e.type === 'hint.given') hints.push({ step: 1, kind: 'idle', at: i }); });
  return { events, hints, cond, type, knobs: { N_idle: 10 }, green: events.some((e) => e.type === 'exec.accept' && e.green) };
};

// ---- the firing ------------------------------------------------------------------
check(firstIdleAt([...steps(9), edit, snap, accept(true)], 10) === 9, 'the tenth agent step without a submission fires N_idle 10, at that step');
check(firstIdleAt([...steps(8), edit, snap, accept(true)], 10) === null, 'nine steps and a green submission do not fire N_idle 10');
check(firstIdleAt([...steps(5), edit, snap, accept(false), ...steps(5)], 7) === null && firstIdleAt([...steps(5), edit, ...steps(5)], 7) === 6, 'a submission restarts the count: six steps, a submission and five more do not fire 7, and eleven without one do');
check(firstIdleAt([...steps(5), edit, snap, accept(true), ...steps(20)], 3) === 2, 'the third step fires N_idle 3, before the submission');
check(firstIdleAt([edit, snap, accept(true), ...steps(20)], 3) === null, 'after a green submission nothing fires');

// ---- the readings ------------------------------------------------------------------
{
  const quiet = run([...steps(6), edit, snap, accept(true)]);
  check(hintsAt(quiet, 10).length === 0, 'an unhinted run of seven steps has no hint at the registered 10');
  check(hintsAt(quiet, 7).length === 1 && hintsAt(quiet, 7)[0].simulated, 'and one simulated hint at 7, where its seventh step falls');
  check(hintsAt(quiet, 8).length === 0, 'and none at 8');
  check(hintsAt(quiet, 12, 'upper').length === 0 && hintsAt(quiet, 12, 'lower').length === 0, 'above 10 it has none at either end');
}
{
  const hinted = run([...steps(10), hint, edit, snap, accept(true)]);
  check(hintsAt(hinted, 10) === hinted.hints, 'a hinted run keeps its recorded hint at the registered value');
  const at6 = hintsAt(hinted, 6);
  check(at6.length === 1 && at6[0].at === 6, 'at 6 its hint moves to just after the sixth step', JSON.stringify(at6));
  check(hintsAt(hinted, 12, 'lower').length === 1, 'above 10 the lower end keeps it hinted');
  check(hintsAt(hinted, 12, 'upper').length === 0, 'and the upper end counts it unhinted');
}
{
  const offLadder = run([...steps(12), edit, snap, accept(true)], { cond: 'c0' });
  check(hintsAt(offLadder, 4).length === 0, 'under C0 the ladder is off, and no value of N_idle hints a run');
  const comprehension = run([...steps(12), edit, snap, accept(true)], { type: 'Comprehension' });
  check(hintsAt(comprehension, 4).length === 0, 'nor on a Comprehension task');
}

// ---- churn ----------------------------------------------------------------------------
{
  const c = churnOf('a\nb\nc\n', 'a\nc\nd\ne\n');
  check(c.added === 2 && c.removed === 1, 'one line removed and two added', JSON.stringify(c));
  const same = churnOf('x\ny\n', 'y\nx\n');
  check(same.added === 0 && same.removed === 0, 'reordered lines count as no change: the measure is of multisets');
  const fresh = churnOf('', 'one\ntwo\n');
  check(fresh.added === 2 && fresh.removed === 0, 'a new file adds its lines');
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
