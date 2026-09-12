#!/usr/bin/env node
// What the pilot can and cannot say about §6.4's run_limit row.
//
//   node tools/measure-run-limit.mjs [--ledger tools/run-ledger.json] [--out corpus/run-limit.json]
//
// §2.3 fixes the order the calibration resolves in — n_sub, then N_stall, then
// N_idle against run_limit's registered CALL ceiling, then run_limit itself
// re-derived on its own resource ground with the ladder-paced bound re-checked.
// §176 settled the first three. This is the fourth step, and most of what it
// reports is what the pilot does NOT supply.
//
// WHAT §6.4's run_limit ROW REGISTERS. Three ceilings, whichever binds first:
// 60 minutes wall-clock, 2,000,000 newly supplied-or-generated tokens, 600 tool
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
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

// §6.4's registered figures, and §2.3's declared ladder step count.
const REGISTERED = {
  wall_clock_minutes: 60,
  call_ceiling: 600,
  token_ceiling: 2000000,
  n_sub: 10,
  N_idle: 30,
  n_ladder: 3,
  _rows: "§6.4's run_limit, n_sub and N_idle rows; n_ladder is the step count §2.3 declares",
};

const ledgerPath = flag('--ledger', join(ROOT, 'tools', 'run-ledger.json'));
const outPath = flag('--out', join(ROOT, 'corpus', 'run-limit.json'));
if (!existsSync(ledgerPath)) { console.error(`no ${ledgerPath}`); process.exit(2); }
const ledger = JSON.parse(readFileSync(ledgerPath, 'utf8'));
const entries = ledger.runs ?? [];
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
  // §6.4 names the quantity and not the order statistic, so a derivation that
  // reads p50 and one that reads the maximum both satisfy the row while
  // differing by a factor of several. The candidates are published rather than
  // one of them being chosen here.
  _statistic_is_unnamed: "§6.4's run_limit row names the quantity — newly supplied-or-generated tokens per call — and does not say which statistic of its distribution returns the ceiling. The candidates below all satisfy the row as written.",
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

const out = {
  _what: "§2.3's fourth resolution step: what the pilot supplies for §6.4's run_limit row. This file registers nothing — §6.4 registers, and that is a spec-side act.",
  measured_by: 'tools/measure-run-limit.mjs',
  registered: REGISTERED,
  paid_entries: paid.length,
  converging_entries: converging.length,
  ladder_paced_bound: ladderPaced,
  call_ceiling: callCeiling,
  token_ceiling: tokenCeiling,
};
writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);

console.log(`${paid.length} paid ledger entr(ies), ${converging.length} converging`);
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
console.log(`${LF}token ceiling — re-derivable from this pilot: ${tokenCeiling.rederivable ? 'yes' : 'NO'}`);
if (!tokenCeiling.rederivable) console.log(`  ${tokenCeiling.why_not}`);
console.log(`  entries naming their trace: ${withTraceKey.length} of ${paid.length}`);
if (tokenCeiling.candidates_at_the_registered_call_ceiling) {
  const c = tokenCeiling.candidates_at_the_registered_call_ceiling;
  console.log(`  and the statistic is unnamed: ${REGISTERED.call_ceiling} calls x p50 = ${c.from_p50.toLocaleString()}, x p90 = ${c.from_p90.toLocaleString()}, x max = ${c.from_max.toLocaleString()}`);
  console.log(`  against the registered ${REGISTERED.token_ceiling.toLocaleString()} — the row names no statistic, so each of these satisfies it as written`);
}
console.log(`${LF}wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(corpus\/)/, '$1')}`);
