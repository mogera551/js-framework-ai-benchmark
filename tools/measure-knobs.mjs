#!/usr/bin/env node
// Resolve §2.3's three calibration criteria on the pilot's observed traces.
//
//   node tools/measure-knobs.mjs [--dirs pilot-p1,pilot-p2,pilot-p3] [--out corpus/knob-calibration.json] [--version 0.8|0.9|1.1]
//
// §2.3 re-derives N_stall, N_idle and n_sub "on the pilot's observed
// distribution", each against the share §6.4's interruption-share row
// registers, each over the runs that section's firing rules leave the trigger
// live in. This tool computes those three criteria and the branch each one
// lands in. IT REGISTERS NOTHING — §6.4 is where a value is registered and
// that is a spec-side act; what is here is the arithmetic a registration would
// read, with its own defects named beside it.
//
// THE POPULATIONS ARE THE SPEC'S, AND THEY ARE NOT THE SAME ONE.
//   N_idle  — runs reaching a FIRST SUBMISSION unaided, in the cells §2.3
//             leaves the trigger live in: C2 and C3, outside Comprehension.
//             Statistic: agent steps before that first submission — in a run
//             whose knobs.idle_counts is unchanging_steps (aoi-trace/0.8, 1.1),
//             the longest run of consecutive steps that changed nothing before
//             it, which is the unit 1.1's §2.3 counts (audit §294, §318).
//             A population mixing the two units is refused.
//   N_stall — runs reaching GREEN unaided, same live cells, and inside each
//             run only the PRE-GREEN stretch (§6.4's N_stall row: a submission
//             past green cannot shrink the distance, so an untruncated
//             distribution is mostly the stretch §2.3's domain removes).
//             Statistic: the longest run of consecutive submissions whose
//             green distance did not shrink AGAINST ITS IMMEDIATE PREDECESSOR
//             (§2.3 declines the running-minimum reading by name).
//   n_sub   — runs reaching GREEN unaided in every cell able to submit more
//             than once, which is every non-Comprehension cell INCLUDING C0
//             and C1 (§6.4's n_sub row; Comprehension is capped at submission
//             index 1 by §0.3 and forms no distribution at all).
//             Statistic: the submission index of the first green.
//
// "UNAIDED" IS A PROPERTY OF THE TRACE, NOT OF THE HARNESS THAT WROTE IT.
// §2.3: the shares and annotations "read the predicates and not the
// `hint.given` stream". A run is unaided up to an event when no hint.given
// precedes that event — which this tool can apply correctly to traces a
// harness produced before it implemented §2.3's domain boundary.

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { conditionOf } from './lib/condition.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--version', '--dirs', '--out'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

// §6.4's registered rows. Each is a registered value with a registered lower
// bound; the bounds are what §2.3's below-bound branch is read against. They
// are written here as data with their sources, because a criterion resolved
// without the bound beside it is a number with nowhere to land.
//
// PER VERSION (0.9's Stage 1, audit §237). 0.9 registers N_idle 10 and a token
// ceiling of 920,100 where 0.8 registered 30 and 2,000,000, both provisional
// and resolved on 0.9's own Stage 4 pilot. A trace is read against the version
// named by --version (default: the canonical one), so 0.8's read-outs stay
// reproducible — and a pilot run at 0.8's values, read for 0.9, is what §2.3
// calls a stand-in, which is exactly why 0.9 re-takes its own.
const VALUES_BY_VERSION = {
  '0.8': { N_idle: 30, tokens: 2000000 },
  '0.9': { N_idle: 10, tokens: 920100 },
  // 1.1 registers 1.0's figures, provisional, until its own pilot re-derives them.
  '1.1': { N_idle: 10, tokens: 920100 },
};
const VERSION = flag('--version', '0.9');
if (!VALUES_BY_VERSION[VERSION]) {
  console.error(`no registered values for version ${VERSION} — known: ${Object.keys(VALUES_BY_VERSION).join(', ')}`);
  process.exit(2);
}
const V = VALUES_BY_VERSION[VERSION];
const REGISTERED = {
  version: VERSION,
  interruption_share: { value: 0.10, row: "§6.4's interruption-share row", note: 'fixed now; no pilot statistic decides it' },
  N_stall: { value: 3, bound: 2, row: "§6.4's N_stall row" },
  N_idle: { value: V.N_idle, bound: 2, row: "§6.4's N_idle row" },
  // n_sub's bound is two above N_stall's, the pair constraint being N_stall ≤
  // n_sub − 2 (1.0's editing amendments; carry-forward's instruments list: the
  // tool had 3).
  n_sub: { value: 10, bound: 4, row: "§6.4's n_sub row (two above the N_stall row's bound)" },
  // run_limit's three ceilings are not re-derived here (tools/measure-run-limit.mjs
  // does that), but a pilot run at a stand-in on any of them touches every
  // population above — a run the ceiling cut short leaves the unaided
  // populations by the cut — so they are read for §2.3's stand-in rule.
  run_limit: { value: { wall_clock: 60, tokens: V.tokens, tool_calls: 600 }, row: "§6.4's run_limit row" },
};
const SHARE = REGISTERED.interruption_share.value;

