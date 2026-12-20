#!/usr/bin/env node
// What the pilot can and cannot say about §6.4's run_limit row.
//
//   node tools/measure-run-limit.mjs [--ledger tools/run-ledger.json] [--out corpus/run-limit.json] [--version 0.8|0.9]
//
// §2.3 fixes the order the calibration resolves in — n_sub, then N_stall, then
// N_idle against run_limit's registered CALL ceiling, then run_limit itself
// re-derived on its own resource ground with the ladder-paced bound re-checked.
// §176 settled the first three. This is the fourth step, and most of what it
// reports is what the pilot does NOT supply.
//
// WHAT §6.4's run_limit ROW REGISTERS. Three ceilings, whichever binds first:
// 60 minutes wall-clock, 920,100 newly supplied-or-generated tokens (0.9; 2,000,000 through 0.8), 600 tool
// calls. The wall-clock is fixed now — a scheduling decision. The other two are
// "set at Stage 4 from the single-FW pilot ... the pilot observing the
// tool-latency and call-volume distributions of converging runs and returning
// what the fixed wall-clock buys at them: the call ceiling from those
// latencies, and the token ceiling from the call ceiling and the observed
// newly supplied-or-generated tokens per call".
//
// TWO THINGS THAT ROW NEEDS, AND WHY NEITHER WAS THERE.
//   (1) LATENCY, with the harness's own time taken out. The same row puts the
//       harness's evaluation outside every ceiling — "a ceiling that charged an
//       agent for the grader's work would let a framework whose build is slow
//       be aborted for it". Until §177 the harness timed nothing, so the only
//       latency recoverable from 220 ledger entries is seconds-per-call with
//       the build and the test suite inside it. That is not the quantity.
//   (2) TOKENS PER CALL, where a call is an agent invocation — the unit that
//       row's own ladder-paced bound is written in ("invocations of any kind")
//       and checks against the call ceiling. Tokens are recorded per RUN in the
//       ledger and invocations per RUN in the trace, and until §177 no ledger
//       field named the trace a run wrote. An API request is not that unit
//       either: one request can carry several tool_use blocks.
//
// This tool DETECTS both, rather than asserting them: it asks the entries
// whether they carry the timing split and the trace key, so the same file
// answers differently once runs recorded under §177 exist, with no edit.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--version', '--ledger', '--out', '--traces'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

// §6.4's registered figures, and §2.3's declared ladder step count — per
// version (0.9's Stage 1, audit §237): 0.9 registers N_idle 10 and a token
// ceiling of 920,100 where 0.8 registered 30 and 2,000,000. --version names the
// version a pilot is read for (default: the canonical one), so 0.8's read-outs
// stay reproducible.
const VALUES_BY_VERSION = {
  '0.8': { N_idle: 30, token_ceiling: 2000000 },
  '0.9': { N_idle: 10, token_ceiling: 920100 },
};
const VERSION = flag('--version', '0.9');
if (!VALUES_BY_VERSION[VERSION]) {
  console.error(`no registered values for version ${VERSION} — known: ${Object.keys(VALUES_BY_VERSION).join(', ')}`);
  process.exit(2);
}
const REGISTERED = {
  version: VERSION,
  wall_clock_minutes: 60,
  call_ceiling: 600,
  token_ceiling: VALUES_BY_VERSION[VERSION].token_ceiling,
  n_sub: 10,
  N_idle: VALUES_BY_VERSION[VERSION].N_idle,
  n_ladder: 3,
  _rows: "§6.4's run_limit, n_sub and N_idle rows; n_ladder is the step count §2.3 declares",
};

