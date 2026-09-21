#!/usr/bin/env node
// The self-test of tools/measure-saturation.mjs.
//
//   node tools/test-measure-saturation.mjs
//
// §7.3 puts two statistics behind one threshold on purpose, and the ways to get
// this wrong are all plausible readings of the section:
//
//   pass@1 reads the FIRST artifact (§5.2-P), not the run's verdict — a run
//   red at index 1 that converges later is green for §0.3 and a pass@1 failure
//   here, and a tool reading run.end gets the opposite answer.
//
//   S_C1⁻ is the WORSE VARIANT'S rate and the bound is taken on ITS counts —
//   a tool bounding the pooled S_C1 reports a bound on twice the sample.
//
//   C1 is read AT τ_max — the 8k base push budget is the other member of
//   §3.2's C1 pair and a run there is not this arm.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { lowerLimitExact } from './clopper-pearson.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const TOOL = join(HERE, 'measure-saturation.mjs');
const NAME = `test-sat-${process.pid}`;
const DIR = join(ROOT, 'traces', 'runs', NAME);
const OUT = join(tmpdir(), `${NAME}.json`);

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy}`); }
};

// t-note-list and t-tally-board are the catalogue's L1 Generation tasks; the
// tool reads the type and level from the manifest, so the fixtures name real
// ones and a pool change moves both together.
const L1 = 't-note-list';
const OTHER_L1 = 't-tally-board';
const assertionsOf = (task) => JSON.parse(readFileSync(join(ROOT, 'tasks', task, 'task.json'), 'utf8')).core_assertions;

// `subs` is the run's submissions in order: true = whole core passed.
function writeTrace(name, o) {
  const ids = assertionsOf(o.task ?? L1);
  const ev = [{ type: 'agent.step', tool: 'read', args_digest: 'd' }];
  (o.subs ?? []).forEach((pass, i) => {
    const core = o.ungradedFirst && i === 0 ? [] : ids.map((id, j) => ({ test_id: id, passed: pass || j > 0 }));
    ev.push({ type: 'artifact.snapshot', submission_index: i + 1, tree_hash: `h${i}`, files: ['src/App.tsx'] });
    ev.push({ type: 'exec.build', ok: o.buildOk ?? true });
    ev.push({ type: 'exec.accept', submission_index: i + 1, core, new_regressions: [], green: pass });
  });
  ev.push({ type: 'run.end', status: (o.subs ?? []).at(-1) ? 'green' : 'not_green', gates: { boot: true, core: true } });
  const cond = o.condition === 'c0' ? { tau: 0, pull: 'none' }
    : o.condition === 'c2' ? { tau: 0, pull: 'clean' }
      : { tau: o.tau ?? 32000, pull: 'none' };
  writeFileSync(join(DIR, `${name}.json`), JSON.stringify({
    schema: 'aoi-trace/0.7',
    run: {
      task: { id: o.task ?? L1 },
      framework: { name: 'react' },
      condition: cond,
      prompt_variant: o.variant ?? 'v1',
      trial: o.trial ?? 1,
    },
    events: ev,
  }));
}

function measure() {
  const r = spawnSync(process.execPath, [TOOL, '--dirs', NAME, '--out', OUT], { encoding: 'utf8' });
  return {
    status: r.status,
    stdout: r.stdout ?? '',
    stderr: r.stderr ?? '',
    json: r.status === 0 && existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : null,
  };
}
const reset = () => { if (existsSync(DIR)) rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true }); };
const task = (m, t = L1) => m.json.per_task[`react | ${t}`];

// ---- pass@1 reads the FIRST artifact -------------------------------------------------
{
  reset();
  // Red at index 1, green at index 3: green for §0.3, a pass@1 FAILURE here.
  writeTrace('late', { condition: 'c1', variant: 'v1', subs: [false, false, true] });
  writeTrace('early', { condition: 'c1', variant: 'v2', subs: [true] });
  const m = measure();
  check(m.status === 0, 'the fixture reads', `exit ${m.status}${String.fromCharCode(10)}${m.stderr}`);
  check(task(m).S_C1.pass_at_1 === 50,
    'pass@1 scores the artifact at submission index 1: a run that converges at index 3 does not pass (§5.2-P)',
    `S_C1 read ${task(m).S_C1.pass_at_1} — 100 would mean the run's final verdict was read`);
  check(task(m).S_C1.by_variant.v1.pass_at_1 === 0 && task(m).S_C1.by_variant.v2.pass_at_1 === 100,
    'and the per-variant rates are published beside it, as §7.5\'s L1 saturation row asks',
    JSON.stringify(task(m).S_C1.by_variant));
}