const COMPREHENSION = new Set(['t-clear-while-filtered', 't-retry-after-failure']);
// §2.2's agent-emitter events. §2.3's step unit is "one tool invocation the
// agent makes"; the submission action is the one invocation it does not cover,
// because what a submission produces is harness-emitted.
const AGENT_EMITTED = new Set(['agent.step', 'gen.edit', 'retrieval.query', 'doc.open']);
// aoi-trace/0.8 (1.1): the agent's own exec.build and exec.test, and a refused
// call, are agent steps too. A 0.7 trace's exec.build was the harness's own
// build (carry-forward 8) and is not one.
const AGENT_EMITTED_08 = new Set([...AGENT_EMITTED, 'exec.build', 'exec.test', 'agent.rejected']);
// The steps that change nothing (1.1's §2.3); a write or an exec.* resets.
const UNCHANGING = new Set(['agent.step', 'retrieval.query', 'doc.open', 'agent.rejected']);

const dirs = flag('--dirs', 'pilot-p1,pilot-p2,pilot-p3').split(',').map((s) => s.trim()).filter(Boolean);
const outPath = flag('--out', join(ROOT, 'corpus', 'knob-calibration.json'));

const runs = [];
for (const d of dirs) {
  const dir = join(ROOT, 'traces', 'runs', d);
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
    const t = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    const ev = t.events;
    const c = t.run.condition;
    const condition = conditionOf(c);
    const task = t.run.task.id;

    const firstHintAt = ev.findIndex((e) => e.type === 'hint.given');
    const hintedFrom = firstHintAt < 0 ? Infinity : firstHintAt;
    const firstSubAt = ev.findIndex((e) => e.type === 'artifact.snapshot');
    const steps = t.schema === 'aoi-trace/0.8' ? AGENT_EMITTED_08 : AGENT_EMITTED;
    const idleCounts = t.run.knobs?.idle_counts ?? 'every_step';
    // The idle statistic up to an event index: every step, or the longest run of
    // consecutive unchanging steps.
    const idleUpTo = (end) => {
      let all = 0; let now = 0; let longest = 0;
      for (let i = 0; i < end; i += 1) {
        const e = ev[i];
        if (!steps.has(e.type)) continue;
        all += 1;
        if (UNCHANGING.has(e.type)) { now += 1; if (now > longest) longest = now; } else now = 0;
      }
      return idleCounts === 'unchanging_steps' ? longest : all;
    };

    let stepsToFirstSub = 0;
    for (const e of ev) {
      if (e.type === 'artifact.snapshot') break;
      if (steps.has(e.type)) stepsToFirstSub += 1;
    }

    const accepts = ev.map((e, i) => ({ e, i })).filter((x) => x.e.type === 'exec.accept');
    // AN EMPTY core[] IS NO VERDICT, NOT A DISTANCE OF 0. §2.2 has core[] hold
    // one entry per assertion at every submission; a harness whose core report
    // was unreadable emitted [] instead (p5, t-saved-notes s1), and counting
    // its failing entries gave 0 — a green distance the run never reached, and
    // a stall hint after it read as a post-green firing. The distance of such
    // an entry is the run's assertion count, every assertion failing, which is
    // what the entry should have carried; green is read off the field §2.2
    // defines for it and not off the count.
    const nCore = Math.max(0, ...accepts.map((x) => x.e.core.length));
    const distances = accepts.map((x) => (x.e.core.length ? x.e.core.filter((a) => !a.passed).length : (nCore || Infinity)));
    const greenPos = accepts.findIndex((x) => x.e.green === true && x.e.core.length > 0);
    const firstGreenAt = greenPos < 0 ? -1 : accepts[greenPos].i;

    // The pre-green stretch, and the longest non-shrinking streak inside it.
    // The first submission has no predecessor, so §2.3's predicate — events
    // "each reporting a green distance no smaller than its predecessor's" —
    // cannot reach it.
    const preGreen = greenPos < 0 ? distances : distances.slice(0, greenPos);
    let streak = 0;
    let longestStreak = 0;
    for (let i = 1; i < preGreen.length; i += 1) {
      if (preGreen[i] < preGreen[i - 1]) streak = 0;
      else { streak += 1; if (streak > longestStreak) longestStreak = streak; }
    }

    // Steps elapsed when a hint fired before the first submission — the
    // measurement the censoring detector below reads.
    let stepsAtPreSubHint = null;
    if (firstHintAt >= 0 && (firstSubAt < 0 || firstHintAt < firstSubAt)) {
      stepsAtPreSubHint = { steps: idleUpTo(firstHintAt), kind: ev[firstHintAt].kind };
    }

    // §2.1 at 0.7: the values this run executed under. A 0.6 trace carries
    // none, and for it the wall detector below is the only evidence.
    const knobs = t.run.knobs ?? null;
    runs.push({
      file: `${d}/${f}`,
      schema: t.schema,
      knobs,
      task,
      framework: t.run.framework.name,
      condition,
      comprehension: COMPREHENSION.has(task),
      // §2.3: the ladder fires under C2 and C3 only, and never in a
      // Comprehension run under any condition.
      trigger_live: (condition === 'c2' || condition === 'c3') && !COMPREHENSION.has(task),
      submitted: firstSubAt >= 0,
      unaided_first_submission: firstSubAt >= 0 && firstSubAt < hintedFrom,
      steps_to_first_submission: stepsToFirstSub,
      idle_counts: idleCounts,
      idle_statistic: firstSubAt >= 0 ? idleUpTo(firstSubAt) : null,
      reached_green: greenPos >= 0,
      unaided_green: greenPos >= 0 && firstGreenAt < hintedFrom,
      first_green_submission: greenPos < 0 ? null : greenPos + 1,
      pre_green_submissions: preGreen.length,
      longest_non_shrinking_streak: longestStreak,
      steps_at_pre_submission_hint: stepsAtPreSubHint,
      hints_before_green: greenPos < 0 ? null
        : ev.filter((e, i) => e.type === 'hint.given' && i < firstGreenAt).length,
      hints_after_green: greenPos < 0 ? null
        : ev.filter((e, i) => e.type === 'hint.given' && i > firstGreenAt).length,
    });
  }
}