const ledgerPath = flag('--ledger', join(ROOT, 'tools', 'run-ledger.json'));
const outPath = flag('--out', join(ROOT, 'corpus', 'run-limit.json'));
if (!existsSync(ledgerPath)) { console.error(`no ${ledgerPath}`); process.exit(2); }
const ledger = JSON.parse(readFileSync(ledgerPath, 'utf8'));
// §2.3 (0.7): run_limit's ceilings are re-derived from the pilot that ran at
// the registered values, and a ledger holds every paid run of every pilot.
// `--traces pilot-p5` keeps the entries whose trace lives under that
// directory — and only entries naming a trace can be kept, an entry with no
// trace key having no pilot it can be shown to belong to.
const only = flag('--traces', null);
const entries = (ledger.runs ?? []).filter((e) => !only || (typeof e.trace === 'string' && e.trace.split(String.fromCharCode(92)).join('/').includes(`/${only}/`)));
if (!entries.length) { console.error(`no runs in ${ledgerPath}`); process.exit(2); }

const q = (xs, p) => (xs.length ? xs[Math.min(xs.length - 1, Math.floor(p * xs.length))] : null);
const dist = (xs) => {
  const s = [...xs].filter(Number.isFinite).sort((a, b) => a - b);
  return s.length ? { n: s.length, min: s[0], p50: q(s, 0.5), p90: q(s, 0.9), max: s.at(-1) } : null;
};

// §6.4's population for both ceilings is the CONVERGING runs.
const paid = entries.filter((e) => (e.calls ?? 0) > 0);
const converging = paid.filter((e) => e.status === 'green');

// ---- what the entries carry ---------------------------------------------------------
const withTiming = paid.filter((e) => Number.isFinite(e.api_ms) && Number.isFinite(e.harness_ms));
const withTraceKey = paid.filter((e) => typeof e.trace === 'string' && e.trace.length > 0);

// THE JOIN, PERFORMED. Announcing that a quantity has become derivable and not
// deriving it is the shape this file was written to catch, committed by this
// file: the first read-out after the records arrived said "re-derivable: yes"
// and went on printing the figures of the unit it had settled for. An entry
// that names its trace can be put beside the invocations that trace holds, and
// the invocation is the unit §6.4's ceiling counts — the ladder-paced bound it
// is checked against is written in "invocations of any kind ... plus the n_sub
// submissions themselves", so a submission is inside the count.
const AGENT_EMITTED = new Set(['agent.step', 'gen.edit', 'retrieval.query', 'doc.open']);
// aoi-trace/0.8 (1.1): the agent's own exec.build and exec.test and a refused call
// are invocations too; a 0.7 trace's exec.build was the harness's own build.
const AGENT_EMITTED_08 = new Set([...AGENT_EMITTED, 'exec.build', 'exec.test', 'agent.rejected']);
const joined = withTraceKey.map((e) => {
  const p = resolve(ROOT, e.trace);
  if (!existsSync(p)) return null;
  let t;
  try { t = JSON.parse(readFileSync(p, 'utf8')); } catch { return null; }
  const ev = t.events ?? [];
  const steps = t.schema === 'aoi-trace/0.8' ? AGENT_EMITTED_08 : AGENT_EMITTED;
  const invocations = ev.filter((x) => steps.has(x.type)).length
    + ev.filter((x) => x.type === 'exec.accept').length;
  // §2.2 at 0.7: the reason the harness stopped the run and, on run_limit,
  // the ceiling that bound; §2.1 at 0.7: the ceilings the run executed under.
  const end = ev.find((x) => x.type === 'run.end') ?? {};
  // CONVERGING WHEN STOPPED (the user's decision at audit §286; carry-forward's
  // instruments list): a run a ceiling stopped is converging where its green
  // distance shrank at its last submission against the one before. A run with one
  // submission has nothing to compare and is counted apart.
  const remaining = ev.filter((x) => x.type === 'exec.accept').map((x) => (x.core ?? []).filter((c) => !c.passed).length);
  const converging_when_stopped = end.stop_reason === 'run_limit' && remaining.length >= 2 ? remaining.at(-1) < remaining.at(-2) : null;
  return invocations > 0 ? { ...e, invocations, stop_reason: end.stop_reason ?? null, ceiling: end.ceiling ?? null, executed_run_limit: t.run?.knobs?.run_limit ?? null, submissions: remaining.length, converging_when_stopped } : null;
}).filter(Boolean);
const joinedConverging = joined.filter((e) => e.status === 'green');

