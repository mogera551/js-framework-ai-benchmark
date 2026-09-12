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
  writeFileSync, readFileSync, mkdtempSync, rmSync, existsSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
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
function measure(ledgerPath, label) {
  const out = join(work, `${label}.out.json`);
  const r = spawnSync(process.execPath, [TOOL, '--ledger', ledgerPath, '--out', out], { encoding: 'utf8' });
  return {
    status: r.status,
    stdout: r.stdout ?? '',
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

// ---- the statistic §6.4 does not name ------------------------------------------------
{
  const m = measure(ledger('spread', [
    entry({ input_tokens: 1000, output_tokens: 0 }),
    entry({ input_tokens: 5000, output_tokens: 0 }),
    entry({ input_tokens: 50000, output_tokens: 0 }),
  ]), 'spread');
  const c = m.json.token_ceiling.candidates_at_the_registered_call_ceiling;
  check(c && c.from_p50 !== c.from_max && c.registered === 2000000,
    'the candidates a row naming no statistic admits are published rather than one being chosen',
    JSON.stringify(c));
  check(typeof m.json.token_ceiling._statistic_is_unnamed === 'string',
    'and the read-out says the row names no statistic',
    'nothing recorded that the statistic is unnamed');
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