// ---- an empty core[] at index 1 is not a pass ----------------------------------------
{
  reset();
  writeTrace('ungraded', { condition: 'c1', variant: 'v1', subs: [true], ungradedFirst: true });
  const m = measure();
  check(task(m).S_C1.pass_at_1 === 0,
    'a first artifact whose core report could not be read is not a pass, whatever exec.accept.green says (§196)',
    `S_C1 ${task(m).S_C1.pass_at_1}`);
}

// ---- S_C1⁻ is the worse variant, and the bound is on ITS counts ----------------------
{
  reset();
  for (const t of [1, 2]) writeTrace(`v1-${t}`, { condition: 'c1', variant: 'v1', trial: t, subs: [false] });
  for (const t of [1, 2]) writeTrace(`v2-${t}`, { condition: 'c1', variant: 'v2', trial: t, subs: [true] });
  const m = measure();
  const s = task(m).S_C1_minus;
  check(s.worse_variant === 'v1' && s.runs === 2 && s.passes === 0,
    'S_C1⁻ is the worse paraphrase variant, over the runs inside THAT variant',
    JSON.stringify(s));
  check(task(m).S_C1.pass_at_1 === 50 && s.pass_at_1 === 0,
    'and it is a different statistic from S_C1, which pools the variants — the difference §7.3 says is not cosmetic',
    `S_C1 ${task(m).S_C1.pass_at_1}, S_C1⁻ ${s.pass_at_1}`);
  check(s.one_sided_95_clopper_pearson_lower_bound === 0
    && task(m).saturation_verdict.bound === s.one_sided_95_clopper_pearson_lower_bound,
    'the verdict reads the bound on S_C1⁻ and not on S_C1',
    `bound ${task(m).saturation_verdict.bound}, S_C1⁻ bound ${s.one_sided_95_clopper_pearson_lower_bound}`);
}

// ---- an allocation too small cannot clear the threshold, on any outcome --------------
{
  reset();
  for (const t of [1, 2]) for (const v of ['v1', 'v2']) writeTrace(`p-${v}-${t}`, { condition: 'c1', variant: v, trial: t, subs: [true] });
  const m = measure();
  const v = task(m).saturation_verdict;
  const ceiling = Number((100 * lowerLimitExact(2, 2)).toFixed(2));
  check(task(m).S_C1.pass_at_1 === 100 && v.clears === false,
    'every run passing still does not clear θ_sat when the allocation is two runs inside a variant',
    `S_C1 ${task(m).S_C1.pass_at_1}, clears ${v.clears}`);
  check(v.highest_bound_this_allocation_admits === ceiling && v.decidable_at_this_allocation === false,
    'and the read-out says so by naming the highest bound the allocation admits, rather than reporting a failure',
    `admits ${v.highest_bound_this_allocation_admits}, expected ${ceiling}`);
  check(m.json.allocation.highest_bound_the_registered_allocation_admits >= m.json.registered.theta_sat.value,
    "while §10-1's registered per-variant allocation does reach θ_sat — so the finding is this arm's size and not the test's design",
    `registered allocation admits ${m.json.allocation.highest_bound_the_registered_allocation_admits}`);
  check(/CANNOT CLEAR/.test(m.json.allocation.verdict), 'and the verdict says it in the read-out', m.json.allocation.verdict);
}