// ---- the ladder-paced bound ---------------------------------------------------------
// (n_sub + n_ladder) · N_idle + n_sub invocations of any kind, checked against
// the call ceiling. §6.4 states the direction: the ceiling is fixed on its own
// resource ground and the bound is checked against it, never derived from it —
// reading it the other way makes the ceiling a function of N_idle and therefore
// no bound on it at all.
const bound = (REGISTERED.n_sub + REGISTERED.n_ladder) * REGISTERED.N_idle + REGISTERED.n_sub;
const ladderPaced = {
  expression: '(n_sub + n_ladder) * N_idle + n_sub',
  at_registered_values: bound,
  call_ceiling: REGISTERED.call_ceiling,
  holds: bound <= REGISTERED.call_ceiling,
  slack: REGISTERED.call_ceiling - bound,
};

// ---- the call ceiling ---------------------------------------------------------------
// Run wall-clock is estimated from consecutive `at` stamps, which is sound only
// because the pilot executes one run at a time; gaps between sessions are
// dropped rather than counted as runs. It is an estimate and is labelled one.
const durations = [];
for (let i = 1; i < entries.length; i += 1) {
  const d = (new Date(entries[i].at) - new Date(entries[i - 1].at)) / 1000;
  if (d > 0 && d < REGISTERED.wall_clock_minutes * 60) durations.push({ sec: d, calls: entries[i].calls ?? 0, status: entries[i].status });
}
const callCeiling = {
  rederivable: withTiming.length > 0,
  entries_carrying_the_split: withTiming.length,
  of_paid_entries: paid.length,
  why_not: withTiming.length > 0 ? null
    : "no entry carries api_ms and harness_ms, so the agent's time and the harness's cannot be told apart. §6.4 excludes the harness's evaluation from every ceiling, so seconds-per-call measured over the whole run is not the latency this row reads.",
  api_seconds_per_call: dist(withTiming.filter((e) => e.calls > 0).map((e) => e.api_ms / 1000 / e.calls)),
  // THE DERIVATION §6.4 ASKS FOR: what the fixed wall-clock buys at observed
  // latencies, in the unit the ceiling counts. The harness's own time is left
  // out because that row leaves it out of every ceiling — a ceiling charging an
  // agent for the grader's work would abort a framework for a slow build.
  api_seconds_per_invocation: dist(joinedConverging.map((e) => e.api_ms / 1000 / e.invocations)),
  harness_share_of_measured_time: withTiming.length
    ? Number((withTiming.reduce((n, e) => n + e.harness_ms, 0)
      / withTiming.reduce((n, e) => n + e.api_ms + e.harness_ms, 0)).toFixed(3))
    : null,
  wall_clock_buys_invocations: (() => {
    const d = dist(joinedConverging.map((e) => e.api_ms / 1000 / e.invocations));
    if (!d) return null;
    const secs = REGISTERED.wall_clock_minutes * 60;
    return {
      _what: `${REGISTERED.wall_clock_minutes} minutes of API time at the observed seconds-per-invocation of the converging runs.`,
      at_p50_latency: Math.round(secs / d.p50),
      at_p90_latency: Math.round(secs / d.p90),
      at_worst_latency: Math.round(secs / d.max),
      registered_call_ceiling: REGISTERED.call_ceiling,
    };
  })(),
  // What the pilot does hold, named for what it is rather than used.
  run_wall_clock_seconds_estimate: dist(durations.map((d) => d.sec)),
  seconds_per_call_INCLUDING_HARNESS: dist(durations.filter((d) => d.calls > 0).map((d) => d.sec / d.calls)),
  api_requests_per_run: dist(paid.map((e) => e.calls)),
  _unit_note: 'api_requests_per_run counts API requests. §6.4\'s ceiling counts agent invocations, and one request can carry several tool_use blocks, so these are different units and the second is not derivable from the ledger alone.',
};