if (!runs.length) { console.error(`no traces under ${dirs.join(', ')}`); process.exit(2); }

const dist = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const at = (q) => s[Math.min(s.length - 1, Math.floor(q * s.length))];
  return { min: s[0], p50: at(0.5), p90: at(0.9), max: s.at(-1) };
};

// One criterion, resolved the way §2.3 states it: the smallest candidate at
// which at most ⌊share · k⌋ of the population would have been interrupted,
// then §2.3's branches applied to what it returns.
function resolve(name, population, statistic, interrupts, candidates) {
  // §2.3 (0.7): the stand-in branch takes precedence for every row it reaches;
  // a lower value the criterion returns on a stand-in's population is not a
  // lowering the ratchet admits. The criterion is still computed and shown, so
  // a reader sees what the stand-in's population would have returned.
  if (touched.has(name)) {
    const inner = resolveOn(name, population, statistic, interrupts, candidates);
    return {
      ...inner,
      branch: 'stand_in',
      stands: REGISTERED[name].value,
      disposition: `§2.3's stand-in branch (0.7): the pilot executed ${Object.keys(standInSummary).join('; ')}, which touches this row's population, so the registered value ${REGISTERED[name].value} stands and the version records that it was not re-derived, naming the stand-in. What the criterion returns on the stand-in's population — ${inner.returns === null ? 'nothing' : inner.returns} — is shown and not adopted.`,
    };
  }
  return resolveOn(name, population, statistic, interrupts, candidates);
}
function resolveOn(name, population, statistic, interrupts, candidates) {  const k = population.length;
  const allowed = Math.floor(SHARE * k);
  const reg = REGISTERED[name];
  const out = {
    registered_value: reg.value,
    registered_bound: reg.bound,
    k,
    allowed_interruptions: allowed,
    // §6.4's interruption-share row: the criteria degenerate for every k below
    // the reciprocal of the share, ⌊share · k⌋ being zero there, and "at most
    // this share of k runs" becomes "no pilot run would have been interrupted
    // at all" — a point test, not a share test.
    point_test: k > 0 && allowed === 0,
  };
  if (k === 0) {
    out.branch = 'empty_population';
    out.returns = null;
    out.disposition = `§2.3's empty-population branch: the criterion cannot be evaluated, the registered value ${reg.value} stands, and the version records that it was not re-derived.`;
    return out;
  }
  const values = population.map(statistic);
  out.statistic = dist(values);
  out.scan = candidates.map((v) => ({ candidate: v, would_interrupt: population.filter((r) => interrupts(r, v)).length }));
  const first = out.scan.find((s) => s.would_interrupt <= allowed);
  out.returns = first ? first.candidate : null;
  if (out.returns === null) {
    out.branch = 'no_candidate';
    out.disposition = 'no candidate in the searched range satisfies the criterion.';
  } else if (out.returns < reg.bound) {
    out.branch = 'below_bound';
    out.disposition = `the criterion returns ${out.returns}, under this row's registered bound of ${reg.bound}. §2.3's below-bound branch: the registered value ${reg.value} stands and the version records that it was not re-derived.`;
  } else {
    out.branch = 'resolved';
    out.disposition = `the criterion returns ${out.returns}, at or above the registered bound of ${reg.bound}.`;
  }
  return out;
}