// ---- C1 is read at τ_max ---------------------------------------------------------------
{
  reset();
  writeTrace('at-tau-max', { condition: 'c1', variant: 'v1', subs: [true] });
  writeTrace('at-base', { condition: 'c1', variant: 'v1', trial: 2, tau: 8000, subs: [false] });
  const m = measure();
  check(task(m).S_C1.runs === 1 && task(m).S_C1.pass_at_1 === 100,
    'a C1 run at the 8k base push budget is not part of S_C1, which §7.3 reads at τ_max',
    `S_C1 over ${task(m).S_C1.runs} run(s) = ${task(m).S_C1.pass_at_1}`);
  check(task(m).runs_at_c1_off_tau_max === 1,
    'and the run is counted and named rather than dropped in silence',
    `counted ${task(m).runs_at_c1_off_tau_max}`);
}

// ---- s_floor, and the clamp the substitute needs ---------------------------------------
{
  reset();
  // S_C0 = 100, S_C1 = 50: documentation made the first artifact worse.
  writeTrace('c1-a', { condition: 'c1', variant: 'v1', subs: [false] });
  writeTrace('c1-b', { condition: 'c1', variant: 'v2', subs: [true] });
  writeTrace('c0-a', { condition: 'c0', subs: [true] });
  writeTrace('c0-b', { condition: 'c0', trial: 2, subs: [true] });
  // A second task with S_C1 = 0, which s_floor keeps out of the pool.
  writeTrace('z1', { task: OTHER_L1, condition: 'c1', variant: 'v1', subs: [false] });
  writeTrace('z0', { task: OTHER_L1, condition: 'c0', subs: [false] });
  const m = measure();
  check(task(m).P_L1_star === 100 && /did not help/.test(task(m)._P_L1_star_note),
    'P_L1* is clamped to its scale where S_C0 exceeds S_C1, which §5.2-L contemplates and §7.3 clamps for',
    `P_L1* ${task(m).P_L1_star}`);
  check(task(m).s_floor_check.reaches_s_floor === true && task(m, OTHER_L1).s_floor_check.reaches_s_floor === false,
    's_floor is checked on S_C1 per task: the task at 0 does not reach it and the task at 50 does',
    `${task(m).s_floor_check.S_C1} and ${task(m, OTHER_L1).s_floor_check.S_C1}`);
  check(task(m, OTHER_L1).P_L1_star === null,
    'and the task s_floor keeps out returns no P_L1*, rather than a division by zero',
    `P_L1* ${task(m, OTHER_L1).P_L1_star}`);
}

// ---- what a single-framework pilot does not decide is named ----------------------------
{
  reset();
  writeTrace('one', { condition: 'c1', variant: 'v1', subs: [true] });
  const m = measure();
  check(m.json.not_decided_here.some((s) => /CROSS-FW majority/.test(s)),
    "§7.3's task-level exclusion is not taken here, and the read-out says why: a single-framework pilot has no majority",
    JSON.stringify(m.json.not_decided_here));
}

// ---- a read-out with no pool, and one over nothing, both refuse ------------------------
{
  reset();
  writeTrace('not-l1', { task: 't-basket', condition: 'c1', variant: 'v1', subs: [true] });
  const m = measure();
  check(m.status === 2, "traces holding no L1 generation task are refused: §7.3 has no pool to test", `exit ${m.status}`);
  reset();
  const e = measure();
  check(e.status === 2, 'a directory with no traces is refused', `exit ${e.status}`);
}

if (existsSync(DIR)) { try { rmSync(DIR, { recursive: true, force: true }); } catch { /* leave it */ } }
if (existsSync(OUT)) { try { rmSync(OUT, { force: true }); } catch { /* leave it */ } }
console.log(`${String.fromCharCode(10)}${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