// ---- the token ceiling --------------------------------------------------------------
// "Newly supplied-or-generated": a cache READ is neither newly supplied nor
// generated, so it is out; uncached input and cache creation are supplied and
// output is generated.
const newTokens = (e) => (e.input_tokens ?? 0) + (e.output_tokens ?? 0) + (e.cache_creation_input_tokens ?? 0);
const tokenCeiling = {
  rederivable: withTraceKey.length > 0,
  entries_naming_their_trace: withTraceKey.length,
  of_paid_entries: paid.length,
  why_not: withTraceKey.length > 0 ? null
    : 'the derivation is tokens per INVOCATION; tokens are recorded per run here and invocations per run in the trace, and no entry names the trace it paid for, so the two cannot be put side by side.',
  newly_supplied_or_generated_per_run: dist(converging.map(newTokens)),
  newly_supplied_or_generated_per_API_REQUEST: dist(converging.filter((e) => e.calls > 0).map((e) => newTokens(e) / e.calls)),
  // THE UNIT THE ROW ACTUALLY READS, available only through the join.
  newly_supplied_or_generated_per_INVOCATION: dist(joinedConverging.map((e) => newTokens(e) / e.invocations)),
  invocations_per_API_request: dist(joinedConverging.map((e) => e.invocations / e.calls)),
  candidates_per_invocation: (() => {
    const d = dist(joinedConverging.map((e) => newTokens(e) / e.invocations));
    if (!d) return null;
    return {
      _what: `the registered ${REGISTERED.call_ceiling}-invocation call ceiling times the observed newly supplied-or-generated tokens per INVOCATION — the unit §6.4's ceiling counts.`,
      from_p50: Math.round(REGISTERED.call_ceiling * d.p50),
      from_p90: Math.round(REGISTERED.call_ceiling * d.p90),
      from_max: Math.round(REGISTERED.call_ceiling * d.max),
      registered: REGISTERED.token_ceiling,
      // HOLE 16's OTHER READING, PUBLISHED BESIDE THE FIRST (audit §239). The
      // row's calibration column says "for the token ceiling that call ceiling
      // times the p90", and "that call ceiling" reads two ways: the registered
      // one (the from_* figures above) or the candidate the same sentence has
      // just derived, what the wall-clock buys at the p90 latency. On p24 the two
      // land on opposite sides of 0.9's 920,100 (899,880 against about 1.14
      // million), so which one a record applies decides the direction (iv) is
      // asked about. This tool does not choose: it prints both, and the record
      // that applies one names it. 0.9's Stage 4 record applies this one (the
      // user's decision, audit §239); the spec fixes the reading at the next
      // version, where hole 16 is carried.
      at_the_candidate_call_ceiling: (() => {
        const w = callCeiling.wall_clock_buys_invocations;
        if (!w) return null;
        return {
          _what: 'reading (A) of "that call ceiling": the call-ceiling CANDIDATE, what the wall-clock buys at the p90 latency, times the p90 tokens per invocation. The from_* figures above are reading (B), the registered call ceiling.',
          call_ceiling: w.at_p90_latency,
          from_p90: Math.round(w.at_p90_latency * d.p90),
        };
      })(),
    };
  })(),
  // §6.4 names the quantity and not the order statistic, so a derivation that
  // reads p50 and one that reads the maximum both satisfy the row while
  // differing by a factor of several. The candidates are published rather than
  // one of them being chosen here.
  _statistic: "§6.4's run_limit row at 0.7 names p90 for both ceilings: what the wall-clock buys at the p90 latency, and that ceiling times the p90 tokens per invocation, are the CANDIDATES its (iv) moves the registered ceilings to in the one direction it admits. p50 and the maximum are shown beside them for the spread an unnamed statistic left (hole 11, closed at 0.7).",
  candidates_at_the_registered_call_ceiling: (() => {
    const per = dist(converging.filter((e) => e.calls > 0).map((e) => newTokens(e) / e.calls));
    if (!per) return null;
    return {
      _unit_caveat: 'computed per API request, which is NOT the ceiling\'s unit — shown to size the spread between statistics, not as a derivation.',
      from_p50: Math.round(REGISTERED.call_ceiling * per.p50),
      from_p90: Math.round(REGISTERED.call_ceiling * per.p90),
      from_max: Math.round(REGISTERED.call_ceiling * per.max),
      registered: REGISTERED.token_ceiling,
    };
  })(),
};