const live = runs.filter((r) => r.trigger_live);

// ---- §2.3's STAND-IN BRANCH, READ OFF run.knobs (0.7) ------------------------------
// §2.3 at 0.7: the pilot runs N_stall, N_idle, n_sub and run_limit's ceilings at
// the registered values, and where it ran one at a stand-in — a value other
// than the registered one, above or below — the registered value stands for
// that row and for every row whose population a run the stand-in changed
// would have entered or left. Which rows a stand-in touches follows from what
// each trigger does to a run: a run_limit stand-in cuts runs short, so every
// population; an n_sub stand-in ends runs at fewer submissions, so every
// population reading a later submission (N_stall, n_sub) and, through the
// runs it ends before green, N_idle's premise too — every row; an N_idle
// stand-in interrupts runs before a first submission, which leaves the unaided
// populations of all three rows; an N_stall stand-in fires after submissions,
// which leaves the unaided-green populations N_stall and n_sub read and not the
// first-submission population N_idle reads. The values are read per run, so a
// population mixing runs at two values is a stand-in population as well.
const TOUCHES = {
  run_limit: ['N_stall', 'N_idle', 'n_sub'],
  n_sub: ['N_stall', 'N_idle', 'n_sub'],
  N_idle: ['N_stall', 'N_idle', 'n_sub'],
  N_stall: ['N_stall', 'n_sub'],
};
const withKnobs = runs.filter((r) => r.knobs);
const standIns = [];
for (const r of withKnobs) {
  for (const k of ['N_stall', 'N_idle', 'n_sub']) if (r.knobs[k] !== REGISTERED[k].value) standIns.push({ knob: k, executed: r.knobs[k], registered: REGISTERED[k].value, file: r.file });
  for (const c of ['wall_clock', 'tokens', 'tool_calls']) if ((r.knobs.run_limit ?? {})[c] !== REGISTERED.run_limit.value[c]) standIns.push({ knob: `run_limit.${c}`, executed: (r.knobs.run_limit ?? {})[c], registered: REGISTERED.run_limit.value[c], file: r.file });
}
const standInSummary = {};
for (const s of standIns) { const key = `${s.knob} = ${s.executed} (registered ${s.registered})`; standInSummary[key] = (standInSummary[key] ?? 0) + 1; }
const touched = new Set();
for (const s of standIns) for (const row of TOUCHES[s.knob.split('.')[0]]) touched.add(row);
const executedUnder = {
  _what: "What the traces say they executed under (§2.1's run.knobs, added at 0.7), against §6.4's registered values, and which rows §2.3's stand-in branch therefore reaches.",
  traces_carrying_knobs: withKnobs.length,
  traces_without: runs.length - withKnobs.length,
  stand_ins: standInSummary,
  rows_the_stand_in_branch_reaches: [...touched].sort(),
  verdict: runs.length - withKnobs.length === runs.length
    ? 'no trace carries run.knobs (0.6 traces), so what the pilot executed under is not readable from the traces; the wall detector below is the only evidence, and it can see an N_idle stand-in alone.'
    : standIns.length === 0
      ? `every trace carrying knobs executed at the registered values, so §2.3's premise holds for them${runs.length - withKnobs.length ? ` (${runs.length - withKnobs.length} 0.6 trace(s) say nothing)` : ''}.`
      : `${Object.keys(standInSummary).length} stand-in value(s) executed; under §2.3's stand-in branch the registered value stands for ${[...touched].sort().join(', ')} and the version records that they were not re-derived, naming the stand-in.`,
};

