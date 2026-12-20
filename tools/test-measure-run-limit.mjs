#!/usr/bin/env node
// The self-test of tools/measure-run-limit.mjs.
//
//   node tools/test-measure-run-limit.mjs
//
// Most of what that tool reports is an ABSENCE — the call ceiling and the
// token ceiling are not re-derivable from a pilot whose ledger carries neither
// the api/harness split nor a key naming the trace each entry paid for. An
// absence is the easiest thing in the world to report by accident: a tool that
// looked for the wrong field, or for no field at all, would say "NO" just as
// confidently. So every check below is run twice over — once on a ledger that
// lacks the record and once on a ledger that carries it — and the answer has
// to move. A verdict that cannot change is not a reading.

import {
  writeFileSync, readFileSync, mkdtempSync, mkdirSync, rmSync, existsSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const TOOL = join(HERE, 'measure-run-limit.mjs');
const work = mkdtempSync(join(tmpdir(), 'aoi-run-limit-test-'));

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

let seq = 0;
function ledger(name, runs) {
  const p = join(work, `${name}.json`);
  writeFileSync(p, JSON.stringify({ cap_usd: 25, spent_usd: 1, runs }, null, 2));
  return p;
}
// The fixtures are written against 0.8's registered figures (N_idle 30, a
// 2,000,000-token ceiling), so a case reads for 0.8 unless it names a version;
// 0.9's figures are held by the case after §237's heading.
function measure(ledgerPath, label, extra = []) {
  const out = join(work, `${label}.out.json`);
  const version = extra.includes('--version') ? [] : ['--version', '0.8'];
  const r = spawnSync(process.execPath, [TOOL, '--ledger', ledgerPath, '--out', out, ...version, ...extra], { encoding: 'utf8' });
  return {
    status: r.status,
    stdout: r.stdout ?? '',
    stderr: r.stderr ?? '',
    json: r.status === 0 && existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null,
  };
}
// Entries a minute apart, so the wall-clock estimate has something to read.
const entry = (o) => {
  seq += 1;
  return {
    at: new Date(Date.UTC(2026, 8, 12, 0, seq)).toISOString(),
    task: 't-note-list', framework: 'react', model: 'claude-haiku-4-5', driver: 'anthropic',
    calls: 10,
    input_tokens: 1000, output_tokens: 500,
    cache_read_input_tokens: 0, cache_creation_input_tokens: 0,
    cost_usd: 0.01, status: 'green',
    ...o,
  };
};

// ---- the ladder-paced bound is a function of registered values alone ----------------
{
  const m = measure(ledger('plain', [entry({}), entry({})]), 'plain');
  check(m.status === 0, 'the tool reads a ledger', `exit ${m.status}`);
  const b = m.json.ladder_paced_bound;
  check(b.at_registered_values === 400 && b.call_ceiling === 600 && b.holds === true && b.slack === 200,
    '(n_sub + n_ladder) * N_idle + n_sub = 400 holds inside the 600-call ceiling, slack 200',
    JSON.stringify(b));
}

// ---- the version a pilot is read for (0.9's Stage 1, audit §237) ----------------------
// 0.9 registers N_idle 10 and a 920,100-token ceiling, so the bound falls to
// (10 + 3) * 10 + 10 = 140 and the token candidates are set against 920,100.
{
  const m = measure(ledger('plain09', [
    entry({ input_tokens: 1000, output_tokens: 0 }),
    entry({ input_tokens: 5000, output_tokens: 0 }),
  ]), 'plain09', ['--version', '0.9']);
  const b = m.json?.ladder_paced_bound;
  check(m.status === 0 && m.json.registered?.version === '0.9' && b?.at_registered_values === 140 && b?.holds === true && b?.slack === 460,
    'read for 0.9, the ladder-paced bound is (10 + 3) * 10 + 10 = 140, slack 460 inside 600',
    `exit ${m.status}; ${JSON.stringify(b)}`);
  const c = m.json?.token_ceiling?.candidates_at_the_registered_call_ceiling;
  check(c?.registered === 920100, 'and the token candidates are set against the 920,100 0.9 registers', JSON.stringify(c));
  const bad = measure(ledger('bad09', [entry({})]), 'bad09', ['--version', '0.7']);
  check(bad.status === 2 && /no registered values for version 0.7/.test(bad.stderr),
    'a version with no registered table is refused', `exit ${bad.status}\n${bad.stderr}`);
}

// ---- the two absences, and the same ledger with the records present ------------------
{
  const without = measure(ledger('without', [entry({}), entry({})]), 'without');
  check(without.json.call_ceiling.rederivable === false
    && typeof without.json.call_ceiling.why_not === 'string',
    'without the api/harness split the call ceiling is reported not re-derivable, with the reason',
    JSON.stringify(without.json.call_ceiling.rederivable));
  check(without.json.token_ceiling.rederivable === false
    && typeof without.json.token_ceiling.why_not === 'string',
    'without a trace key the token ceiling is reported not re-derivable, with the reason',
    JSON.stringify(without.json.token_ceiling.rederivable));
  check(/re-derivable from this pilot: NO/.test(without.stdout),
    'the console says so too', without.stdout);

  // THE SAME FIXTURE, CARRYING WHAT §177 RECORDS. If the verdict did not move
  // here, the tool would be reporting an absence it never actually looks for.
  const with_ = measure(ledger('with', [
    entry({ api_ms: 20000, harness_ms: 300000, trace: 'traces/runs/pilot-p9/a.json' }),
    entry({ api_ms: 40000, harness_ms: 300000, trace: 'traces/runs/pilot-p9/b.json' }),
  ]), 'with');
  check(with_.json.call_ceiling.rederivable === true && with_.json.call_ceiling.why_not === null,
    'the verdict moves the moment the entries carry the split',
    `rederivable ${with_.json.call_ceiling.rederivable}`);
  check(with_.json.token_ceiling.rederivable === true && with_.json.token_ceiling.why_not === null,
    'and the moment they name their trace',
    `rederivable ${with_.json.token_ceiling.rederivable}`);
  // api_ms alone, never api_ms + harness_ms: 20s and 40s over 10 calls each.
  const s = with_.json.call_ceiling.api_seconds_per_call;
  check(s && s.min === 2 && s.max === 4,
    'API seconds per call are read from api_ms alone, with the harness\'s 300s left out',
    `api seconds per call: ${JSON.stringify(s)} — 32s/call would mean harness_ms was folded in`);
}

// ---- "newly supplied-or-generated" leaves cache reads out ---------------------------
{
  // Two ledgers differing only in a huge cache READ, which is neither newly
  // supplied nor generated. The token figures must not move at all.
  const a = measure(ledger('nocache', [entry({}), entry({})]), 'nocache');
  const b = measure(ledger('cache', [
    entry({ cache_read_input_tokens: 900000 }),
    entry({ cache_read_input_tokens: 900000 }),
  ]), 'cache');
  const A = JSON.stringify(a.json.token_ceiling.newly_supplied_or_generated_per_run);
  const B = JSON.stringify(b.json.token_ceiling.newly_supplied_or_generated_per_run);
  check(A === B && A !== 'null',
    'a cache read is neither newly supplied nor generated and moves no token figure',
    `without cache ${A} vs with cache ${B}`);
  // ...and cache CREATION is newly supplied, so it must move them.
  const c = measure(ledger('creation', [
    entry({ cache_creation_input_tokens: 500 }),
    entry({ cache_creation_input_tokens: 500 }),
  ]), 'creation');
  check(JSON.stringify(c.json.token_ceiling.newly_supplied_or_generated_per_run) !== A,
    'cache creation IS newly supplied and does move them',
    'cache creation changed nothing, so the two cache kinds are being treated alike');
}

// ---- the population is the converging runs ------------------------------------------
{
  const only = measure(ledger('green', [entry({}), entry({})]), 'green');
  const mixed = measure(ledger('mixed', [
    entry({}), entry({}),
    entry({ status: 'not_green', input_tokens: 999999, output_tokens: 999999 }),
  ]), 'mixed');
  check(only.json.converging_entries === 2 && mixed.json.converging_entries === 2,
    'a not-green run is outside the converging population §6.4 names',
    `converging counted ${only.json.converging_entries} and ${mixed.json.converging_entries}`);
  check(JSON.stringify(only.json.token_ceiling.newly_supplied_or_generated_per_run)
    === JSON.stringify(mixed.json.token_ceiling.newly_supplied_or_generated_per_run),
    'and its tokens do not reach the token figures',
    'a not-green run moved the converging distribution');
}

// ---- the statistic, named at 0.7 -----------------------------------------------------
// 0.6's row named the quantity and no statistic, and this file asserted that
// the read-out said so. 0.7's row names p90 for both ceilings (hole 11, closed
// at audit §186), so the read-out now says which statistic the row reads and
// still shows the others for the spread.
{
  const m = measure(ledger('spread', [
    entry({ input_tokens: 1000, output_tokens: 0 }),
    entry({ input_tokens: 5000, output_tokens: 0 }),
    entry({ input_tokens: 50000, output_tokens: 0 }),
  ]), 'spread');
  const c = m.json.token_ceiling.candidates_at_the_registered_call_ceiling;
  check(c && c.from_p50 !== c.from_max && c.from_p90 !== undefined && c.registered === 2000000,
    'p50, p90 and the maximum are all published, so the spread an unnamed statistic left stays visible',
    JSON.stringify(c));
  check(typeof m.json.token_ceiling._statistic === 'string' && /p90/.test(m.json.token_ceiling._statistic),
    'and the read-out says the row names p90 at 0.7',
    `_statistic: ${m.json.token_ceiling._statistic}`);
}

// ---- the join, actually exercised ----------------------------------------------------
//
// Every check above passes without a single trace file existing on disk, so the
// join path — the one that supplies the unit §6.4's ceiling counts — was never
// entered by this control. That is the green that means nothing was looked at,
// in the file written to catch it. These fixtures put real traces where the
// ledger says they are, and every figure below is built so that reading the
// WRONG field gives a different answer: invocations are deliberately not equal
// to API requests, so a tool dividing by `calls` lands somewhere else.
{
  const traceDir = join(ROOT, 'traces', 'runs', `test-runlimit-${process.pid}`);
  mkdirSync(traceDir, { recursive: true });
  const rel = `traces/runs/test-runlimit-${process.pid}`;
  // 10 invocations: 8 agent-emitted plus 2 submissions (§6.4's bound counts the
  // submissions in, "invocations of any kind ... plus the n_sub submissions").
  // The 0.7 fields ride on the fixture: `end` adds to run.end (stop_reason,
  // ceiling) and `knobs` to the header, so the ceiling breakdown is read off
  // a trace that carries it and a 0.6-shaped trace stays readable.
  const writeTrace = (name, end = {}, knobs = null) => {
    const ev = [];
    for (let i = 0; i < 8; i += 1) ev.push({ type: 'agent.step', tool: 'read', args_digest: 'd' });
    for (let i = 0; i < 2; i += 1) {
      ev.push({ type: 'artifact.snapshot', submission_index: i + 1, tree_hash: 'h', files: [] });
      ev.push({ type: 'exec.build', ok: true });
      ev.push({ type: 'exec.accept', submission_index: i + 1, core: [{ test_id: 'a', passed: true }], new_regressions: [], green: true });
    }
    ev.push({ type: 'run.end', status: 'green', ...end, gates: { boot: true, core: true } });
    writeFileSync(join(traceDir, name), JSON.stringify({
      run: { task: { id: 't-note-list' }, framework: { name: 'react' }, condition: { tau: 0, pull: 'clean' }, trial: 1, ...(knobs ? { knobs } : {}) },
      events: ev,
    }));
    return `${rel}/${name}`;
  };
  // calls = 5 against 10 invocations, api_ms = 20000, harness_ms = 20000,
  // tokens newly supplied = 1500. Per invocation that is 2.0s and 150 tokens;
  // per API request it would be 4.0s and 300 tokens.
  const runs = ['a.json', 'b.json'].map((n) => entry({ calls: 5, api_ms: 20000, harness_ms: 20000, trace: writeTrace(n) }));
  const m = measure(ledger('joined', runs), 'joined');
  check(m.status === 0, 'the joined fixture reads', `exit ${m.status}`);

  const a = m.json.call_ceiling.api_seconds_per_invocation;
  check(!!a && a.p50 === 2,
    'API seconds per invocation divide api_ms by the trace\'s invocations, not by API requests',
    `p50 read ${a?.p50} — 4 would mean the API-request count was used instead of the trace's invocations`);
  check(m.json.call_ceiling.harness_share_of_measured_time === 0.5,
    'the harness share is api against harness and nothing else',
    `share read ${m.json.call_ceiling.harness_share_of_measured_time}`);
  const w = m.json.call_ceiling.wall_clock_buys_invocations;
  check(!!w && w.at_p50_latency === 1800,
    'what the fixed wall-clock buys is 3600 seconds of API time over that latency',
    `at p50 the tool says ${w?.at_p50_latency}, expected 1800`);

  // "p90 and max are the same observation" is true up to n = 10 and false
  // after, and the tool printed it for every n under 20 (audit §218). Two runs
  // must draw it; eleven at distinct latencies must not, and there the two
  // figures differ.
  const SAME = /p90 and max are the same observation/;
  check(SAME.test(m.stdout), 'at two converging runs the console says p90 is the maximum, which it is', m.stdout.slice(-300));
  const eleven = Array.from({ length: 11 }, (_, i) => entry({ calls: 5, api_ms: 10000 + 1000 * i, harness_ms: 20000, trace: writeTrace(`n11-${i}.json`) }));
  const m11 = measure(ledger('eleven', eleven), 'eleven');
  const a11 = m11.json?.call_ceiling.api_seconds_per_invocation;
  check(!!a11 && a11.n === 11 && a11.p90 !== a11.max && !SAME.test(m11.stdout),
    'at eleven, p90 and max are different observations and the console does not say otherwise',
    `n ${a11?.n}, p90 ${a11?.p90}, max ${a11?.max}, sentence printed: ${SAME.test(m11.stdout)}`);

  // §7.5's agent steps row: runs aborted on run_limit by the ceiling that
  // bound. Three 0.7 traces at one set of ceilings — one stopped on the call
  // ceiling (green after its verdict, so still green), one on a fault, one on
  // nothing — beside the two 0.6-shaped ones above, which carry no field.
  const RL = { wall_clock: 60, tokens: 2000000, tool_calls: 600 };
  const KN = { n_sub: 10, N_stall: 3, N_idle: 30, run_limit: RL };
  const seven = [
    entry({ calls: 5, api_ms: 20000, harness_ms: 20000, trace: writeTrace('c.json', { stop_reason: 'run_limit', ceiling: 'tool_calls' }, KN) }),
    entry({ calls: 5, api_ms: 20000, harness_ms: 20000, trace: writeTrace('d.json', { stop_reason: 'harness_fault' }, KN) }),
    entry({ calls: 5, api_ms: 20000, harness_ms: 20000, trace: writeTrace('e.json', {}, KN) }),
  ];
  const m7 = measure(ledger('joined-0.7', [...runs, ...seven]), 'joined-0.7');
  const cb = m7.json.ceilings_that_bound;
  check(cb && cb.joined_traces_carrying_the_field === 3 && cb.stopped_on_run_limit === 1 && cb.by_ceiling.tool_calls === 1 && cb.stopped_on_harness_fault === 1,
    'the ceiling breakdown counts the 0.7 traces alone: one stopped on tool_calls, one on a fault, one on nothing',
    JSON.stringify(cb));
  check(cb && Object.keys(cb.executed_under).length === 1 && cb.executed_under[JSON.stringify(RL)] === 3,
    'and the ceilings those traces executed under are one set, read off the header',
    JSON.stringify(cb?.executed_under));
  check(m.json.ceilings_that_bound.joined_traces_carrying_the_field === 0,
    'a join over 0.6-shaped traces carries no field and says so', JSON.stringify(m.json.ceilings_that_bound));

  // THE RUNS A CEILING STOPPED WHILE CONVERGING (audit §286's decision; §319). One
  // stopped with its distance shrinking at its last submission (2 then 1), one not
  // (1 then 1), one with a single submission; each beside the candidates.
  const writeStopped = (name, distances) => {
    const ev = [];
    for (let i = 0; i < 8; i += 1) ev.push({ type: 'agent.step', tool: 'read', args_digest: 'd' });
    distances.forEach((d, i) => {
      ev.push({ type: 'artifact.snapshot', submission_index: i + 1, tree_hash: 'h', files: [] });
      ev.push({ type: 'exec.accept', submission_index: i + 1, core: [0, 1, 2].map((k) => ({ test_id: `a${k}`, passed: k >= d })), new_regressions: [], green: d === 0 });
    });
    ev.push({ type: 'run.end', status: 'aborted', stop_reason: 'run_limit', ceiling: 'tool_calls', gates: { boot: true, core: true } });
    writeFileSync(join(traceDir, name), JSON.stringify({ schema: 'aoi-trace/0.8', run: { task: { id: 't-note-list' }, framework: { name: 'react' }, condition: { tau: 0, pull: 'clean' }, trial: 1, knobs: KN }, events: ev }));
    return `${rel}/${name}`;
  };
  const stopped = [
    entry({ calls: 5, api_ms: 20000, harness_ms: 20000, status: 'aborted', trace: writeStopped('s-conv.json', [2, 1]) }),
    entry({ calls: 5, api_ms: 20000, harness_ms: 20000, status: 'aborted', trace: writeStopped('s-flat.json', [1, 1]) }),
    entry({ calls: 5, api_ms: 20000, harness_ms: 20000, status: 'aborted', trace: writeStopped('s-one.json', [2]) }),
  ];
  const ms = measure(ledger('stopped', [...runs, ...stopped]), 'stopped');
  const sc = ms.json?.stopped_while_converging;
  check(sc && sc.stopped_on_run_limit === 3 && sc.converging === 1 && sc.not_converging === 1 && sc.one_submission_or_none === 1 && sc.runs[0].trace.endsWith('s-conv.json'),
    'a run the ceiling stopped is converging where its distance shrank at its last submission; one submission is counted apart',
    JSON.stringify(sc));
  check(sc && sc.runs[0].candidate_call_ceiling === 1800 && sc.runs[0].the_candidates_would_have_let_it_go_on?.calls === true,
    'and it is published beside the candidates, read on the converging runs it is not among', JSON.stringify(sc?.runs?.[0]));

  // `--traces` keeps the entries whose trace lives under the named pilot and
  // drops the rest — including entries with no trace key, which belong to no
  // pilot a reader can show. The fixture's traces live under one directory
  // name, so a filter naming it keeps the five joined entries, and a filter
  // naming another keeps none.
  const dirName = rel.split('/').pop();
  const kept = measure(ledger('kept', [entry({}), ...runs, ...seven]), 'kept', ['--traces', dirName]);
  check(kept.json !== null, 'the filtered read-out is taken', `exit ${kept.status}: ${kept.stderr.split(String.fromCharCode(10)).slice(0, 4).join(' | ')}`);
  check(kept.json?.paid_entries === 5 && kept.json?.population.includes(dirName),
    'the filter keeps the entries whose trace lives under the named pilot, and drops one with no trace key',
    `paid ${kept.json?.paid_entries}; population ${kept.json?.population}`);
  const none = measure(ledger('none', [entry({}), ...runs, ...seven]), 'none', ['--traces', 'pilot-does-not-exist']);
  // A filter that keeps nothing leaves no population to read, and the tool
  // refuses to publish a read-out of zeros (§174's rule) rather than reporting
  // an empty pilot as measured — so the check is for the refusal.
  check(none.status === 2 && none.json === null, 'a filter naming a pilot with no entries is refused, not read as a pilot of zero runs', `exit ${none.status}: ${none.stderr.split(String.fromCharCode(10))[0]}`);

  const per = m.json.token_ceiling.newly_supplied_or_generated_per_INVOCATION;
  check(!!per && per.p50 === 150,
    'newly supplied-or-generated tokens are divided by invocations too',
    `p50 read ${per?.p50} — 300 would be the per-API-request figure`);
  const c = m.json.token_ceiling.candidates_per_invocation;
  check(!!c && c.from_p50 === 90000,
    'the candidates are the registered call ceiling times that, in the ceiling\'s own unit',
    `from_p50 read ${c?.from_p50}, expected 600 x 150`);
  // Hole 16's two readings of "that call ceiling" (audit §239): the
  // registered 600 gives 90,000; the candidate the wall-clock buys at p90
  // latency, 1800 here, gives 270,000. A tool that multiplied the registered
  // ceiling twice would print 90,000 in both places, so the figures must differ.
  const alt = c?.at_the_candidate_call_ceiling;
  check(!!alt && alt.call_ceiling === 1800 && alt.from_p90 === 270000 && c.from_p90 === 90000,
    'hole 16\'s other reading is published beside the first: the candidate call ceiling (1800) times p90, against the registered 600 times p90',
    `candidate reading ${JSON.stringify(alt)}, registered reading ${c?.from_p90}`);
  check(/hole 16's other reading/.test(m.stdout) && /1,800 x p90 = 270,000/.test(m.stdout),
    'and the console prints both readings',
    m.stdout.slice(-600));
  check(/tokens per INVOCATION/.test(m.stdout) && /API seconds per INVOCATION/.test(m.stdout),
    'and the console prints the derivation rather than only declaring it available',
    m.stdout);

  // A trace key naming a file that is not there falls back rather than throwing.
  const gone = measure(ledger('gone', [entry({ api_ms: 1000, harness_ms: 1000, trace: `${rel}/missing.json` })]), 'gone');
  check(gone.status === 0 && gone.json.token_ceiling.candidates_per_invocation === null,
    'a trace key pointing at nothing falls back to the per-request figures instead of failing',
    `exit ${gone.status}, candidates ${JSON.stringify(gone.json?.token_ceiling?.candidates_per_invocation)}`);

  try { rmSync(traceDir, { recursive: true, force: true }); } catch { /* leave it */ }
}

// ---- a ledger that cannot be read refuses -------------------------------------------
{
  const empty = measure(ledger('empty', []), 'empty');
  check(empty.status === 2, 'a ledger with no runs is refused, not summarised as zero', `exit ${empty.status}`);
  const missing = measure(join(work, 'nope.json'), 'missing');
  check(missing.status === 2, 'a ledger that does not exist is refused', `exit ${missing.status}`);
}

if (existsSync(work)) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }
console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