// THE RUNS A CEILING STOPPED WHILE THEY WERE CONVERGING, each beside the candidates.
// The population both ceilings are derived on is the converging runs, which these
// are not — the ceiling cut them — so a candidate read on the rest can be one
// that would have cut them too. Each is published with what it had spent and the
// candidates, so a reader sees whether the candidate would have let it go on.
const stoppedWhileConverging = (() => {
  const stopped = joined.filter((e) => e.stop_reason === 'run_limit');
  const callCand = callCeiling.wall_clock_buys_invocations?.at_p90_latency ?? null;
  const tokA = tokenCeiling.candidates_per_invocation?.at_the_candidate_call_ceiling?.from_p90 ?? null;
  const tokB = tokenCeiling.candidates_per_invocation?.from_p90 ?? null;
  const runs = stopped.filter((e) => e.converging_when_stopped === true).map((e) => ({
    trace: e.trace,
    ceiling: e.ceiling,
    submissions: e.submissions,
    invocations: e.invocations,
    newly_supplied_or_generated: newTokens(e),
    api_minutes: Number.isFinite(e.api_ms) ? Number((e.api_ms / 60000).toFixed(2)) : null,
    candidate_call_ceiling: callCand,
    candidate_token_ceiling: { reading_A: tokA, reading_B: tokB },
    the_candidates_would_have_let_it_go_on: callCand === null || tokA === null ? null : { calls: e.invocations < callCand, tokens_reading_A: newTokens(e) < tokA, tokens_reading_B: tokB === null ? null : newTokens(e) < tokB },
  }));
  return {
    _what: 'runs the harness stopped on run_limit whose green distance shrank at their last submission (the user\'s decision, audit §286), each with the candidates beside it; they are outside the converging population the candidates are read on',
    stopped_on_run_limit: stopped.length,
    converging: runs.length,
    not_converging: stopped.filter((e) => e.converging_when_stopped === false).length,
    one_submission_or_none: stopped.filter((e) => e.converging_when_stopped === null).length,
    runs,
  };
})();

const out = {
  _what: "§2.3's fourth resolution step: what the pilot supplies for §6.4's run_limit row. This file registers nothing — §6.4 registers, and that is a spec-side act.",
  measured_by: 'tools/measure-run-limit.mjs',
  registered: REGISTERED,
  population: only ? `ledger entries whose trace lives under traces/runs/${only}/` : 'every paid ledger entry',
  paid_entries: paid.length,
  converging_entries: converging.length,
  ladder_paced_bound: ladderPaced,
  call_ceiling: callCeiling,
  token_ceiling: tokenCeiling,
  stopped_while_converging: stoppedWhileConverging,
  // §7.5's agent steps and unhinted phase row: the runs aborted on run_limit
  // broken down by which of the three ceilings bound — readable only from a
  // 0.7 trace, which carries the ceiling (§2.2); and, beside it, the ceilings
  // the joined runs executed under (§2.1), so a re-derivation reads the
  // population's own values and not the registered ones by assumption.
  ceilings_that_bound: (() => {
    const carrying = joined.filter((e) => e.executed_run_limit !== null);
    const limited = carrying.filter((e) => e.stop_reason === 'run_limit');
    const sets = {};
    for (const e of carrying) { const k = JSON.stringify(e.executed_run_limit); sets[k] = (sets[k] ?? 0) + 1; }
    return {
      _what: "§2.2 (0.7): of the joined runs whose trace carries the field, those the harness stopped on run_limit, by the ceiling that bound; and the run_limit values those traces executed under (§2.1).",
      joined_traces_carrying_the_field: carrying.length,
      stopped_on_run_limit: limited.length,
      by_ceiling: limited.reduce((m, e) => ({ ...m, [e.ceiling ?? 'unnamed']: (m[e.ceiling ?? 'unnamed'] ?? 0) + 1 }), {}),
      stopped_on_harness_fault: carrying.filter((e) => e.stop_reason === 'harness_fault').length,
      executed_under: sets,
    };
  })(),
};
writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);