// ---- THE CENSORING DETECTOR ------------------------------------------------------
// §2.3's censoring argument runs on the premise that "the pilot runs under the
// registered N_stall and N_idle". Where a pilot ran under a STAND-IN below the
// registered value, the trigger cut runs off earlier than the registered value
// would have, and the population a criterion reads is the set the stand-in
// left behind rather than the one the registry asks about.
//
// The stand-in is not recoverable from a trace — §2.1's run stamp carries the
// harness digest and not the values it ran under — so it is DETECTED instead:
// where every pre-submission idle firing lands on one and the same step count,
// that count is the wall, read out of the data rather than asserted.
const preSubHints = live.map((r) => r.steps_at_pre_submission_hint).filter(Boolean);
const idleCuts = preSubHints.filter((h) => h.kind === 'idle').map((h) => h.steps);
const distinctCuts = [...new Set(idleCuts)].sort((a, b) => a - b);
const wall = distinctCuts.length === 1 ? distinctCuts[0] : null;
const censoring = {
  _what: 'Whether the N_idle population is the subjects\' or the stand-in\'s.',
  trigger_live_runs: live.length,
  cut_off_before_a_first_submission: preSubHints.length,
  of_those_by_the_idle_trigger: idleCuts.length,
  distinct_step_counts_at_those_firings: distinctCuts,
  detected_wall: wall,
  verdict: wall === null
    ? (idleCuts.length === 0
      ? 'no run was cut off before its first submission; the N_idle population is not truncated by the ladder.'
      : 'pre-submission idle firings do not agree on one step count, so no single wall is detectable.')
    : `every pre-submission idle firing landed on exactly ${wall} agent steps, so the ladder ran under a stand-in N_idle of ${wall}. The population a criterion can see is "runs that submitted within ${wall - 1} steps", and the largest value the criterion can return is ${wall - 1} whatever the subjects did — BY CONSTRUCTION and not by measurement. §2.3's censoring argument assumes the pilot ran at the REGISTERED value (${REGISTERED.N_idle.value}); it did not, and that section registers no branch for a pilot run at a stand-in below the registered value.`,
};