console.log(`${paid.length} paid ledger entr(ies), ${converging.length} converging — ${out.population}`);
if (out.ceilings_that_bound.joined_traces_carrying_the_field) {
  const c = out.ceilings_that_bound;
  console.log(`  ${c.joined_traces_carrying_the_field} joined 0.7 trace(s): ${c.stopped_on_run_limit} stopped on run_limit ${JSON.stringify(c.by_ceiling)}, ${c.stopped_on_harness_fault} on harness_fault; executed under ${Object.entries(c.executed_under).map(([k, n]) => `${n}x ${k}`).join(' | ')}`);
}
{
  const c = stoppedWhileConverging;
  console.log(`  stopped on run_limit: ${c.stopped_on_run_limit} — converging when stopped ${c.converging}, not ${c.not_converging}, one submission or none ${c.one_submission_or_none}`);
  for (const r of c.runs) console.log(`    ${r.trace}: ${r.ceiling}, ${r.invocations} invocation(s), ${r.newly_supplied_or_generated.toLocaleString()} token(s); the candidates ${r.the_candidates_would_have_let_it_go_on ? JSON.stringify(r.the_candidates_would_have_let_it_go_on) : 'are not derivable here'}`);
}
console.log(`${LF}ladder-paced bound  ${ladderPaced.expression} = ${ladderPaced.at_registered_values}`);
console.log(`  against the registered call ceiling ${ladderPaced.call_ceiling}: ${ladderPaced.holds ? `holds, slack ${ladderPaced.slack}` : 'VIOLATED'}`);
console.log(`${LF}call ceiling — re-derivable from this pilot: ${callCeiling.rederivable ? 'yes' : 'NO'}`);
if (!callCeiling.rederivable) console.log(`  ${callCeiling.why_not}`);
console.log(`  entries carrying the api/harness split: ${withTiming.length} of ${paid.length}`);
if (callCeiling.run_wall_clock_seconds_estimate) {
  const w = callCeiling.run_wall_clock_seconds_estimate;
  console.log(`  run wall-clock (estimated from consecutive stamps): p50 ${w.p50.toFixed(0)}s, p90 ${w.p90.toFixed(0)}s, max ${w.max.toFixed(0)}s against a ${REGISTERED.wall_clock_minutes}-minute ceiling`);
}
if (callCeiling.seconds_per_call_INCLUDING_HARNESS) {
  const s = callCeiling.seconds_per_call_INCLUDING_HARNESS;
  console.log(`  seconds per API request WITH the build and core inside: p50 ${s.p50.toFixed(2)}, p90 ${s.p90.toFixed(2)}  <- not the latency §6.4 reads`);
}
// THE CALL CEILING'S OWN DERIVATION, UNDER THE CALL CEILING'S OWN HEADING.
// These lines first printed under the token ceiling's, because they were added
// where the old token-unit figures were printed — a latency filed under the
// wrong ceiling is a number a reader attributes to the wrong row.
if (callCeiling.api_seconds_per_invocation) {
  const a = callCeiling.api_seconds_per_invocation;
  console.log(`  API seconds per INVOCATION over ${a.n} converging run(s): p50 ${a.p50.toFixed(2)}, p90 ${a.p90.toFixed(2)}, max ${a.max.toFixed(2)}`);
  console.log(`  the harness is ${(callCeiling.harness_share_of_measured_time * 100).toFixed(0)}% of measured time and is outside every ceiling (§6.4)`);
  const w = callCeiling.wall_clock_buys_invocations;
  console.log(`  ${REGISTERED.wall_clock_minutes} min of API time buys ${w.at_p50_latency.toLocaleString()} invocations at p50 latency, ` +
    `${w.at_p90_latency.toLocaleString()} at p90, ${w.at_worst_latency.toLocaleString()} at the worst observed`);
  console.log(`  against the registered call ceiling of ${REGISTERED.call_ceiling} — ${w.at_p90_latency >= REGISTERED.call_ceiling ? 'the wall-clock buys more than the ceiling admits, so the ceiling binds first and is conservative' : 'the wall-clock buys LESS than the ceiling admits, which is the state §2.3 branches on'}`);
  console.log(`  the ladder-paced bound is ${ladderPaced.at_registered_values}, so what the wall-clock buys ${w.at_p90_latency >= ladderPaced.at_registered_values ? 'still covers the pacing' : 'does NOT cover the pacing — §2.3\'s repair applies'}`);
  // p90 is the observation at index min(n - 1, floor(0.9 n)), so it IS the
  // maximum only up to n = 10. This said so for every n under 20, and at 0.8's
  // p10, nineteen runs with p90 14.36 and max 20.94, it printed a sentence its
  // own figures refuted (audit §218).
  if (Math.min(a.n - 1, Math.floor(0.9 * a.n)) === a.n - 1) console.log(`  read on ${a.n} converging run(s): at this count p90 and max are the same observation, so the conservative figure rests on one run`);
}

console.log(`${LF}token ceiling — re-derivable from this pilot: ${tokenCeiling.rederivable ? 'yes' : 'NO'}`);
if (!tokenCeiling.rederivable) console.log(`  ${tokenCeiling.why_not}`);
console.log(`  entries naming their trace: ${withTraceKey.length} of ${paid.length}`);
if (tokenCeiling.candidates_per_invocation) {
  const c = tokenCeiling.candidates_per_invocation;
  const ipc = tokenCeiling.invocations_per_API_request;
  console.log(`  tokens per INVOCATION (the ceiling's unit; ${ipc.p50.toFixed(2)} invocations per API request at p50):`);
  console.log(`    ${REGISTERED.call_ceiling} x p50 = ${c.from_p50.toLocaleString()}, x p90 = ${c.from_p90.toLocaleString()}, x max = ${c.from_max.toLocaleString()}  against the registered ${REGISTERED.token_ceiling.toLocaleString()}`);
  console.log('    the row names p90 at 0.7 (hole 11, closed): x p90 is the candidate its direction rule moves the ceiling to; p50 and the maximum are shown for the spread');
  const a = c.at_the_candidate_call_ceiling;
  if (a) {
    console.log(`    hole 16's other reading — "that call ceiling" as the candidate the wall-clock buys at p90 latency (${a.call_ceiling.toLocaleString()}):`);
    console.log(`    ${a.call_ceiling.toLocaleString()} x p90 = ${a.from_p90.toLocaleString()}  against the registered ${REGISTERED.token_ceiling.toLocaleString()} — ${a.from_p90 > REGISTERED.token_ceiling ? 'above it' : 'at or below it'}, where the registered-ceiling reading is ${c.from_p90 > REGISTERED.token_ceiling ? 'above it' : 'at or below it'}`);
  }
} else if (tokenCeiling.candidates_at_the_registered_call_ceiling) {
  const c = tokenCeiling.candidates_at_the_registered_call_ceiling;
  console.log(`  and the statistic is unnamed: ${REGISTERED.call_ceiling} calls x p50 = ${c.from_p50.toLocaleString()}, x p90 = ${c.from_p90.toLocaleString()}, x max = ${c.from_max.toLocaleString()}`);
  console.log(`  against the registered ${REGISTERED.token_ceiling.toLocaleString()} — the row names no statistic, so each of these satisfies it as written`);
  console.log('  (computed per API REQUEST, which is not the ceiling\'s unit — no entry could be joined to its trace)');
}
console.log(`${LF}wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(corpus\/)/, '$1')}`);