const idlePopulation = live.filter((r) => r.unaided_first_submission);
const idleUnits = [...new Set(idlePopulation.map((r) => r.idle_counts))];
if (idleUnits.length > 1) {
  console.error(`N_idle's population mixes two units (${idleUnits.join(', ')}): its runs counted different steps, and one criterion cannot read both. Name the directories of one version.`);
  process.exit(2);
}

const result = {
  _what: "§2.3's three calibration criteria, resolved on the pilot's observed distributions. This file registers nothing — §6.4 registers, and that is a spec-side act.",
  measured_by: 'tools/measure-knobs.mjs',
  read_from: dirs,
  traces_read: runs.length,
  registered: REGISTERED,
  executed_under: executedUnder,
  N_idle: resolve('N_idle',
    idlePopulation,
    (r) => r.idle_statistic,
    (r, v) => r.idle_statistic >= v,
    Array.from({ length: 60 }, (_, i) => i + 1)),
  N_stall: resolve('N_stall',
    live.filter((r) => r.unaided_green),
    (r) => r.longest_non_shrinking_streak,
    (r, v) => r.longest_non_shrinking_streak >= v,
    Array.from({ length: 12 }, (_, i) => i + 1)),
  n_sub: resolve('n_sub',
    runs.filter((r) => !r.comprehension && r.unaided_green),
    (r) => r.first_green_submission,
    (r, v) => r.first_green_submission > v,
    Array.from({ length: 12 }, (_, i) => i + 1)),
  censoring,
  // §2.3's domain: from the first exec.accept whose green distance is 0,
  // neither trigger fires for the remainder of the run. A firing past that
  // point is one the registered rules do not have.
  post_green_firings: {
    runs_reaching_green: runs.filter((r) => r.reached_green).length,
    hints_before_first_green: runs.reduce((n, r) => n + (r.hints_before_green ?? 0), 0),
    hints_after_first_green: runs.reduce((n, r) => n + (r.hints_after_green ?? 0), 0),
    runs_with_a_post_green_hint: runs.filter((r) => (r.hints_after_green ?? 0) > 0).length,
  },
  runs,
};
writeFileSync(outPath, JSON.stringify(result, null, 2) + LF);

// ---- what it says ----------------------------------------------------------------
console.log(`${runs.length} trace(s) from ${dirs.join(', ')}; interruption share ${SHARE * 100}% (${REGISTERED.interruption_share.row})`);
console.log(`  executed under: ${executedUnder.verdict}`);
for (const name of ['n_sub', 'N_stall', 'N_idle']) {
  const r = result[name];
  console.log(`${LF}${name} — registered ${r.registered_value}, bound ${r.registered_bound}`);
  console.log(`  k = ${r.k}, at most ${r.allowed_interruptions} may be interrupted${r.point_test ? '   <- POINT TEST: k is under 1/share, so the share admits none' : ''}`);
  if (r.statistic) console.log(`  statistic min/p50/p90/max: ${Object.values(r.statistic).join(' / ')}`);
  console.log(`  returns: ${r.returns === null ? '(nothing)' : r.returns}   [${r.branch}]`);
  console.log(`  ${r.disposition}`);
}
console.log(`${LF}CENSORING — ${censoring.verdict}`);
const pg = result.post_green_firings;
console.log(`${LF}§2.3's domain: ${pg.hints_before_first_green} hint(s) before a first green, ${pg.hints_after_first_green} after one` +
  `${pg.hints_after_first_green ? `   <- ${pg.hints_after_first_green} firing(s) in ${pg.runs_with_a_post_green_hint} run(s) that §2.3's domain does not have` : ''}`);
console.log(`${LF}wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(corpus\/)/, '$1')}`);
