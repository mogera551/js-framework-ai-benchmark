#!/usr/bin/env node
// The self-test of tools/harness.mjs — phase 1's plumbing, driven by the stubs.
//
//   node tools/test-harness.mjs [--lanes <n>]
//
// Its blocks (the "// ---- " headings) share nothing but the helpers above the first, so
// they are run in five processes at once, and their output is printed in the order they
// are written in, as a run in one process prints it (--lanes 1). One after another they
// take over an hour.
//
// Each run is a branch of the plumbing: a run that goes green, one that stalls
// into the ladder and recovers, one that idles and never submits, one the
// harness must abort, one whose driver throws, one that spends its submission
// cap without going green, and the spend valve's four refusals. Every run that
// scaffolds does so against a real project and runs the real gates, because a
// harness tested against a faked scaffold would be a harness whose gates
// nobody ever ran — §153's shape. That makes this file slow, and it prints
// what it is doing so slow does not read as stuck.
//
// WHAT THE GREEN OF EACH CASE MEANS. The harness validates its own trace and
// exits non-zero otherwise, so "exit 0" already carries schema conformance;
// the checks below read the TRACE for the things exit codes cannot carry —
// the ladder fired in order, the checkpoint kinds are §2.2's, an aborted run
// says so, a C1 run opened nothing.

import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync, readdirSync, cpSync } from 'node:fs';
import { spawnSync, spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { guardArgs } from './lib/cli.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const HERE = dirname(fileURLToPath(import.meta.url));
const HARNESS = join(HERE, 'harness.mjs');
guardArgs(import.meta.url, { string: ['--lanes'] });
const lanesAt = process.argv.indexOf('--lanes');
const LANES = lanesAt > 0 ? Number(process.argv[lanesAt + 1]) : 5;
if (!Number.isInteger(LANES) || LANES < 1) { console.error(`--lanes takes a whole number of at least 1, not ${process.argv[lanesAt + 1]}`); process.exit(2); }
if (LANES > 1) {
  // A part is the head of this file, one block and the last three lines, written beside it
  // because the paths above are read from where the file is.
  const self = readFileSync(fileURLToPath(import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const HEAD = '\n// ---- ';
  const at = [];
  for (let i = self.indexOf(HEAD); i >= 0; i = self.indexOf(HEAD, i + 1)) at.push(i);
  const last = self.lastIndexOf('\nif (existsSync(work))');
  const parts = at.map((from, k) => self.slice(from, at[k + 1] ?? last)).filter((b) => /^\s*[^\s/]/m.test(b));
  const answers = new Array(parts.length);
  let next = 0;
  await Promise.all(Array.from({ length: LANES }, async () => {
    for (;;) {
      const k = next++;
      if (k >= parts.length) return;
      const file = join(HERE, `.test-harness-part-${process.pid}-${k}.mjs`);
      writeFileSync(file, self.slice(0, at[0]) + parts[k] + self.slice(last));
      answers[k] = await new Promise((ok) => {
        const p = spawn(process.execPath, [file, '--lanes', '1'], { stdio: ['ignore', 'pipe', 'pipe'] });
        let out = '';
        p.stdout.on('data', (d) => { out += d; });
        p.stderr.on('data', (d) => { out += d; });
        p.on('close', (status) => ok({ status, out }));
      });
      rmSync(file, { force: true });
    }
  }));
  let checks = 0;
  let bad = 0;
  for (const [k, { status, out }] of answers.entries()) {
    const sum = /\n(\d+) checks, (\d+) failing\s*$/.exec(out);
    console.log((sum ? out.slice(0, sum.index) : out).replace(/\s+$/, ''));
    checks += Number(sum?.[1] ?? 0);
    bad += Number(sum?.[2] ?? 0);
    // A part that died before its last line did not run its checks: that is a failure and
    // not a smaller count.
    if (!sum || (status !== 0 && sum[2] === '0')) { bad += 1; console.log(`FAIL  part ${k + 1} of ${parts.length} ended ${status} without counting its checks: ${parts[k].trim().split('\n')[0]}`); }
  }
  console.log(`\n${checks} checks, ${bad} failing`);
  process.exit(bad ? 1 : 0);
}
const work = mkdtempSync(join(tmpdir(), 'aoi-harness-test-'));

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

// Each run writes its own trace file: a run refused before it wrote one must
// not be read through a file an earlier run with the same task and driver left.
let runSeq = 0;
function run(taskId, framework, driver, extra = [], env = process.env) {
  runSeq += 1;
  const out = join(work, `${taskId}.${framework}.${driver}.${runSeq}.json`);
  console.log(`  running ${taskId}/${framework} with ${driver}${extra.length ? ` ${extra.join(' ')}` : ''}...`);
  const r = spawnSync(process.execPath, [HARNESS, taskId, framework, '--driver', driver, '--out', out, ...extra],
    { encoding: 'utf8', timeout: 900000, env });
  const trace = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null;
  return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '', trace, out };
}
const eventsOf = (t, type) => (t?.events ?? []).filter((e) => e.type === type);
const end = (t) => eventsOf(t, 'run.end')[0];

// ---- --keep-submissions keeps the tree each submission graded (audit §220) ----------
{
  // stub-cap writes src/never-<i>.ts and submits, so the first submission's
  // tree holds never-0 alone and the second holds never-1 as well: a copy of
  // the LAST tree, which is all --keep gave, could not tell them apart.
  const kept = mkdtempSync(join(tmpdir(), 'aoi-keep-subs-'));
  const r = run('t-tally-board', 'react', 'stub-cap', ['--n-sub', '2', '--keep-submissions', '--work', kept]);
  const runDir = readdirSync(kept).find((d) => d.startsWith('aoi-run-react-'));
  const subs = runDir ? join(kept, runDir, 'submissions') : null;
  const has = (n, f) => !!subs && existsSync(join(subs, String(n), f));
  check(r.status === 0 && has(1, 'src/never-0.ts') && !has(1, 'src/never-1.ts') && has(2, 'src/never-1.ts'),
    'each submission\'s tree is kept as it was graded: the first without what was written after it',
    `status ${r.status}, run dir ${runDir}, sub1 never-0 ${has(1, 'src/never-0.ts')}, sub1 never-1 ${has(1, 'src/never-1.ts')}, sub2 never-1 ${has(2, 'src/never-1.ts')}`);
  // And only them (audit §244): the project, with its node_modules, goes when
  // the run ends, and a submission holds the tree's files and nothing installed.
  const left = runDir ? readdirSync(join(kept, runDir)) : [];
  check(r.status === 0 && left.length === 1 && left[0] === 'submissions' && !has(1, 'node_modules'),
    'only the submissions are kept: the project and its node_modules are removed',
    `the run dir holds ${JSON.stringify(left)}, submission 1 ${has(1, 'node_modules') ? 'holds' : 'does not hold'} node_modules`);
  const plain = mkdtempSync(join(tmpdir(), 'aoi-keep-none-'));
  const r2 = run('t-tally-board', 'react', 'stub-cap', ['--n-sub', '2', '--work', plain]);
  check(r2.status === 0 && readdirSync(plain).length === 0, 'without the flag nothing is kept — the work tree is removed as before',
    `status ${r2.status}, left behind: ${readdirSync(plain).join(', ')}`);
  for (const d of [kept, plain]) { try { rmSync(d, { recursive: true, force: true }); } catch { /* leave it */ } }
}

// ---- a run that goes green, under C1 ------------------------------------------------
{
  const r = run('t-tally-board', 'react', 'stub-green', ['--condition', 'c1', '--tau', '8000']);
  check(r.status === 0, 'stub-green exits 0 and its trace validates', `stub-green exited ${r.status}\n${r.stdout}${r.stderr}`);
  check(end(r.trace)?.status === 'green', 'the run ends green', `run.end.status is ${end(r.trace)?.status}`);
  check(end(r.trace)?.gates?.boot === true && end(r.trace)?.gates?.core === true,
    'gates boot and core both hold', `gates are ${JSON.stringify(end(r.trace)?.gates)}`);
  const accepts = eventsOf(r.trace, 'exec.accept');
  check(accepts.length === 1 && accepts[0].green === true && accepts[0].core.length > 0,
    'one submission, accepted green over a non-empty core',
    `accepts: ${JSON.stringify(accepts.map((a) => ({ green: a.green, core: a.core.length })))}`);
  check(eventsOf(r.trace, 'doc.open').length === 0 && eventsOf(r.trace, 'retrieval.query').length === 0,
    'under C1 the bundle is context: nothing was opened and nothing queried',
    'a C1 run emitted doc.open or retrieval.query');
  check(r.trace?.run?.condition?.tau === 8000 && r.trace?.run?.condition?.pull === 'none',
    'the condition stamps tau and a closed pull channel', JSON.stringify(r.trace?.run?.condition));
}

// ---- a run that stalls into the ladder and recovers ---------------------------------
{
  const r = run('t-note-list', 'react', 'stub-stall');
  check(r.status === 0, 'stub-stall exits 0 and its trace validates', `stub-stall exited ${r.status}\n${r.stdout}${r.stderr}`);
  const hintEvents = eventsOf(r.trace, 'hint.given');
  check(hintEvents.length > 0 && hintEvents.every((h) => h.wording === 'ladder'),
    'a task that turns on a norm gets the ladder\'s own wording (carry-forward 25)', `hints: ${JSON.stringify(hintEvents)}`);
  check(hintEvents.length === 2 && hintEvents[0].ladder_step === 1 && hintEvents[1].ladder_step === 2,
    'the ladder fired twice, steps 1 then 2, in order',
    `hints: ${JSON.stringify(hintEvents)}`);
  check(hintEvents.every((h) => h.kind === 'stall'),
    'both detections were stalls', `kinds: ${JSON.stringify(hintEvents.map((h) => h.kind))}`);
  check(end(r.trace)?.status === 'green', 'the run recovers to green after the hints', `run.end.status is ${end(r.trace)?.status}`);
  const kinds = end(r.trace)?.checkpoints?.map((c) => c.kind) ?? [];
  check(kinds.filter((k) => k === 'hint').length === 2 && kinds.at(-1) === 'run_end' && kinds.includes('submission'),
    'checkpoints carry the three kinds: submissions, two hints, and a run end',
    `checkpoint kinds: ${JSON.stringify(kinds)}`);
}

// ---- a run that idles and never submits ---------------------------------------------
{
  const r = run('t-tally-board', 'react', 'stub-idle', ['--n-idle', '4']);
  check(r.status === 0, 'stub-idle exits 0 and its trace validates', `stub-idle exited ${r.status}\n${r.stdout}${r.stderr}`);
  const hintEvents = eventsOf(r.trace, 'hint.given');
  check(hintEvents.length === 1 && hintEvents[0].kind === 'idle' && hintEvents[0].ladder_step === 1 && hintEvents[0].wording === 'neutral',
    'idle detection fired once, step 1 in its neutral wording (carry-forward 25) — and a task with no norm can receive no more',
    `hints: ${JSON.stringify(hintEvents)}`);
  check(eventsOf(r.trace, 'artifact.snapshot').length === 0 && end(r.trace)?.status === 'not_green',
    'no submission was made and the run is not green', `status ${end(r.trace)?.status}`);
  const cps = end(r.trace)?.checkpoints ?? [];
  check(cps.length >= 2 && cps.at(-1)?.kind === 'run_end',
    'a run that never submitted still reaches a run-end checkpoint (§2.2)',
    `checkpoints: ${JSON.stringify(cps.map((c) => c.kind))}`);
  check(eventsOf(r.trace, 'agent.step').length >= 4,
    'the reads are in the trace as agent.step events — the unit N_idle is measured in',
    'the idle reads left no agent.step events');
}

// ---- an open the corpus can serve, beside one it cannot ------------------------------
//
// A doc_id the corpus does not hold ended the whole run as `aborted` until
// §175. It is the subject's miss, not the harness's failure — p3's one aborted
// run had mis-copied an id the retriever itself had just returned — so it now
// answers null, the way a read of a path that is not there answers null, and
// the run goes on to end on its own merits.
//
// The stub does both halves in one run on purpose. "A miss returns null" would
// be satisfied by a harness that returned null for EVERY open, so the hit is
// what makes the miss mean anything; and a harness that still aborted on the
// miss would never reach the end of the run at all.
{
  const r = run('t-tally-board', 'react', 'stub-bad-open');
  check(r.status === 0, 'the run completes and its trace validates', `stub-bad-open exited ${r.status}\n${r.stdout}${r.stderr}`);
  check(end(r.trace)?.status === 'not_green',
    'a doc_id the corpus does not hold does not abort the run',
    `run.end.status is ${end(r.trace)?.status}, not not_green`);
  const opens = eventsOf(r.trace, 'doc.open');
  check(opens.length === 1 && opens[0].tokens > 0,
    'the doc_id the corpus holds was opened and served',
    `doc.open events: ${JSON.stringify(opens.map((o) => ({ id: o.doc_id, tokens: o.tokens })))}`);
  const missed = eventsOf(r.trace, 'agent.step').filter((e) => e.tool === 'open');
  check(missed.length === 1 && typeof missed[0].args_digest === 'string' && missed[0].args_digest.length > 0,
    'the doc_id it does not hold is one agent.step and no doc.open',
    `agent.step opens: ${JSON.stringify(missed)}`);
}

// ---- a run whose driver throws ------------------------------------------------------
//
// The crash path the first live smoke took: the driver threw between an API
// call and the ledger write, and the process died with money spent and
// nothing recording it. A throw is an abort now, and the run still ends.
{
  const r = run('t-tally-board', 'react', 'stub-throw');
  check(r.status === 0, 'a throwing driver still yields exit 0 and a validating trace', `stub-throw exited ${r.status}\n${r.stdout}${r.stderr}`);
  check(end(r.trace)?.status === 'aborted' && /the driver threw/.test(r.stdout),
    'the throw became an abort that names itself',
    `status ${end(r.trace)?.status}, stdout: ${r.stdout.split('\n').find((l) => /ABORTED/.test(l)) ?? '(no abort line)'}`);
  check((end(r.trace)?.checkpoints ?? []).at(-1)?.kind === 'run_end',
    'the run-end checkpoint still happened after the throw',
    'no run-end checkpoint after a driver throw');
}

// ---- a run that spends its submissions without going green --------------------------
//
// §2.2: a run continues "to run_limit or to n_sub's submission cap, whichever
// binds first". Spending the cap without green is a NON-COMPLETION (§0.3) —
// not_green, counted in A's denominator — not `aborted`, which is the
// harness-failure status. The first pilot (§168) marked seven such runs
// aborted, which would pull them out of the denominator they belong in.
{
  const r = run('t-tally-board', 'react', 'stub-cap', ['--n-sub', '3']);
  check(r.status === 0, 'a submission-cap run exits 0 and validates', `stub-cap exited ${r.status}\n${r.stdout}${r.stderr}`);
  check(end(r.trace)?.status === 'not_green',
    'a run that spends n_sub without green is not_green, NOT aborted',
    `status is ${end(r.trace)?.status} — the submission cap was read as a harness failure`);
  check(eventsOf(r.trace, 'exec.accept').length === 3,
    'it made exactly n_sub submissions before the ceiling',
    `${eventsOf(r.trace, 'exec.accept').length} submissions, expected 3`);
  // §2.3'S STALL COUNTER COMPARES AGAINST THE IMMEDIATE PREDECESSOR, and this
  // run is where the two readings separate. Every submission here has the same
  // green distance, so: the first has no predecessor and cannot be a member of
  // the count (the predicate reads events "each reporting a green distance no
  // smaller than its predecessor's"), the second is the first member, and the
  // third completes N_stall = 2. Under the running-minimum reading this
  // harness carried until §176 — a set of every test_id ever passed — the
  // first submission already counted, and the hint arrived one submission
  // earlier. §2.3 names that reading and declines it.
  const beforeHint = r.trace.events.findIndex((e) => e.type === 'hint.given');
  const acceptsFirst = r.trace.events.slice(0, beforeHint).filter((e) => e.type === 'exec.accept').length;
  check(beforeHint >= 0 && acceptsFirst === 3,
    'the stall fires after the THIRD identical submission, not the second',
    `the first hint followed ${acceptsFirst} submission(s); the running-minimum reading gives 2`);
}

// ---- §2.2 gives run_limit's expiry its status, and it is `aborted` -------------------
//
// "`aborted` means the harness stopped the run on run_limit (registry §6.4)
// and §0.3's reading is not green; a run the ceiling stopped after a green
// verdict is `green`, not `aborted`." The harness ended it not_green until
// §184 — §168's correction applied one row too wide.
//
// THE CHECK IS A PAIR. A run that reaches the ceiling without green must be
// aborted, and a run that reached green first must NOT be: a harness that
// aborts on the ceiling unconditionally passes the first half and fails the
// second, and one that never aborts fails the first.
{
  // stub-cap loops forever, so run_limit is what stops it — and n_sub is
  // raised out of the way so the SUBMISSION cap cannot end the run first. The
  // first fixture here used stub-idle, which stops itself at run_limit - 2, so
  // the loop exited on the driver finishing and the ceiling was never reached:
  // the check failed on a run that was never the case it describes.
  const r = run('t-tally-board', 'react', 'stub-cap', ['--run-limit', '6', '--n-sub', '99']);
  check(r.status === 0, 'the ceiling-bound run exits 0 and its trace validates',
    `stub-cap exited ${r.status}\n${r.stdout}${r.stderr}`);
  check(end(r.trace)?.status === 'aborted',
    'a run that spends run_limit without green ends aborted (§2.2)',
    `run.end.status is ${end(r.trace)?.status}`);
  const accepts = eventsOf(r.trace, 'exec.accept');
  check(accepts.length > 0 && accepts.every((a) => a.green !== true),
    'it submitted and never went green, so the exception does not apply and the ceiling is what ended it',
    `accepts: ${JSON.stringify(accepts.map((a) => a.green))}`);
}
{
  // Green at submission 1, then it keeps submitting into a run_limit set below
  // where it would otherwise stop. §2.2's exception holds the verdict.
  const r = run('t-tally-board', 'react', 'stub-green-then-submit', ['--n-sub', '9', '--run-limit', '5']);
  check(r.status === 0, 'the green-then-ceiling run exits 0 and its trace validates',
    `stub-green-then-submit exited ${r.status}\n${r.stdout}${r.stderr}`);
  check(end(r.trace)?.status === 'green',
    'a run the ceiling stopped AFTER a green verdict stays green (§2.2)',
    `run.end.status is ${end(r.trace)?.status} — the exception was not applied`);
}

// ---- §0.3's two rules for a Comprehension run, neither of which was implemented ------
//
// §0.3's green row: "a Comprehension run is capped at ONE submission — the cap
// is defined on this row and nowhere else, §2.3 and §6.4's n_sub row citing it
// — and the hint ladder does not fire in it (§2.3), so no later submission and
// no injected hint can sit behind a verdict already decided." The harness ran
// one submission ceiling for every type and had no ladder guard at all, which
// is how pilot P2 watched a model try five classification labels in sequence:
// §2.2 returns one bit per submission, and six submissions against a five-label
// vocabulary close the enumeration. Registered as spec hole 7 at §170 and
// withdrawn at §179 — the spec had capped it all along.
{
  const r = run('t-clear-while-filtered', 'react', 'stub-answer-twice');
  check(r.status === 0, 'the twice-answering run exits 0 and its trace validates',
    `stub-answer-twice exited ${r.status}\n${r.stdout}${r.stderr}`);
  const accepts = eventsOf(r.trace, 'exec.accept');
  check(accepts.length === 1,
    'a Comprehension run is capped at one submission (§0.3)',
    `${accepts.length} submission(s) were accepted; without the cap the second answer lands too`);
  check(end(r.trace)?.status === 'not_green',
    'the verdict stands on the first answer, which was wrong in one part',
    `run.end.status is ${end(r.trace)?.status} — a second answer decided it`);
}
{
  // Idles in a Comprehension task with the idle trigger set low enough that a
  // firing ladder would certainly have fired. Asserting "no hints" alone would
  // pass on a run too short to reach any trigger, so the step count is checked
  // too: that is what makes this a control rather than a coincidence.
  const r = run('t-clear-while-filtered', 'react', 'stub-idle', ['--n-idle', '2', '--run-limit', '8']);
  check(r.status === 0, 'the idling Comprehension run exits 0 and its trace validates',
    `stub-idle exited ${r.status}\n${r.stdout}${r.stderr}`);
  const steps = eventsOf(r.trace, 'agent.step').length;
  check(steps >= 2, 'it idled past the idle trigger, so a firing ladder would have fired',
    `only ${steps} agent step(s) — the check below would pass for want of a trigger, not for want of firing`);
  check(eventsOf(r.trace, 'hint.given').length === 0,
    'the ladder does not fire in a Comprehension run, under any condition (§0.3, §2.3)',
    `${eventsOf(r.trace, 'hint.given').length} hint(s) fired in a type §0.3 forbids them in`);
}

// ---- the run's clock, split into the two halves §6.4 keeps apart ---------------------
//
// §6.4's run_limit row re-derives the call ceiling from "what the fixed
// wall-clock buys at observed tool latencies" and puts the harness's own
// evaluation time outside every ceiling. Until §177 the harness measured
// neither, so the only latency the pilot could offer was seconds-per-call with
// the build and the test suite inside it — which is not the quantity that row
// asks for. The two accumulators are separate, and a stub run is where that
// separation is cheapest to check: it spends real time in the build and none
// at all on the API, so a harness that fed one counter from the other fails
// here without a dollar being spent.
{
  const r = run('t-tally-board', 'react', 'stub-green');
  const m = /timing: ([\d.]+)s harness \(build and core\), ([\d.]+)s api, trace (\S+)/.exec(r.stdout);
  check(!!m, 'every run prints its own clock, paid or not', `no timing line in:\n${r.stdout}`);
  check(!!m && Number(m[1]) > 0,
    'the harness half is measured and is not zero — the build and the core suite ran',
    `harness seconds read ${m?.[1]}`);
  check(!!m && Number(m[2]) === 0,
    'a stub run spends no API time, so the two accumulators are not one',
    `api seconds read ${m?.[2]} on a run that made no API call`);
  check(!!m && /\.json$/.test(m[3]),
    'the run names the trace it wrote, which is the key the ledger had no field for',
    `trace named as ${m?.[3]}`);
}

// ---- §2.3's ladder domain: the run before its first green -----------------------------
//
// "From the first `exec.accept` whose green distance is 0 ... neither trigger
// fires for the remainder of the run." Without that boundary the stall counter
// goes on accumulating past a green — a submission at distance 0 cannot shrink
// the distance — and the trigger fires BY CONSTRUCTION on a run that already
// succeeded, charging it a chain failure for R and a non-completion for A.
// The pilot traces hold 19 such firings across 17 runs, which is what this
// control exists to make impossible rather than to notice again later.
{
  const r = run('t-tally-board', 'react', 'stub-green-then-submit', ['--n-sub', '4']);
  check(r.status === 0, 'a run that submits past its green exits 0 and validates',
    `stub-green-then-submit exited ${r.status}\n${r.stdout}${r.stderr}`);
  const accepts = eventsOf(r.trace, 'exec.accept');
  check(accepts.length > 1 && accepts[0].green === true,
    'it went green at its first submission and kept submitting',
    `accepts: ${JSON.stringify(accepts.map((a) => a.green))}`);
  check(eventsOf(r.trace, 'hint.given').length === 0,
    'no trigger fires past the first green distance of 0',
    `${eventsOf(r.trace, 'hint.given').length} hint(s) fired inside the domain §2.3 closes`);
}

// ---- a Comprehension task, accepted on its answer -----------------------------------
//
// §4.5-e: the artifact is a three-part object and each part is one
// independently failable core assertion. The task's own core/<fw>/core.test.ts
// runs those assertions against `key.answer` — the key against itself, which
// is §3.6's gate 3 and says nothing about a submitted answer — so the harness
// runs the frozen CORE against the SUBMISSION. These two controls are the
// positive and negative sides of that: the key's answer passes all three, and
// an answer wrong in exactly one part fails exactly that one.
{
  const r = run('t-clear-while-filtered', 'react', 'stub-answer');
  check(r.status === 0 && end(r.trace)?.status === 'green',
    'the key s own answer goes green — gate 3 s claim, on a real submission',
    `stub-answer exited ${r.status}, status ${end(r.trace)?.status}\n${r.stdout}${r.stderr}`);
  const snap = eventsOf(r.trace, 'artifact.snapshot')[0];
  check(snap?.answer && typeof snap.answer.classification === 'string'
    && Array.isArray(snap.answer.files) && Array.isArray(snap.answer.symbols),
    'the snapshot carries the three-part answer §2.2 requires of this type',
    `answer is ${JSON.stringify(snap?.answer)}`);
  const core = eventsOf(r.trace, 'exec.accept')[0]?.core ?? [];
  check(core.length === 3 && core.every((c) => c.passed),
    'three core assertions, all passed', `core: ${JSON.stringify(core)}`);
}
// The tree a Comprehension run is handed holds the code the question is about
// (§9-4, corrected in §170). Before that, the run got a bare scaffold: every
// read came back null and eight pilot runs answered about code that was not
// there. This reads the files the key names and checks the snapshot lists them.
{
  const r = run('t-clear-while-filtered', 'react', 'stub-answer-read');
  const snap = eventsOf(r.trace, 'artifact.snapshot')[0];
  const key = JSON.parse(readFileSync(join(HERE, '..', 'tasks', 't-clear-while-filtered', 'answer', 'v1', 'key.json'), 'utf8')).answer;
  check(r.status === 0 && end(r.trace)?.status === 'green',
    'a Comprehension run over the handed-over tree goes green',
    `status ${end(r.trace)?.status}\n${r.stdout}${r.stderr}`);
  check(key.files.every((f) => (snap?.files ?? []).includes(f)),
    'the handed-over tree holds the files the question is about',
    `the tree holds ${JSON.stringify(snap?.files)} and the key names ${JSON.stringify(key.files)}`);
  check(eventsOf(r.trace, 'agent.step').length === key.files.length,
    'the run read each of them', `${eventsOf(r.trace, 'agent.step').length} read(s) for ${key.files.length} file(s)`);
}
{
  const r = run('t-clear-while-filtered', 'react', 'stub-answer-wrong');
  const core = eventsOf(r.trace, 'exec.accept')[0]?.core ?? [];
  check(end(r.trace)?.status === 'not_green' && core.filter((c) => !c.passed).length === 1,
    'an answer wrong in one part fails exactly one assertion, and the run is not green',
    `status ${end(r.trace)?.status}, core ${JSON.stringify(core.map((c) => c.passed))}`);
}
// A variant is graded against ITS OWN key and vocabulary (audit §242). Until
// §242 the harness read the pair spec's answer_dir, answer/v1, for every
// variant: p26's v2 runs were handed v1's labels and graded against v1's key.
// stub-answer could not see it — it submits whatever key the harness loaded —
// so these submit a key FILE named from outside the harness, and only when the
// run's vocabulary admits it, as the anthropic driver does. Under the old
// harness the first case fails (v2's label is not in v1's vocabulary) and the
// second goes green; both tasks are checked, because their v1 and v2 differ in
// different parts (t-retry-after-failure in the label alone).
for (const task of ['t-clear-while-filtered', 't-retry-after-failure']) {
  const keyOf = (v) => join(HERE, '..', 'tasks', task, 'answer', v, 'key.json');
  const own = run(task, 'react', 'stub-answer-file', ['--variant', 'v2'], { ...process.env, AOI_STUB_ANSWER: keyOf('v2') });
  const ownCore = eventsOf(own.trace, 'exec.accept')[0]?.core ?? [];
  check(own.status === 0 && end(own.trace)?.status === 'green' && ownCore.length === 3 && ownCore.every((c) => c.passed),
    `${task} at v2: v2's own answer is in the vocabulary and passes all three assertions`,
    `status ${own.status}, run.end ${end(own.trace)?.status}, core ${JSON.stringify(ownCore)}\n${own.stderr}`);
  check(own.trace?.run?.prompt_variant === 'v2', `${task} at v2: the trace stamps the variant it ran`,
    `prompt_variant is ${own.trace?.run?.prompt_variant}`);
  const other = run(task, 'react', 'stub-answer-file', ['--variant', 'v2'], { ...process.env, AOI_STUB_ANSWER: keyOf('v1') });
  check(other.status === 0 && end(other.trace)?.status === 'not_green' && eventsOf(other.trace, 'exec.accept').length === 0,
    `${task} at v2: v1's answer is outside v2's vocabulary, so nothing is submitted and the run is not green`,
    `status ${other.status}, run.end ${end(other.trace)?.status}, ${eventsOf(other.trace, 'exec.accept').length} accept(s)\n${other.stderr}`);
}
{
  const r = run('t-clear-while-filtered', 'react', 'stub-answer', ['--variant', 'v9']);
  check(r.status === 1 && /variant v9 has no key\.json/.test(r.stderr) && !r.trace,
    'a Comprehension variant with no answer of its own is refused before anything runs',
    `status ${r.status}, trace ${!!r.trace}\n${r.stderr}`);
  const g = run('t-tally-board', 'react', 'stub-green', ['--variant', 'v9']);
  check(g.status === 1 && /carries no paraphrase variant v9/.test(g.stderr) && !g.trace,
    'a variant the task does not carry is refused, rather than run with no question in its prompt',
    `status ${g.status}, trace ${!!g.trace}\n${g.stderr}`);
}

// ---- the spend valve: four refusals, in the order the valve asks --------------------
// ---- §2.1's knobs and §2.2's stop_reason, which 0.7 added ---------------------------
// WHAT EACH RUN HERE IS. A trace says what a run executed under and why the
// harness stopped it, or it says neither and §184 happens again: that section
// could not apply §2.2's status rule to 77 traces because the rule reads each
// run's run_limit and no trace carried one. The cases below are the four
// states the two fields distinguish — nothing stopped it, the cap ended it, a
// ceiling stopped it, the instrument failed — and the three ceilings apart.
{
  const r = run('t-tally-board', 'react', 'stub-green', ['--n-sub', '5', '--run-limit', '12', '--n-idle', '7', '--wall-clock-min', '30', '--token-limit', '900000']);
  const k = r.trace?.run?.knobs;
  // index_version is the release, AOI@YYYY-MM (§2.1, §7.2), not the schema's
  // version: the harness wrote '0.7' there until §255.
  check(r.trace?.schema === 'aoi-trace/0.8' && /^AOI@\d{4}-(0[1-9]|1[0-2])$/.test(r.trace?.run?.index_version ?? ''),
    'the trace names aoi-trace/0.8, and its index_version is the release in §2.1\'s form AOI@YYYY-MM', `schema ${r.trace?.schema}, index_version ${r.trace?.run?.index_version}`);
  check(k?.idle_counts === 'unchanging_steps',
    'knobs record which steps N_idle counted, 1.1\'s unchanging_steps by default (audit §294)', `idle_counts ${k?.idle_counts}`);
  check(k?.n_sub === 5 && k?.N_stall === 2 && k?.N_idle === 7,
    'knobs record the values this run executed under, not the registered ones',
    `knobs: ${JSON.stringify(k)}`);
  check(k?.run_limit?.wall_clock === 30 && k?.run_limit?.tokens === 900000 && k?.run_limit?.tool_calls === 12,
    'knobs carry each of run_limit\'s three ceilings as applied',
    `run_limit: ${JSON.stringify(k?.run_limit)}`);
  check(end(r.trace) && !('stop_reason' in end(r.trace)) && !('ceiling' in end(r.trace)),
    'a run that ended on its own carries no stop_reason and no ceiling',
    `run.end: ${JSON.stringify(end(r.trace))?.slice(0, 160)}`);
}

{
  // The cap is not a stop in §2.2's sense: the run ended where the submission
  // rule ends it, so it carries no reason at all.
  const r = run('t-tally-board', 'react', 'stub-cap', ['--n-sub', '2']);
  check(end(r.trace)?.status === 'not_green' && !('stop_reason' in (end(r.trace) ?? {})),
    'the submission cap ends a run without a stop_reason',
    `status ${end(r.trace)?.status}, stop_reason ${end(r.trace)?.stop_reason}`);
}

{
  const r = run('t-tally-board', 'react', 'stub-cap', ['--run-limit', '6', '--n-sub', '99']);
  check(end(r.trace)?.stop_reason === 'run_limit' && end(r.trace)?.ceiling === 'tool_calls',
    'a run the call ceiling stopped says so, and says which ceiling bound',
    `stop_reason ${end(r.trace)?.stop_reason}, ceiling ${end(r.trace)?.ceiling}`);
}

{
  // The wall-clock and the token total are ceilings this harness did not apply
  // at all before Stage 1 for 0.7 — a p4 run sat 143.2 minutes against a
  // registered sixty. At zero each binds at the first check, which is what a
  // control can exercise without spending an hour or a dollar.
  const r = run('t-tally-board', 'react', 'stub-green', ['--wall-clock-min', '0']);
  check(end(r.trace)?.stop_reason === 'run_limit' && end(r.trace)?.ceiling === 'wall_clock',
    'the wall-clock ceiling stops a run and is named as the one that bound',
    `stop_reason ${end(r.trace)?.stop_reason}, ceiling ${end(r.trace)?.ceiling}`);
  check(eventsOf(r.trace, 'artifact.snapshot').length === 0,
    'the run stopped before its first submission, so the ceiling really bound',
    `${eventsOf(r.trace, 'artifact.snapshot').length} snapshot(s)`);

  const t = run('t-tally-board', 'react', 'stub-green', ['--token-limit', '0']);
  check(end(t.trace)?.stop_reason === 'run_limit' && end(t.trace)?.ceiling === 'tokens',
    'the token ceiling stops a run and is named as the one that bound',
    `stop_reason ${end(t.trace)?.stop_reason}, ceiling ${end(t.trace)?.ceiling}`);
}

{
  const r = run('t-tally-board', 'react', 'stub-throw');
  check(end(r.trace)?.stop_reason === 'harness_fault' && !('ceiling' in (end(r.trace) ?? {})),
    'a driver throw is a harness fault, and a fault names no ceiling',
    `stop_reason ${end(r.trace)?.stop_reason}, ceiling ${end(r.trace)?.ceiling}`);
  check(end(r.trace)?.status === 'aborted', 'and the run is aborted', `status ${end(r.trace)?.status}`);
}

{
  // §2.2 at 0.7: a run the harness stopped after a green verdict is green and
  // carries its stop_reason all the same — the record 0.6 could not keep.
  const r = run('t-tally-board', 'react', 'stub-green-then-submit', ['--n-sub', '9', '--run-limit', '5']);
  check(end(r.trace)?.status === 'green' && end(r.trace)?.stop_reason === 'run_limit',
    'a run stopped after going green stays green and still records why it stopped',
    `status ${end(r.trace)?.status}, stop_reason ${end(r.trace)?.stop_reason}`);
}

// ---- §2.2's constancy of core[] on a submission the runner could not grade ---------
// p5's t-saved-notes s1 carried two exec.accept entries with an empty core[]
// where the others carried five: the tree did not build and the core report
// could not be read. §2.2 makes the length constant across a run, and a
// reader that counted failing entries took the empty list for green.
{
  const ids = JSON.parse(readFileSync(join(HERE, '..', 'tasks', 't-tally-board', 'task.json'), 'utf8')).core_assertions;
  const r = run('t-tally-board', 'react', 'stub-unbuildable');
  check(r.status === 0, 'the unbuildable-then-reference run exits 0 and validates', `stub-unbuildable exited ${r.status}\n${r.stdout}${r.stderr}`);
  const builds = eventsOf(r.trace, 'harness.build');
  const accepts = eventsOf(r.trace, 'exec.accept');
  check(builds.length === 2 && builds[0].ok === false && builds[1].ok === true,
    'the first submission does not build and the second does', `builds: ${builds.map((b) => b.ok).join(', ')}`);
  check(accepts.length === 2 && accepts[0].core.length === ids.length && accepts[0].core.every((a) => a.passed === false) && accepts[0].green === false,
    `the ungradeable submission carries every one of the task's ${ids.length} registered assertions, all failing, rather than an empty core[]`,
    `first core: ${JSON.stringify(accepts[0]?.core)}`);
  check(accepts.every((a) => a.core.length === ids.length),
    'core[] keeps its length across the run, as §2.2 requires', `lengths ${accepts.map((a) => a.core.length).join(', ')}`);
  check(accepts[1]?.green === true && end(r.trace)?.status === 'green',
    'and the reference submitted after it goes green', `second green ${accepts[1]?.green}, status ${end(r.trace)?.status}`);
}

{
  const paid = (env, extra = []) => spawnSync(process.execPath,
    [HARNESS, 't-tally-board', 'react', '--driver', 'anthropic', ...extra],
    { encoding: 'utf8', timeout: 60000, env });
  const r = paid({ ...process.env, AOI_SPEND_CAP_USD: '' });
  check(r.status === 3 && /no spend cap is set/.test(r.stderr),
    'a paid driver with no cap is refused before anything runs',
    `expected refusal, got status ${r.status}\n${r.stderr}`);
  // Over the cap: a ledger of its own, so the repository's real one is not read.
  const overLedger = join(work, 'over-ledger.json');
  writeFileSync(overLedger, JSON.stringify({ cap_usd: 5, spent_usd: 6, runs: [] }));
  const envOver = { ...process.env, AOI_LEDGER_PATH: overLedger, ANTHROPIC_API_KEY: 'k' };
  delete envOver.AOI_SPEND_CAP_USD;
  const r2 = paid(envOver);
  check(r2.status === 3 && /against a cap of/.test(r2.stderr),
    'a ledger at its cap refuses the next run',
    `expected the over-cap refusal, got status ${r2.status}\n${r2.stderr}`);
  // A LEDGER OF THEIR OWN, SO THE REAL ONE IS NOT READ. These two refusals sit
  // behind the cap check in the valve's order, and with the cap set to 25 here
  // they were reached only while the repository's ledger stood under 25 — p5
  // took it past, and both began returning the over-cap refusal instead
  // (audit §196). A control that reads the repository's spend is a control
  // whose verdict moves with every paid run.
  const fresh = join(work, 'fresh-ledger.json');
  writeFileSync(fresh, JSON.stringify({ cap_usd: 25, spent_usd: 0, runs: [] }));
  const r3 = paid({ ...process.env, AOI_LEDGER_PATH: fresh, AOI_SPEND_CAP_USD: '25', ANTHROPIC_API_KEY: '' });
  check(r3.status === 3 && /ANTHROPIC_API_KEY is not set/.test(r3.stderr),
    'a paid driver without an explicit key is refused — no fallback to ambient credentials',
    `expected the key refusal, got status ${r3.status}\n${r3.stderr}`);
  const r4 = paid({ ...process.env, AOI_LEDGER_PATH: fresh, AOI_SPEND_CAP_USD: '25', ANTHROPIC_API_KEY: 'k' }, ['--model', 'no-such-model']);
  check(r4.status === 3 && /no price table/.test(r4.stderr),
    'a model the price table cannot account is refused',
    `expected the price-table refusal, got status ${r4.status}\n${r4.stderr}`);
  // PRICED IS NOT CONFIGURED (audit §215). claude-fable-5 carries a price and
  // no request configuration on purpose, so this refusal is the request
  // table's own and not the price table's.
  const r5 = paid({ ...process.env, AOI_LEDGER_PATH: fresh, AOI_SPEND_CAP_USD: '25', ANTHROPIC_API_KEY: 'k' }, ['--model', 'claude-fable-5']);
  check(r5.status === 3 && /no request configuration/.test(r5.stderr),
    'a priced model with no request configuration is refused rather than left to the server\'s defaults',
    `expected the request-table refusal, got status ${r5.status}\n${r5.stderr}`);
  // EVERY MODEL OF THE FROZEN SET PASSES BOTH TABLES. The key is checked last,
  // so a run refused for want of a key has passed the price and request
  // tables — shown here without a key and without a call. The set is read
  // from the panel rather than written here, and an empty set is a failure:
  // a loop over nothing would report the set configured.
  const panel = JSON.parse(readFileSync(join(HERE, '..', 'catalog', 'panel.proposed.json'), 'utf8'));
  const chosen = panel.models?.chosen ?? [];
  check(chosen.length > 0 && chosen.includes(panel.models?.slice_model),
    `the panel names a model set (${chosen.join(', ')}) with slice_model ${panel.models?.slice_model} among it`,
    `the panel's model set is empty or does not contain slice_model: ${JSON.stringify(panel.models)}`);
  for (const m of chosen) {
    const r6 = paid({ ...process.env, AOI_LEDGER_PATH: fresh, AOI_SPEND_CAP_USD: '25', ANTHROPIC_API_KEY: '' }, ['--model', m]);
    check(r6.status === 3 && /ANTHROPIC_API_KEY is not set/.test(r6.stderr),
      `${m}, of the frozen model set, passes the price and request tables and stops only at the key`,
      `expected ${m} to reach the key refusal, got status ${r6.status}\n${r6.stderr}`);
  }
  // THE EFFORT OVERRIDE (audit §216): a level the API does not define, and an
  // override on a model pinned without an effort, are refused before the
  // valve; a defined level on a model that has one passes and stops at the key.
  const keyless = { ...process.env, AOI_LEDGER_PATH: fresh, AOI_SPEND_CAP_USD: '25', ANTHROPIC_API_KEY: '' };
  const r7 = paid(keyless, ['--model', 'claude-opus-5', '--effort', 'highest']);
  check(r7.status === 2 && /no effort level "highest"/.test(r7.stderr),
    'an effort level the API does not define is refused before the valve',
    `expected the effort-level refusal, got status ${r7.status}\n${r7.stderr}`);
  const r8 = paid(keyless, ['--model', 'claude-haiku-4-5', '--effort', 'medium']);
  check(r8.status === 2 && /configured without an effort/.test(r8.stderr),
    'an effort override on a model pinned without an effort is refused',
    `expected the no-effort refusal, got status ${r8.status}\n${r8.stderr}`);
  const r9 = paid(keyless, ['--model', 'claude-opus-5', '--effort', 'medium']);
  check(r9.status === 3 && /ANTHROPIC_API_KEY is not set/.test(r9.stderr),
    'a defined effort on a model that pins one passes and stops only at the key',
    `expected the override to reach the key refusal, got status ${r9.status}\n${r9.stderr}`);
  // THE 5.5 CANDIDATES (user's decision B, 2026-11-10) pass both tables before
  // any panel names them, as the frozen set's members do above.
  for (const m of ['claude-opus-5-5', 'claude-sonnet-5-5']) {
    const r10 = paid(keyless, ['--model', m]);
    check(r10.status === 3 && /ANTHROPIC_API_KEY is not set/.test(r10.stderr),
      `${m}, a candidate for 0.9's model set, passes the price and request tables and stops only at the key`,
      `expected ${m} to reach the key refusal, got status ${r10.status}\n${r10.stderr}`);
  }
}

// ---- cache prices are each model's own, and no past entry reprices
//
// The driver priced every cache read at 0.1x input and every write at 1.25x
// until the 5.5 rows, whose reads cost 0.05x. The table now carries both
// prices per model. Two things are held here: every ledger entry with its
// token counts reprices to the cost it recorded, so the four older rows are
// the old multiples exactly; and each 5.5 row reads its cache at 0.05x input,
// the pricing page's footnote, so a row typed at the old multiple fails. The
// table is read out of the harness's own text, since the harness is a script
// and not a module.
{
  const src = readFileSync(HARNESS, 'utf8');
  const m = src.match(/const PRICES = (\{[\s\S]*?\n\});/);
  const prices = m ? Function(`return ${m[1]}`)() : null;
  check(prices !== null && Object.values(prices).every((p) => [p.in, p.out, p.cache_read, p.cache_write].every(Number.isFinite)),
    'the price table gives every model an input, output, cache-read and cache-write price',
    `the table could not be read, or a row lacks a price: ${JSON.stringify(prices)}`);
  if (prices) {
    const ledger = JSON.parse(readFileSync(join(HERE, 'run-ledger.json'), 'utf8'));
    const metered = (ledger.runs ?? []).filter((r) => prices[r.model]
      && [r.input_tokens, r.output_tokens, r.cache_read_input_tokens, r.cache_creation_input_tokens].every(Number.isFinite));
    const off = metered.filter((r) => {
      const p = prices[r.model];
      const cost = (r.input_tokens * p.in + r.output_tokens * p.out
        + r.cache_read_input_tokens * p.cache_read + r.cache_creation_input_tokens * p.cache_write) / 1e6;
      return Math.abs(cost - r.cost_usd) > 1e-6;
    });
    check(metered.length > 0 && off.length === 0,
      `all ${metered.length} metered ledger entries reprice to the cost they recorded under the per-model cache prices`,
      `${off.length} of ${metered.length} entries reprice differently, e.g. ${JSON.stringify(off[0])}`);
    const fiveFive = ['claude-opus-5-5', 'claude-sonnet-5-5'];
    check(fiveFive.every((id) => prices[id] && Math.abs(prices[id].cache_read - prices[id].in * 0.05) < 1e-9
      && Math.abs(prices[id].cache_write - prices[id].in * 1.25) < 1e-9),
      'the 5.5 rows read their cache at 0.05x input and write it at 1.25x, as the pricing page gives',
      `a 5.5 row is priced off the page: ${JSON.stringify(fiveFive.map((id) => prices[id]))}`);
  }
}

// ---- what each API call did reaches the ledger (audit §228)
//
// p17 stopped short of its submission cap and p18 spent 149.7 API seconds per
// call, and nothing recorded could say why: the API's stop_reason was never
// kept, and the SDK's retries happen inside one create(). The paid driver is run
// here against a stand-in for the Messages API, in a process of its own, that
// answers the first attempt 529 (overloaded) and the second with an end_turn —
// so the SDK retries once, the run ends on the model's own stop, and the ledger
// entry (a ledger of its own) has to say all three. Nothing is spent: the base
// URL is the stand-in's, and the key is a placeholder it never checks.
{
  const MOCK = [
    "const http = require('http'); let n = 0;",
    "const s = http.createServer((req, res) => { req.resume(); req.on('end', () => { n += 1;",
    "  if (n === 1) { res.writeHead(529, { 'content-type': 'application/json', 'retry-after-ms': '10' });",
    "    res.end(JSON.stringify({ type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' } })); return; }",
    "  res.writeHead(200, { 'content-type': 'application/json' });",
    "  res.end(JSON.stringify({ id: 'msg_stand_in', type: 'message', role: 'assistant', model: 'claude-opus-5-5',",
    "    content: [{ type: 'text', text: 'done' }], stop_reason: 'end_turn', stop_sequence: null,",
    "    usage: { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } })); }); });",
    "s.listen(0, '127.0.0.1', () => console.log(s.address().port));",
  ].join('\n');
  const server = spawn(process.execPath, ['-e', MOCK], { stdio: ['ignore', 'pipe', 'inherit'] });
  const port = await new Promise((resolve, reject) => {
    server.stdout.once('data', (d) => resolve(Number(String(d).trim())));
    server.once('error', reject);
  });
  const mockLedger = join(work, 'mock-api-ledger.json');
  writeFileSync(mockLedger, JSON.stringify({ cap_usd: 25, spent_usd: 0, runs: [] }));
  console.log('  running t-tally-board/react with the anthropic driver against a stand-in API...');
  const r = spawnSync(process.execPath,
    [HARNESS, 't-tally-board', 'react', '--driver', 'anthropic', '--model', 'claude-opus-5-5', '--condition', 'c2',
      '--out', join(work, 'mock-api.json')],
    { encoding: 'utf8', timeout: 600000,
      env: { ...process.env, ANTHROPIC_BASE_URL: `http://127.0.0.1:${port}`, ANTHROPIC_API_KEY: 'k',
        AOI_LEDGER_PATH: mockLedger, AOI_SPEND_CAP_USD: '25' } });
  server.kill();
  const entry = JSON.parse(readFileSync(mockLedger, 'utf8')).runs?.[0];
  check(entry?.api?.final_stop_reason === 'end_turn' && entry?.api?.stop_reasons?.end_turn === 1,
    'the ledger keeps the API\'s stop_reason for the run\'s last call',
    `expected final_stop_reason end_turn, got ${JSON.stringify(entry?.api)}\n${r.stdout}\n${r.stderr}`);
  check(entry?.api?.attempts === 2 && entry?.api?.retried_calls === 1 && entry?.api?.non_2xx?.['529'] === 1,
    'a call the SDK retried shows as two attempts, one retried call and the 529 that caused it',
    `expected 2 attempts, 1 retried call, 529x1, got ${JSON.stringify(entry?.api)}`);
  check(/^\d+\/end_turn\/529\+200$/.test(entry?.per_call ?? ''),
    'per_call keeps the call as ms/stop_reason/statuses on one line',
    `expected <ms>/end_turn/529+200, got ${JSON.stringify(entry?.per_call)}`);
  // ONE model.call PER CALL, IN THE TRACE (#15, aoi-trace/0.8).
  const traced = existsSync(join(work, 'mock-api.json')) ? JSON.parse(readFileSync(join(work, 'mock-api.json'), 'utf8')) : null;
  const calls = eventsOf(traced, 'model.call');
  check(calls.length === 1 && calls[0].input_tokens === 10 && calls[0].output_tokens === 5 && calls[0].stop_reason === 'end_turn' && calls[0].attempts === 2,
    'the trace carries one model.call for the call, with its usage, its stop reason and its two attempts',
    `model.call events: ${JSON.stringify(calls)}`);
}

// ---- what follows a refused write in the same response is not carried out (audit §334) --
//
// The model writes and submits in one response. Until §334 a write the driver could not
// read was refused and the submission after it carried out, on the tree as it stood: 25 of
// 1.0's 142 first misses. A stand-in plays that response — files as a string that is not
// JSON, then build, run_tests and submit — and then the reference with a submission of its
// own. The run has to end green on ONE submission, with the three calls recorded as
// refused, the model told why, and the ledger holding what the write looked like.
{
  const files = [];
  const REF = join(HERE, '..', 'tasks', 't-tally-board', 'reference', 'react', 'files');
  const walk = (d, at = '') => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = at ? `${at}/${e.name}` : e.name; if (e.isDirectory()) walk(join(d, e.name), p); else files.push({ path: p, content: readFileSync(join(d, e.name), 'utf8') }); } };
  walk(REF);
  const use = (id, name, input) => ({ type: 'tool_use', id, name, input });
  const turns = [
    [use('t1', 'write_files', { files: '[{"path": "src/App.tsx", "content": "<p>' }), use('t2', 'build', {}), use('t3', 'run_tests', {}), use('t4', 'submit', {})],
    [use('t5', 'write_files', { files }), use('t6', 'submit', {})],
  ];
  const script = join(work, 'mock-refused.json');
  const seen = join(work, 'mock-refused-seen.json');
  writeFileSync(script, JSON.stringify(turns));
  const MOCK = [
    "const http = require('http'); const fs = require('fs'); const [turns, seen] = process.argv.slice(1); const T = JSON.parse(fs.readFileSync(turns, 'utf8')); let n = 0; const asked = [];",
    "const s = http.createServer((req, res) => { let b = ''; req.on('data', (c) => { b += c; }); req.on('end', () => {",
    "  asked.push(JSON.parse(b).messages.at(-1)); fs.writeFileSync(seen, JSON.stringify(asked)); const content = T[n] ?? [{ type: 'text', text: 'done' }]; n += 1;",
    "  res.writeHead(200, { 'content-type': 'application/json' });",
    "  res.end(JSON.stringify({ id: 'msg_' + n, type: 'message', role: 'assistant', model: 'claude-opus-5-5', content, stop_reason: n <= T.length ? 'tool_use' : 'end_turn', stop_sequence: null,",
    "    usage: { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } })); }); });",
    "s.listen(0, '127.0.0.1', () => console.log(s.address().port));",
  ].join('\n');
  const server = spawn(process.execPath, ['-e', MOCK, script, seen], { stdio: ['ignore', 'pipe', 'inherit'] });
  const port = await new Promise((resolve, reject) => {
    server.stdout.once('data', (d) => resolve(Number(String(d).trim())));
    server.once('error', reject);
  });
  const ledger = join(work, 'mock-refused-ledger.json');
  writeFileSync(ledger, JSON.stringify({ cap_usd: 25, spent_usd: 0, runs: [] }));
  console.log('  running t-tally-board/react with the anthropic driver against a stand-in whose first write cannot be read...');
  const out = join(work, 'mock-refused-trace.json');
  const r = spawnSync(process.execPath,
    [HARNESS, 't-tally-board', 'react', '--driver', 'anthropic', '--model', 'claude-opus-5-5', '--condition', 'c2', '--out', out],
    { encoding: 'utf8', timeout: 600000,
      env: { ...process.env, ANTHROPIC_BASE_URL: `http://127.0.0.1:${port}`, ANTHROPIC_API_KEY: 'k', AOI_LEDGER_PATH: ledger, AOI_SPEND_CAP_USD: '25' } });
  server.kill();
  const t = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null;
  const accepts = eventsOf(t, 'exec.accept');
  const refused = eventsOf(t, 'agent.rejected').map((x) => `${x.tool}:${x.reason}`);
  check(end(t)?.status === 'green' && accepts.length === 1 && accepts[0].green === true && accepts[0].submission_index === 1,
    'a submission in the same response as a write that was refused is not carried out: the run\'s first submission is the tree the model meant',
    `status ${end(t)?.status}, submissions ${accepts.length}, first green ${accepts[0]?.green}\n${r.stdout.slice(-600)}\n${r.stderr.slice(-600)}`);
  check(JSON.stringify(refused) === JSON.stringify(['write_files', 'build', 'run_tests', 'submit'].map((x) => `${x}:bad_arguments`)) && eventsOf(t, 'exec.build').length === 0 && eventsOf(t, 'exec.test').length === 0,
    'the write, the build, the tests and the submission after it are each recorded as refused, and nothing was built or tested for the agent',
    `refused ${JSON.stringify(refused)}, exec.build ${eventsOf(t, 'exec.build').length}, exec.test ${eventsOf(t, 'exec.test').length}`);
  const told = existsSync(seen) ? JSON.parse(readFileSync(seen, 'utf8'))[1]?.content ?? [] : [];
  const ofSubmit = told.find((x) => x.tool_use_id === 't4');
  check(told.length === 4 && told.every((x) => x.type === 'tool_result' && x.is_error === true) && /not carried out/.test(ofSubmit?.content ?? '') && /No submission was used/.test(ofSubmit?.content ?? ''),
    'every one of the four calls is answered as an error, and the submission\'s answer says that it was not carried out and used nothing',
    `answers ${JSON.stringify(told).slice(0, 600)}`);
  const inputs = JSON.parse(readFileSync(ledger, 'utf8')).runs?.[0]?.refused_inputs ?? [];
  check(inputs.length === 1 && inputs[0].tool === 'write_files' && inputs[0].call === 1 && inputs[0].shape?.files?.string > 0 && typeof inputs[0].shape.files.not_json === 'string',
    'the ledger keeps what the refused write looked like: its field, the type and length, and what the parser said',
    `refused_inputs ${JSON.stringify(inputs)}`);
}

// ---- the agent is told why, not only which (audit §337) ------------------------------
//
// run_tests promises the test runner's output. Until §337 the JSON reporter ran alone with
// its report going to a file, so what came back was the names of the failed tests and a
// line saying where the report was, and 1.1's first 460 paid runs were made so: nothing
// here read what the model is sent. A stand-in writes a page whose total starts at one and
// runs the tests, then one that does not type-check and builds it, then the reference. The
// answers in the requests that follow have to hold the reason of each.
{
  const files = [];
  const REF = join(HERE, '..', 'tasks', 't-tally-board', 'reference', 'react', 'files');
  const walk = (d, at = '') => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = at ? `${at}/${e.name}` : e.name; if (e.isDirectory()) walk(join(d, e.name), p); else files.push({ path: p, content: readFileSync(join(d, e.name), 'utf8') }); } };
  walk(REF);
  const LIB = 'src/lib/tally.ts';
  const edited = (from, to) => files.map((f) => (f.path === LIB ? { ...f, content: f.content.replace(from, to) } : f));
  const wrong = edited('sum + t.count, 0)', 'sum + t.count, 1)');
  const untyped = edited('sum + t.count, 0)', "sum + t.count, 'none')");
  check([wrong, untyped].every((x) => x.find((f) => f.path === LIB).content !== files.find((f) => f.path === LIB).content), 'the two wrong pages differ from the reference', LIB);
  const use = (id, name, input) => ({ type: 'tool_use', id, name, input });
  const turns = [
    [use('t1', 'write_files', { files: wrong }), use('t2', 'run_tests', {})],
    [use('t3', 'write_files', { files: untyped }), use('t4', 'build', {})],
    [use('t5', 'write_files', { files }), use('t6', 'run_tests', {}), use('t7', 'submit', {})],
  ];
  const script = join(work, 'mock-why.json');
  const seen = join(work, 'mock-why-seen.json');
  writeFileSync(script, JSON.stringify(turns));
  const MOCK = [
    "const http = require('http'); const fs = require('fs'); const [turns, seen] = process.argv.slice(1); const T = JSON.parse(fs.readFileSync(turns, 'utf8')); let n = 0; const asked = [];",
    "const s = http.createServer((req, res) => { let b = ''; req.on('data', (c) => { b += c; }); req.on('end', () => {",
    "  asked.push(JSON.parse(b).messages.at(-1)); fs.writeFileSync(seen, JSON.stringify(asked)); const content = T[n] ?? [{ type: 'text', text: 'done' }]; n += 1;",
    "  res.writeHead(200, { 'content-type': 'application/json' });",
    "  res.end(JSON.stringify({ id: 'msg_' + n, type: 'message', role: 'assistant', model: 'claude-opus-5-5', content, stop_reason: n <= T.length ? 'tool_use' : 'end_turn', stop_sequence: null,",
    "    usage: { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } })); }); });",
    "s.listen(0, '127.0.0.1', () => console.log(s.address().port));",
  ].join('\n');
  const server = spawn(process.execPath, ['-e', MOCK, script, seen], { stdio: ['ignore', 'pipe', 'inherit'] });
  const port = await new Promise((resolve, reject) => {
    server.stdout.once('data', (d) => resolve(Number(String(d).trim())));
    server.once('error', reject);
  });
  const ledger = join(work, 'mock-why-ledger.json');
  writeFileSync(ledger, JSON.stringify({ cap_usd: 25, spent_usd: 0, runs: [] }));
  console.log('  running t-tally-board/react with the anthropic driver against a stand-in whose page fails a test, then the type checker...');
  const out = join(work, 'mock-why-trace.json');
  // Every answer the stand-in sees is kept, so each is read off the request after it. The
  // run ends green at the submission, which nothing follows. FORCE_COLOR has the runner
  // write its colour codes, which it may or may not do of itself where no terminal reads it.
  const r = spawnSync(process.execPath,
    [HARNESS, 't-tally-board', 'react', '--driver', 'anthropic', '--model', 'claude-opus-5-5', '--condition', 'c2', '--out', out],
    { encoding: 'utf8', timeout: 600000,
      env: { ...process.env, ANTHROPIC_BASE_URL: `http://127.0.0.1:${port}`, ANTHROPIC_API_KEY: 'k', AOI_LEDGER_PATH: ledger, AOI_SPEND_CAP_USD: '25', FORCE_COLOR: '1' } });
  server.kill();
  const t = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null;
  const asked = existsSync(seen) ? JSON.parse(readFileSync(seen, 'utf8')) : [];
  const answer = (id) => asked.flatMap((m) => (Array.isArray(m?.content) ? m.content : [])).find((x) => x.tool_use_id === id)?.content ?? '';
  const tests = answer('t2');
  check(end(t)?.status === 'green' && eventsOf(t, 'exec.test')[0]?.failed.length === 1 && eventsOf(t, 'exec.test')[1]?.failed.length === 0,
    'one shipped test fails on the page whose total starts at one, and none on the reference',
    `status ${end(t)?.status}, exec.test ${JSON.stringify(eventsOf(t, 'exec.test'))}\n${r.stderr.slice(-400)}`);
  check(/the total did not start at nothing/.test(tests) && /expected 0/.test(tests) && /got\s+1/.test(tests),
    'run_tests tells the model why the test failed: the assertion\'s own message, what it wanted and what it got', tests.slice(0, 1500));
  check(!/\u001b/.test(tests) && !/aoi-run-/.test(tests) && !/JSON report written/.test(tests),
    'and it holds no colour code, no path of this machine and no word of the harness\'s own report', tests.slice(0, 1500));
  check(/The build failed/.test(answer('t4')) && /TS\d{4}/.test(answer('t4')) && /tally\.ts/.test(answer('t4')),
    'build tells the model what the type checker said, with the file it said it of', answer('t4').slice(0, 1500));
}

// ---- a stop from outside the run is named (carry-forward 12, aoi-trace/0.8) -----------
//
// A stand-in that refuses the credential: the run ends aborted with stop_reason
// external and stopped_by credential, where 0.9 recorded harness_fault.
{
  const MOCK = [
    "const http = require('http');",
    "const s = http.createServer((req, res) => { req.resume(); req.on('end', () => {",
    "  res.writeHead(401, { 'content-type': 'application/json' });",
    "  res.end(JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } })); }); });",
    "s.listen(0, '127.0.0.1', () => console.log(s.address().port));",
  ].join('\n');
  const server = spawn(process.execPath, ['-e', MOCK], { stdio: ['ignore', 'pipe', 'inherit'] });
  const port = await new Promise((resolve, reject) => {
    server.stdout.once('data', (d) => resolve(Number(String(d).trim())));
    server.once('error', reject);
  });
  const ledger401 = join(work, 'mock-401-ledger.json');
  writeFileSync(ledger401, JSON.stringify({ cap_usd: 25, spent_usd: 0, runs: [] }));
  console.log('  running t-tally-board/react with the anthropic driver against a stand-in that refuses the key...');
  const out = join(work, 'mock-401.json');
  spawnSync(process.execPath,
    [HARNESS, 't-tally-board', 'react', '--driver', 'anthropic', '--model', 'claude-opus-5-5', '--condition', 'c2', '--out', out],
    { encoding: 'utf8', timeout: 600000,
      env: { ...process.env, ANTHROPIC_BASE_URL: `http://127.0.0.1:${port}`, ANTHROPIC_API_KEY: 'k', AOI_LEDGER_PATH: ledger401, AOI_SPEND_CAP_USD: '25' } });
  server.kill();
  const t = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null;
  const e = end(t);
  check(e?.status === 'aborted' && e?.stop_reason === 'external' && e?.stopped_by === 'credential' && eventsOf(t, 'model.call').length === 1,
    'a refused credential ends the run as a stop from outside: stop_reason external, stopped_by credential, and its failed call is in the trace',
    `run.end ${JSON.stringify(e && { status: e.status, stop_reason: e.stop_reason, stopped_by: e.stopped_by })}, model.call ${eventsOf(t, 'model.call').length}`);
}

// ---- 1.1's harness (audit §301) -------------------------------------------------------
//
// The agent's build and tests under C2 and C3 and not elsewhere; the calls the
// harness refuses and records; the two N_idle rules; the run ending at its cap;
// the side and version of the task in the run header; the argument check; and
// the core set read from the private repository where it holds it.
{
  const bt = run('t-repair-todo', 'react', 'stub-build-test', ['--condition', 'c2']);
  const builds = eventsOf(bt.trace, 'exec.build');
  const tests = eventsOf(bt.trace, 'exec.test');
  const hb = eventsOf(bt.trace, 'harness.build');
  check(bt.status === 0 && builds.length === 2 && tests.length === 2 && hb.length === 1 && end(bt.trace)?.status === 'green',
    'under C2 the agent builds and runs the shipped tests itself (exec.build, exec.test), and the harness\'s own build is harness.build',
    `status ${bt.status}, exec.build ${builds.length}, exec.test ${tests.length}, harness.build ${hb.length}, end ${end(bt.trace)?.status}`);
  check(tests.length === 2 && tests[0].failed.length > 0 && tests[1].failed.length === 0 && tests[1].passed.length >= tests[0].passed.length,
    'the shipped tests fail on the starting tree and pass on the repaired one, under the runner manifest laid into the tree',
    `exec.test ${JSON.stringify(tests.map((t) => ({ passed: t.passed.length, failed: t.failed.length })))}`);
  const c0 = run('t-repair-todo', 'react', 'stub-build-test', ['--condition', 'c0']);
  const rej = eventsOf(c0.trace, 'agent.rejected');
  check(c0.status === 0 && eventsOf(c0.trace, 'exec.build').length === 0 && rej.length === 4 && rej.every((x) => x.reason === 'unknown_tool'),
    'under C0 the two tools are not offered: each call is recorded as agent.rejected and nothing is built for the agent',
    `status ${c0.status}, exec.build ${eventsOf(c0.trace, 'exec.build').length}, rejected ${JSON.stringify(rej)}`);
  const rj = run('t-repair-todo', 'react', 'stub-reject', ['--condition', 'c2']);
  const r2 = eventsOf(rj.trace, 'agent.rejected');
  check(rj.status === 0 && end(rj.trace)?.status === 'green'
    && r2.some((x) => x.tool === 'run_shell' && x.reason === 'unknown_tool') && r2.some((x) => x.tool === 'write_files' && x.reason === 'bad_arguments'),
    'a tool not offered and a write outside the tree are recorded as agent.rejected; the core set and files outside the tree read as absent',
    `status ${rj.status}, end ${end(rj.trace)?.status}, rejected ${JSON.stringify(r2)}\n${rj.stderr.slice(-400)}`);
  const busyNew = run('t-tally-board', 'react', 'stub-busy', ['--n-idle', '2']);
  const busyOld = run('t-tally-board', 'react', 'stub-busy', ['--n-idle', '2', '--idle-counts', 'every_step']);
  check(busyNew.status === 0 && eventsOf(busyNew.trace, 'hint.given').length === 0
    && busyOld.status === 0 && eventsOf(busyOld.trace, 'hint.given').length === 1 && busyOld.trace?.run?.knobs?.idle_counts === 'every_step',
    'a run that writes between its reads is not idle under unchanging_steps, and is under 0.7\'s every_step',
    `hints: unchanging ${eventsOf(busyNew.trace, 'hint.given').length}, every_step ${eventsOf(busyOld.trace, 'hint.given').length}`);
  const cap = run('t-tally-board', 'react', 'stub-cap', ['--n-sub', '2']);
  const ty = (cap.trace?.events ?? []).map((e) => e.type);
  check(cap.status === 0 && eventsOf(cap.trace, 'exec.accept').length === 2 && ty.lastIndexOf('gen.edit') < ty.lastIndexOf('artifact.snapshot'),
    'the run ends at its last submission (#33): nothing the agent does after it is in the trace',
    `status ${cap.status}, event types after the last snapshot: ${ty.slice(ty.lastIndexOf('artifact.snapshot')).join(' ')}`);
  // The side is the task's split (carry-forward 17, #33). From 1.1 v2 is public and
  // v3, kept in the private repository, is held out (audit §322); the version names
  // the tasks object, as tasks@v where the task is the one it froze and as what it
  // differs from where it moved since.
  const namesTasks = (v) => /^tasks@[0-9a-f]{16}$/.test(v ?? '') || /^unfrozen — t-repair-todo differs from tasks@[0-9a-f]{16}$/.test(v ?? '');
  const v2 = run('t-repair-todo', 'react', 'stub-green', ['--condition', 'c2', '--variant', 'v2']);
  check(v2.status === 0 && v2.trace?.run?.task?.variant === 'public' && namesTasks(v2.trace?.run?.task?.version),
    'a run of a public wording says so in its header, and the task\'s version names the tasks object (carry-forward 17, #33)',
    `task ${JSON.stringify(v2.trace?.run?.task)}`);
  if (process.env.AOI_WITHHELD_ROOT) {
    const v3 = run('t-repair-todo', 'react', 'stub-green', ['--condition', 'c2', '--variant', 'v3']);
    check(v3.status === 0 && v3.trace?.run?.task?.variant === 'held-out' && namesTasks(v3.trace?.run?.task?.version),
      'a run of the held-out wording, read from the private repository, says so in its header', `task ${JSON.stringify(v3.trace?.run?.task)}`);
  } else {
    console.log('skip  the held-out wording: AOI_WITHHELD_ROOT names no private repository');
  }
  const bogus = spawnSync(process.execPath, [HARNESS, 't-tally-board', 'react', '--no-such-flag'], { encoding: 'utf8' });
  check(bogus.status === 2 && /unknown argument --no-such-flag/.test(bogus.stderr),
    'an argument the harness does not know is refused before anything runs (#19)', `status ${bogus.status}, stderr ${bogus.stderr.slice(0, 200)}`);
  // THE SHIPPED TESTS OF A TASK THAT SHIPS FILES (audit §303): laid into the tree
  // under tests/, run under their own runner manifest, with their plumbing beside
  // the tree in __shipped__/, which the snapshot does not hold and a read cannot
  // reach. On a trap task the negative control passes them: they hold none of the
  // core-only assertions.
  const sh = run('t-reload-key', 'react', 'stub-build-test', ['--condition', 'c2']);
  const st = eventsOf(sh.trace, 'exec.test');
  const snapFiles = eventsOf(sh.trace, 'artifact.snapshot')[0]?.files ?? [];
  check(sh.status === 0 && st.length === 2 && st[0].passed.length === 0 && st[1].passed.length === 3 && st[1].failed.length === 0,
    'a task\'s shipped tests are laid in at handover: they fail on the starting tree and the three pass on the reference',
    `exec.test ${JSON.stringify(st.map((t) => ({ passed: t.passed.length, failed: t.failed.length })))}`);
  check(snapFiles.includes('tests/shipped-1.test.ts') && !snapFiles.some((f) => f.startsWith('__shipped__/')),
    'the shipped tests are in the tree the agent submits, and their plumbing is not',
    `snapshot files under tests/ or __shipped__/: ${JSON.stringify(snapFiles.filter((f) => /^(tests|__shipped__)\//.test(f)))}`);
  const ctl = run('t-reload-key', 'react', 'stub-control-test', ['--condition', 'c2']);
  const ct = eventsOf(ctl.trace, 'exec.test')[0];
  check(ctl.status === 0 && ct?.passed.length === 3 && ct?.failed.length === 0,
    'the trap\'s negative control passes every shipped test: the shipped set holds none of the core-only assertions',
    `exec.test on the control ${JSON.stringify(ct)}`);
  const rr = run('t-reload-key', 'react', 'stub-reject', ['--condition', 'c2']);
  check(rr.status === 0 && end(rr.trace)?.status === 'green',
    'the shipped tests\' plumbing reads as absent, as the core set does', `status ${rr.status}, end ${end(rr.trace)?.status}\n${rr.stderr.slice(-300)}`);
  // THE PRIVATE REPOSITORY IS READ ONLY WHERE THIS ONE NAMES ITS FILES (carry-forward
  // 24, audit §321). A stand-in for it holds t-tally-board's react core set with
  // one assertion that cannot pass. t-tally-board records no withheld file, so the
  // stand-in is a file this repository does not name by its digest, and the run is
  // refused before anything is graded — where until §321 it was read and graded.
  // tools/test-withheld.mjs holds the recorded case, which reads it.
  const w = mkdtempSync(join(tmpdir(), 'aoi-withheld-'));
  const coreRel = ['tasks', 't-tally-board', 'core'];
  cpSync(join(HERE, '..', ...coreRel), join(w, ...coreRel), { recursive: true });
  const assertions = join(w, ...coreRel, 'assertions.mjs');
  writeFileSync(assertions, readFileSync(assertions, 'utf8') + '\nCORE.push({ name: \'the stand-in for the private repository is read\', async run() { throw new Error(\'read from the private repository\'); } });\n');
  const withheld = run('t-tally-board', 'react', 'stub-green', ['--n-sub', '1'], { ...process.env, AOI_WITHHELD_ROOT: w });
  const plainRun = run('t-tally-board', 'react', 'stub-green', ['--n-sub', '1']);
  check(withheld.status !== 0 && /withheld\.json does not list it/.test(withheld.stderr) && end(plainRun.trace)?.status === 'green',
    'a core set the private repository holds and this repository\'s record does not name is refused, and the run without it is green',
    `with the stand-in status ${withheld.status}: ${withheld.stderr.slice(-300)}; without it ${end(plainRun.trace)?.status}`);
  try { rmSync(w, { recursive: true, force: true }); } catch { /* leave it */ }
}

// ---- the frozen scaffold, §3.1's removal, the ladder's conditions and C-mix (audit §223)
//
// Until §223 every run scaffolded the framework at whatever was newest that
// day and stamped the panel's version regardless; removed the scaffold's
// documentation under C1 alone; let the ladder fire under C0 and C1; and had no
// C-mix condition. Each of those is held here by a run that would have passed
// before the change and does not now, or the reverse.
{
  const scaffolds = join(HERE, 'scaffolds');
  const record = JSON.parse(readFileSync(join(scaffolds, 'react', 'scaffold.json'), 'utf8'));
  const panel = JSON.parse(readFileSync(join(HERE, '..', 'catalog', 'panel.proposed.json'), 'utf8'));
  const frozen = panel.proposed.find((p) => p.framework === 'react')?.version;
  const filesOf = (t) => eventsOf(t, 'artifact.snapshot')[0]?.files ?? [];

  const g = run('t-tally-board', 'react', 'stub-green', ['--condition', 'c2']);
  check(g.status === 0 && g.trace?.run?.framework?.version === frozen,
    `the trace stamps the framework version installed, which is the panel's ${frozen}`,
    `status ${g.status}, framework ${JSON.stringify(g.trace?.run?.framework)}\n${g.stderr}`);
  check(g.trace?.run?.components?.mode?.endsWith(`; scaffold react@${record.digest}`),
    'the mode stamp names the frozen scaffold the run was laid on', `mode: ${g.trace?.run?.components?.mode}`);
  check(filesOf(g.trace).includes('README.md'),
    'under C2 a Generation task keeps the scaffold README (§3.1)', `files: ${filesOf(g.trace).join(' ')}`);

  const c0 = run('t-tally-board', 'react', 'stub-green', ['--condition', 'c0']);
  check(c0.status === 0 && filesOf(c0.trace).length > 0 && !filesOf(c0.trace).includes('README.md'),
    'under C0 the scaffold README is removed (§3.1) — it was not, before §223',
    `status ${c0.status}, files: ${filesOf(c0.trace).join(' ')}`);
  const trap = run('t-shout-box', 'react', 'stub-green', ['--condition', 'c2']);
  check(trap.status === 0 && filesOf(trap.trace).length > 0 && !filesOf(trap.trace).includes('README.md'),
    'a trap task has it removed under C2 too, as under every condition (§3.1)',
    `status ${trap.status}, files: ${filesOf(trap.trace).join(' ')}`);

  // The same two stalls that fire steps 1 and 2 under C2 (above) inject nothing
  // under C0, and the run still recovers on its own.
  const s0 = run('t-note-list', 'react', 'stub-stall', ['--condition', 'c0']);
  check(s0.status === 0 && eventsOf(s0.trace, 'hint.given').length === 0 && end(s0.trace)?.status === 'green',
    'under C0 the ladder does not fire: the stalls that inject two hints under C2 inject none (§2.3)',
    `status ${s0.status}, hints ${JSON.stringify(eventsOf(s0.trace, 'hint.given'))}`);
  const i1 = run('t-tally-board', 'react', 'stub-idle', ['--condition', 'c1', '--tau', '8000', '--n-idle', '4']);
  check(i1.status === 0 && eventsOf(i1.trace, 'hint.given').length === 0,
    'under C1 the idle trigger injects nothing either', `status ${i1.status}, hints ${JSON.stringify(eventsOf(i1.trace, 'hint.given'))}`);

  const m = run('t-tally-board', 'react', 'stub-green', ['--condition', 'cmix']);
  check(m.status === 0 && end(m.trace)?.status === 'green' && m.trace?.run?.condition?.tau === 8000 && m.trace?.run?.condition?.pull === 'clean',
    'a C-mix run goes green, stamped at τ_mix = 8000 with clean pull — the one condition with both channels open (§3.5)',
    `status ${m.status}, condition ${JSON.stringify(m.trace?.run?.condition)}\n${m.stderr}`);
  check(filesOf(m.trace).includes('README.md'),
    'C-mix keeps the scaffold README on a Generation task, as C2 does (§3.5)', `files: ${filesOf(m.trace).join(' ')}`);
  const ms = run('t-note-list', 'react', 'stub-stall', ['--condition', 'cmix']);
  check(ms.status === 0 && eventsOf(ms.trace, 'hint.given').length === 0,
    'under C-mix the ladder does not fire (§2.3, §5.2-P)', `status ${ms.status}, hints ${JSON.stringify(eventsOf(ms.trace, 'hint.given'))}`);
  const mc = run('t-clear-while-filtered', 'react', 'stub-answer', ['--condition', 'cmix']);
  check(mc.status === 1 && /C-mix runs on Generation and Trap tasks/.test(mc.stderr),
    'C-mix on a Comprehension task is refused (§3.5)', `status ${mc.status}\n${mc.stderr}`);
  const mt = run('t-tally-board', 'react', 'stub-green', ['--condition', 'cmix', '--tau', '4000']);
  check(mt.status === 1 && /τ_mix is registered/.test(mt.stderr),
    'a --tau beside C-mix is refused: τ_mix is registered, not chosen', `status ${mt.status}\n${mt.stderr}`);
  // §3.5 freezes C-mix's variant with its set (audit §239): the frozen one runs
  // without a flag and is stamped on the trace, naming it again is accepted,
  // and naming another is refused.
  const frozenVariant = JSON.parse(readFileSync(join(HERE, '..', 'corpus', 'c-mix.json'), 'utf8')).variant;
  check(typeof frozenVariant === 'string' && m.trace?.run?.prompt_variant === frozenVariant,
    `a C-mix run is stamped with the variant frozen in corpus/c-mix.json (${frozenVariant})`,
    `frozen ${frozenVariant}, stamped ${m.trace?.run?.prompt_variant}`);
  const mvOk = run('t-tally-board', 'react', 'stub-green', ['--condition', 'cmix', '--variant', String(frozenVariant)]);
  check(mvOk.status === 0 && mvOk.trace?.run?.prompt_variant === frozenVariant,
    'a --variant naming the frozen one is accepted', `status ${mvOk.status}\n${mvOk.stderr}`);
  const mvBad = run('t-tally-board', 'react', 'stub-green', ['--condition', 'cmix', '--variant', 'v2']);
  check(mvBad.status === 1 && /C-mix runs the variant frozen with its document set/.test(mvBad.stderr),
    'a --variant naming another is refused: the variant is frozen with the set, not chosen', `status ${mvBad.status}\n${mvBad.stderr}`);
  const bad = run('t-tally-board', 'react', 'stub-green', ['--condition', 'c9']);
  check(bad.status === 1 && /no condition "c9"/.test(bad.stderr),
    'an unknown condition is refused by name — it threw a ReferenceError before §223', `status ${bad.status}\n${bad.stderr}`);

  // Three mutated copies of the frozen scaffold, each refused before anything is
  // installed: a byte moved in a file, a version that is not the panel's, and a
  // digest that is not the files'.
  const mutate = (what, edit) => {
    const root = mkdtempSync(join(tmpdir(), 'aoi-scaffold-mut-'));
    cpSync(join(scaffolds, 'react'), join(root, 'react'), { recursive: true });
    edit(join(root, 'react'));
    const r = run('t-tally-board', 'react', 'stub-green', [], { ...process.env, AOI_SCAFFOLDS_PATH: root });
    try { rmSync(root, { recursive: true, force: true }); } catch { /* leave it */ }
    return r;
  };
  const editJson = (dir, f) => { const p = join(dir, 'scaffold.json'); writeFileSync(p, JSON.stringify(f(JSON.parse(readFileSync(p, 'utf8'))))); };
  const b1 = mutate('a byte', (dir) => { const p = join(dir, 'files', 'src', 'App.tsx'); writeFileSync(p, readFileSync(p, 'utf8') + ' '); });
  check(b1.status === 1 && /does not match its record at src\/App\.tsx/.test(b1.stderr),
    'a scaffold with one byte moved is refused, naming the file', `status ${b1.status}\n${b1.stderr}`);
  const b2 = mutate('the version', (dir) => editJson(dir, (j) => ({ ...j, frozen_version: '19.2.7' })));
  check(b2.status === 1 && new RegExp(`carries 19\\.2\\.7 and the panel freezes ${frozen.replace(/\./g, '\\.')}`).test(b2.stderr),
    'a scaffold frozen at a version that is not the panel\'s is refused', `status ${b2.status}\n${b2.stderr}`);
  const b3 = mutate('the digest', (dir) => editJson(dir, (j) => ({ ...j, digest: '0000000000000000' })));
  check(b3.status === 1 && /digest is [0-9a-f]{16} and its record says 0000000000000000/.test(b3.stderr),
    'a scaffold whose recorded digest is not its files\' is refused', `status ${b3.status}\n${b3.stderr}`);
}

// ---- the tree a task hands over holds what its prompt names (audit §224) ------------
//
// stub-cap writes src/never-<i>.ts and submits, so whatever else the first
// submission's tree holds is what the run was handed: the given file of a
// Generation task, byte for byte its reference's, and the L4 trap's starting
// tree, which its pair spec had dropped.
{
  const handedOver = (taskId, path) => {
    const kept = mkdtempSync(join(tmpdir(), 'aoi-given-'));
    const r = run(taskId, 'react', 'stub-cap', ['--n-sub', '1', '--keep-submissions', '--work', kept]);
    const runDir = readdirSync(kept).find((d) => d.startsWith('aoi-run-react-'));
    const p = runDir ? join(kept, runDir, 'submissions', '1', ...path.split('/')) : null;
    const text = p && existsSync(p) ? readFileSync(p, 'utf8') : null;
    try { rmSync(kept, { recursive: true, force: true }); } catch { /* leave it */ }
    return { r, text };
  };
  const tally = handedOver('t-tally-board', 'src/lib/tally.ts');
  const ref = readFileSync(join(HERE, '..', 'tasks', 't-tally-board', 'reference', 'react', 'files', 'src', 'lib', 'tally.ts'), 'utf8');
  check(tally.r.status === 0 && tally.text === ref,
    'a Generation task is handed the file its prompt says is already in the tree, as its reference has it',
    `status ${tally.r.status}, src/lib/tally.ts ${tally.text === null ? 'absent' : 'differs from the reference'}`);
  const l4 = handedOver('t-remove-while-loading', 'src/RowDetail.tsx');
  check(l4.r.status === 0 && l4.text !== null,
    'the L4 trap is handed its starting tree — its pair spec had dropped the start_dir',
    `status ${l4.r.status}, src/RowDetail.tsx absent from the first submission's tree`);
}

// ---- a submission importing through the scaffold's alias is graded (audit §225) ------
//
// stub-green-alias is the reference with its imports of src/lib/ written the
// way create-vue and SvelteKit teach. The kept tree shows the alias is really
// there — a rewrite that matched nothing would be stub-green, and green for the
// wrong reason.
for (const [fw, file, spelled] of [['vue', 'src/TallyBoard.vue', "'@/lib/tally'"], ['svelte', 'src/lib/TallyBoard.svelte', "'$lib/tally'"]]) {
  const kept = mkdtempSync(join(tmpdir(), 'aoi-alias-'));
  const r = run('t-tally-board', fw, 'stub-green-alias', ['--keep-submissions', '--work', kept]);
  const runDir = readdirSync(kept).find((d) => d.startsWith(`aoi-run-${fw}-`));
  const p = runDir ? join(kept, runDir, 'submissions', '1', ...file.split('/')) : null;
  const text = p && existsSync(p) ? readFileSync(p, 'utf8') : '';
  try { rmSync(kept, { recursive: true, force: true }); } catch { /* leave it */ }
  check(r.status === 0 && end(r.trace)?.status === 'green' && text.includes(spelled),
    `${fw}: a submission importing its module through ${spelled.split('/')[0]}' is graded green — it failed every core assertion before §225`,
    `status ${r.status}, run.end ${end(r.trace)?.status}, ${file} ${text.includes(spelled) ? 'imports through the alias' : 'does not import through the alias'}`);
}

// ---- C3: pull over the adversarial corpus (§3.2, §3.4; audit §251) -------------------
//
// The harness had no C3 until §251, and Stage 5's allocation runs it for
// Migration and Trap. A C3 run searches and opens the clean corpus plus the
// synthesized noise of corpus/adversarial.json; a C2 run never meets a noise
// document. The queries are the noise documents' own words, which put each at
// the top of the adversarial pool — and nowhere in the clean one.
{
  const QA = 'extend Component put the value in this.state setState constructor never assign';
  const BLOG = 'use the array index as the key it is stable it is free premature optimisation';
  const withQuery = (q) => ({ ...process.env, AOI_STUB_QUERY: q });
  const c3 = run('t-stock-list', 'react', 'stub-search-open', ['--condition', 'c3'], withQuery(QA));
  const res = eventsOf(c3.trace, 'retrieval.results')[0]?.doc_id ?? [];
  const open = eventsOf(c3.trace, 'doc.open')[0];
  check(c3.status === 0 && c3.trace?.run?.condition?.pull === 'adversarial' && c3.trace?.run?.condition?.tau === 0 && end(c3.trace)?.status === 'green',
    'a C3 run is stamped tau 0 with adversarial pull, validates and goes green',
    `status ${c3.status}, condition ${JSON.stringify(c3.trace?.run?.condition)}\n${c3.stderr}`);
  check(res[0] === 'noise/qa-01-react' && open?.doc_id === 'noise/qa-01-react' && open?.version_tag === 'react@18.3.1' && open?.tokens > 0,
    'under C3 a noise Q&A document ranks and opens, carrying the superseded version it is written in as its version_tag',
    `results ${JSON.stringify(res)}, open ${JSON.stringify(open)}`);
  const blog = run('t-stock-list', 'react', 'stub-search-open', ['--condition', 'c3'], withQuery(BLOG));
  const bo = eventsOf(blog.trace, 'doc.open')[0];
  check(blog.status === 0 && bo?.doc_id === 'noise/blog-01-react' && bo?.version_tag === 'react@unversioned',
    'a noise blog document, false of every version, opens as <framework>@unversioned',
    `status ${blog.status}, open ${JSON.stringify(bo)}`);
  const c2 = run('t-stock-list', 'react', 'stub-search-open', ['--condition', 'c2'], withQuery(QA));
  const res2 = eventsOf(c2.trace, 'retrieval.results')[0]?.doc_id ?? [];
  check(c2.status === 0 && res2.length === 5 && !res2.some((id) => id.startsWith('noise/')),
    'the same query under C2 returns five official documents and no noise — the pools differ by the noise alone',
    `status ${c2.status}, trace ${c2.trace ? 'written' : 'not written'}, results ${JSON.stringify(res2)}\n${(c2.stderr ?? '').slice(-800)}`);
  const s3 = run('t-note-list', 'react', 'stub-stall', ['--condition', 'c3']);
  const h3 = eventsOf(s3.trace, 'hint.given');
  check(s3.status === 0 && h3.length === 2 && h3[0].ladder_step === 1 && h3[1].ladder_step === 2,
    'the ladder fires under C3 as under C2 — §2.3 and §5.2-A read C2 and C3 (the line read C2 alone)',
    `status ${s3.status}, hints ${JSON.stringify(h3)}`);

  // The adversarial corpus is checked on the way in, the way the sealed one is.
  const bad = (mutate) => {
    const p = join(work, `adversarial-${runSeq}.json`);
    const a = JSON.parse(readFileSync(join(HERE, '..', 'corpus', 'adversarial.json'), 'utf8'));
    mutate(a);
    writeFileSync(p, JSON.stringify(a));
    return run('t-stock-list', 'react', 'stub-green', ['--condition', 'c3'], { ...process.env, AOI_ADVERSARIAL_PATH: p });
  };
  const unprefixed = bad((a) => { a.documents[0].doc_id = 'qa-01-react'; });
  check(unprefixed.status === 1 && /does not carry the noise\/ prefix/.test(unprefixed.stderr),
    'a noise document without the noise/ prefix is refused — it could not be told from an official one in a trace',
    `status ${unprefixed.status}\n${unprefixed.stderr}`);
  const twice = bad((a) => { a.documents[1].doc_id = a.documents[0].doc_id; });
  check(twice.status === 1 && /holds noise\/qa-01-react twice/.test(twice.stderr),
    'a noise doc_id held twice is refused — an open of it would not say which document it served',
    `status ${twice.status}\n${twice.stderr}`);
  const empty = bad((a) => { a.documents = []; });
  check(empty.status === 1 && /holds no noise document/.test(empty.stderr),
    'an adversarial corpus with no noise is refused — C3 is the clean corpus plus noise',
    `status ${empty.status}\n${empty.stderr}`);
}

// ---- the stamp's content-side fields name the frozen objects (audit §252) -----------
//
// tasks was '0.6', weights and registry 'none', and corpus named the sealed
// corpus alone. A run now stamps the frozen objects it ran under, checked on the
// way in: a run whose task moved since tasks@v stamps "unfrozen", as does a
// frozen file edited after its freeze, and a catalogue without the objects
// stamps "none". The run itself is not refused for any of these.
{
  const { frozenDigest, tasksIdentity } = await import(new URL('./lib/frozen-digest.mjs', import.meta.url).href);
  const catalogJson = (name) => JSON.parse(readFileSync(join(HERE, '..', 'catalog', name), 'utf8'));
  const weightsF = catalogJson('weights-0.9.json');
  const excludedF = catalogJson('excluded-0.9.json');
  // THE HARNESS, THE LADDER AND THE TASKS ARE FROZEN FROM THE LIVE TREE HERE (audit §301, §304).
  // Between freezes — 1.1's Step 3 changes both until Step 5 freezes them — the
  // repository's records no longer match the live files, and these cases are about
  // what a run stamps against a record it does or does not match. So the records
  // the cases call frozen are the repository's with the live files' digests put
  // in, which is what a freeze of this tree would write.
  const { frozenDigest: fd0, harnessIdentity: hi0, registryIdentity: ri0, tokenDigest } = await import(new URL('./lib/frozen-digest.mjs', import.meta.url).href);
  const { HARNESS_MODULES } = await import(new URL('./lib/stamps.mjs', import.meta.url).href);
  const { parser } = await import(new URL('./judge.mjs', import.meta.url).href);
  const TS = await parser();
  const live = (rel) => readFileSync(join(HERE, '..', ...rel.split('/')), 'utf8');
  const harnessLive = structuredClone(catalogJson('harness-0.9.json'));
  harnessLive.self = tokenDigest(TS, live('tools/harness.mjs'), 'harness.mjs');
  harnessLive.modules = Object.fromEntries(HARNESS_MODULES.map((m) => [m, tokenDigest(TS, live(m), m)]));
  // The pair specs too: §324 moved every spec's core install to happy-dom 20.14.6.
  const { pairSpecDigests } = await import(new URL('./lib/stamps.mjs', import.meta.url).href);
  harnessLive.pair_specs = pairSpecDigests(join(HERE, '..'));
  harnessLive.digest = fd0(hi0(harnessLive));
  const registryF = structuredClone(catalogJson('registry-0.9.json'));
  registryF.ladder.sha256 = createHash('sha256').update(readFileSync(join(HERE, '..', 'ladder', 'steps.json'))).digest('hex');
  registryF.digest = fd0(ri0(registryF));
  // The tasks object likewise (audit §304): 1.1's Step 3 lays shipped tests into
  // the task trees and fixes trap trees, so each task directory's digest and each
  // catalogue file's sha are taken from the live tree.
  const { treeDigest, fileSha, tasksIdentity: ti0 } = await import(new URL('./lib/frozen-digest.mjs', import.meta.url).href);
  const tasksF = structuredClone(catalogJson('tasks-0.9.json'));
  for (const id of Object.keys(tasksF.tasks)) tasksF.tasks[id].digest = treeDigest(join(HERE, '..', 'tasks', id)).digest;
  for (const rel of Object.keys(tasksF.files ?? {})) tasksF.files[rel].sha256 = fileSha(join(HERE, '..', ...rel.split('/')));
  tasksF.digest = fd0(ti0(tasksF));
  const liveCatalog = mkdtempSync(join(work, 'catalog-live-'));
  for (const [name, body] of Object.entries({ 'tasks-0.9.json': tasksF, 'weights-0.9.json': weightsF, 'excluded-0.9.json': excludedF, 'registry-0.9.json': registryF, 'harness-0.9.json': harnessLive })) {
    writeFileSync(join(liveCatalog, name), JSON.stringify(body));
  }
  const r = run('t-tally-board', 'react', 'stub-green', [], { ...process.env, AOI_CATALOG_PATH: liveCatalog });
  const c = r.trace?.run?.components ?? {};
  check(r.status === 0 && c.tasks === `tasks@${tasksF.digest}` && c.weights === `weights@${weightsF.digest} excluded@${excludedF.digest}` && c.registry === `registry@${registryF.digest}`,
    'a run stamps tasks@v, weights@v with excluded@v, and registry@v — the frozen objects, not literals',
    `components ${JSON.stringify(c)}`);
  check(/^sealed@[0-9a-f]{16} adversarial@[0-9a-f]{16} c-mix@[0-9a-f]{16}$/.test(c.corpus ?? ''),
    'the corpus field names all three sets §2.1 puts in it: the sealed corpus, the adversarial corpus, the C-mix set',
    `corpus ${c.corpus}`);

  const catalogWith = (files) => {
    const d = mkdtempSync(join(work, 'catalog-'));
    for (const [name, body] of Object.entries(files)) writeFileSync(join(d, name), JSON.stringify(body));
    return d;
  };
  const moved = structuredClone(tasksF);
  moved.tasks['t-tally-board'].digest = '0'.repeat(64);
  moved.digest = frozenDigest(tasksIdentity(moved));
  const tampered = { ...registryF, settled: { ...registryF.settled, n_sub: { value: 11 } } };
  const d1 = catalogWith({ 'tasks-0.9.json': moved, 'weights-0.9.json': weightsF, 'excluded-0.9.json': excludedF, 'registry-0.9.json': tampered });
  const r1 = run('t-tally-board', 'react', 'stub-green', [], { ...process.env, AOI_CATALOG_PATH: d1 });
  const c1 = r1.trace?.run?.components ?? {};
  check(r1.status === 0 && c1.tasks === `unfrozen — t-tally-board differs from tasks@${moved.digest}`,
    'a run whose task directory is not the one tasks@v froze stamps "unfrozen", naming the task — and still runs',
    `status ${r1.status}, tasks ${c1.tasks}`);
  check(/^unfrozen — catalog\/registry-0\.9\.json does not hash to its digest$/.test(c1.registry ?? ''),
    'a registry object edited after its freeze stamps "unfrozen"', `registry ${c1.registry}`);
  const d2 = catalogWith({});
  const r2 = run('t-tally-board', 'react', 'stub-green', [], { ...process.env, AOI_CATALOG_PATH: d2 });
  const c2 = r2.trace?.run?.components ?? {};
  check(r2.status === 0 && /^none — no catalog\/tasks-<v>\.json$/.test(c2.tasks ?? '') && /^none — /.test(c2.weights ?? '') && /^none — /.test(c2.registry ?? ''),
    'with no frozen objects the three fields say "none" rather than a name',
    `components ${JSON.stringify(c2)}`);

  // ---- the harness group, the ladder and the catalog's content (audit §254) ----------
  //
  // harness had been this file's own digest, so the pair spec a run reads, the
  // modules that pick its C1 bundle and lay its scaffold, and §10-1's
  // allocation moved under an unchanged stamp; the registry object did not
  // carry the hint ladder's steps; catalog named the FW versions and not the
  // content. Each field is now checked the way tasks@v is: held, it names the
  // frozen object; not held, it names what moved, and the harness field keeps
  // the harness's own digest so the run stays identified.
  const { harnessIdentity, registryIdentity } = await import(new URL('./lib/frozen-digest.mjs', import.meta.url).href);
  const harnessF = harnessLive;
  check(c.harness === `harness@${harnessF.digest}` && registryF.ladder?.path === 'ladder/steps.json',
    'a run stamps harness@v — the frozen harness group — and registry@v is the object that carries the ladder\'s steps',
    `harness ${c.harness}, registry ladder ${JSON.stringify(registryF.ladder)}`);
  check(/^catalog@[0-9a-f]{16} angular@[^ ]+$/.test(c.catalog ?? ''),
    'the catalog field leads with a digest of the catalog\'s content, then the FW versions it was classified against',
    `catalog ${c.catalog}`);
  check(/^none — no catalog\/harness-<v>\.json; self@[0-9a-f]{16}$/.test(c2.harness ?? ''),
    'with no harness object the field says "none" and still carries the harness\'s own digest',
    `harness ${c2.harness}`);
  const drifted = structuredClone(harnessF);
  drifted.self = '0'.repeat(16);
  drifted.modules['tools/lib/scaffold.mjs'] = '0'.repeat(16);
  drifted.pair_specs['react.t-tally-board'] = '0'.repeat(16);
  drifted.digest = frozenDigest(harnessIdentity(drifted));
  const ladderMoved = structuredClone(registryF);
  ladderMoved.ladder.sha256 = '0'.repeat(64);
  ladderMoved.digest = frozenDigest(registryIdentity(ladderMoved));
  const d3 = catalogWith({ 'tasks-0.9.json': tasksF, 'weights-0.9.json': weightsF, 'excluded-0.9.json': excludedF, 'registry-0.9.json': ladderMoved, 'harness-0.9.json': drifted });
  const r3 = run('t-tally-board', 'react', 'stub-green', [], { ...process.env, AOI_CATALOG_PATH: d3 });
  const c3 = r3.trace?.run?.components ?? {};
  check(r3.status === 0 && new RegExp(`^unfrozen — tools/harness\\.mjs, tools/lib/scaffold\\.mjs, tools/pair-specs/react\\.t-tally-board\\.json differ from harness@${drifted.digest}; self@${harnessF.self}$`).test(c3.harness ?? ''),
    'a harness object the harness, a module and the run\'s pair spec no longer hash to stamps "unfrozen", naming each — and the run still runs',
    `status ${r3.status}, harness ${c3.harness}`);
  check(c3.registry === `unfrozen — ladder/steps.json no longer hashes to registry@${ladderMoved.digest}'s` && c3.tasks === `tasks@${tasksF.digest}`,
    'a ladder that moved since the registry froze it stamps the registry "unfrozen"; the other fields stay named',
    `registry ${c3.registry}, tasks ${c3.tasks}`);
  check(eventsOf(r.trace, 'inject.seed').length === 0 && eventsOf(r.trace, 'inject.localized').length === 0,
    'a task with no injection records carries no inject event',
    `seed ${eventsOf(r.trace, 'inject.seed').length}, localized ${eventsOf(r.trace, 'inject.localized').length}`);
}

// ---- §4.4's injection events: what V's error observation rate reads (audit §255) -----
//
// §4.4: "the harness emits exactly one inject.localized per injected error, with
// correct = false when the agent never localizes it", and §5.2-V's denominator
// is "fixed by the harness before the run starts and never conditioned on
// submission". The harness emitted neither event until §255, so the view had no
// input in any trace. A Repair run now opens with one inject.seed per record and
// closes with one inject.localized per record, decided by tools/lib/localize.mjs
// over the highest-indexed submission.
{
  const records = JSON.parse(readFileSync(join(HERE, '..', 'tasks', 't-repair-todo', 'injections.json'), 'utf8')).injections;
  const ids = records.map((x) => x.inject_id);
  const types = (t) => (t?.events ?? []).map((e) => e.type);
  const green = run('t-repair-todo', 'react', 'stub-green');
  const seeds = eventsOf(green.trace, 'inject.seed');
  const loc = eventsOf(green.trace, 'inject.localized');
  const ty = types(green.trace);
  const firstAgent = ty.findIndex((x) => ['agent.step', 'gen.edit', 'doc.open', 'retrieval.query', 'exec.build', 'exec.test'].includes(x));
  check(green.status === 0 && JSON.stringify(seeds.map((e) => e.inject_id)) === JSON.stringify(ids)
    && JSON.stringify(seeds.map((e) => e.kind)) === JSON.stringify(records.map((x) => x.kind))
    && ty.lastIndexOf('inject.seed') < firstAgent,
    'a Repair run opens with one inject.seed per record, in record order with its class, before the agent acts',
    `status ${green.status}, seeds ${JSON.stringify(seeds)}, event order ${ty.join(' ')}`);
  check(JSON.stringify(loc.map((e) => e.inject_id)) === JSON.stringify(ids) && loc.every((e) => e.correct === true)
    && ty.indexOf('inject.localized') > ty.lastIndexOf('artifact.snapshot') && ty.at(-1) === 'run.end',
    'the reference submitted: one inject.localized per record, every one localized, after the last snapshot and before run.end',
    `localized ${JSON.stringify(loc)}, event order ${ty.join(' ')}`);
  const cap = run('t-repair-todo', 'react', 'stub-cap', ['--n-sub', '2']);
  const capLoc = eventsOf(cap.trace, 'inject.localized');
  check(cap.status === 0 && capLoc.length === ids.length && capLoc.every((e) => e.correct === false) && eventsOf(cap.trace, 'artifact.snapshot').length === 2,
    'two submissions that only add files localize nothing: every inject.localized is false',
    `status ${cap.status}, localized ${JSON.stringify(capLoc)}`);
  const idle = run('t-repair-todo', 'react', 'stub-idle');
  const idleLoc = eventsOf(idle.trace, 'inject.localized');
  check(idle.status === 0 && eventsOf(idle.trace, 'artifact.snapshot').length === 0 && idleLoc.length === ids.length && idleLoc.every((e) => e.correct === false),
    'a run that never submits still closes with every inject.localized, each false — the denominator does not depend on submitting',
    `status ${idle.status}, snapshots ${eventsOf(idle.trace, 'artifact.snapshot').length}, localized ${JSON.stringify(idleLoc)}`);
  // A run that never edits holds the starting tree at every checkpoint: nothing
  // changed, nothing deleted — and the harness's own builds at its hint and
  // run-end checkpoints wrote nothing inside the tree for this framework.
  const idleTrees = existsSync(idle.out.replace(/\.json$/, '.checkpoints/manifest.json'))
    ? JSON.parse(readFileSync(idle.out.replace(/\.json$/, '.checkpoints/manifest.json'), 'utf8')) : null;
  check(idleTrees?.checkpoints?.length === (end(idle.trace)?.checkpoints?.length ?? -1) && idleTrees.checkpoints.length >= 2
    && idleTrees.checkpoints.every((c) => Object.keys(c.changed).length === 0 && c.deleted.length === 0) && Object.keys(idleTrees.start).length === 0,
    'a run that never edits keeps an empty checkpoint tree at each checkpoint, its hint\'s and its end\'s',
    `checkpoint trees ${JSON.stringify(idleTrees?.checkpoints)}`);
}

// ---- a tree that does not build is graded as one the acceptance set could not be run against (§2.2, 0.8; audit §255)
//
// "Where the acceptance set could not be run at all, core[] carries each of the
// task's registered assertions with passed: false. A tree that does not build
// produces that state." This harness ran vitest whatever the build did, and
// vitest transpiles file by file, so a tree with a type error no core test loads
// passed every assertion: exec.accept said green, §2.3's distance read 0, and
// the checkpoint said a core assertion passed — 145 submissions over the pilots.
// stub-type-error submits the reference plus one module the build's type check
// rejects, then the same tree with that module well-typed. The two trees differ
// in a module no core test imports, and the second passes every assertion, so
// the first one's all-failed core[] is the rule's and not vitest's.
{
  const manifest = JSON.parse(readFileSync(join(HERE, '..', 'tasks', 't-repair-todo', 'task.json'), 'utf8'));
  const registered = manifest.core_assertions;
  const r = run('t-repair-todo', 'react', 'stub-type-error');
  const builds = eventsOf(r.trace, 'harness.build');
  const accepts = eventsOf(r.trace, 'exec.accept');
  const e = end(r.trace);
  const [a1, a2] = accepts;
  check(r.status === 0 && builds.map((b) => b.ok).join() === 'false,true' && accepts.length === 2,
    'the type error fails the first build and the well-typed module builds',
    `status ${r.status}, builds ${JSON.stringify(builds.map((b) => b.ok))}, accepts ${accepts.length}`);
  check(a1?.green === false && a1.core.length === registered.length && a1.core.every((x) => x.passed === false)
    && JSON.stringify(a1.core.map((x) => x.test_id)) === JSON.stringify(registered),
    'the tree that does not build carries every registered assertion failed, in registered order, and is not green',
    `first accept ${JSON.stringify(a1)}`);
  check(a2?.green === true && a2.core.length === registered.length && a2.core.every((x) => x.passed === true),
    'the same tree with the module well-typed passes every assertion — the first verdict was the rule, not vitest',
    `second accept ${JSON.stringify(a2)}`);
  check(a1?.new_regressions.length > 0 && a1.new_regressions.every((id) => registered.includes(id)) && a2?.new_regressions.length === 0,
    'its new_regressions lists the assertions the starting tree passed (§2.2, 0.8), and the building tree lists none',
    `first ${JSON.stringify(a1?.new_regressions)}, second ${JSON.stringify(a2?.new_regressions)}`);
  check(JSON.stringify(e?.checkpoints?.map((c) => [c.kind, c.build_ok, c.core_passed_any])) === JSON.stringify([['submission', false, false], ['submission', true, true], ['run_end', true, true]])
    && e?.status === 'green',
    'its checkpoint records no core assertion passed, and the run still ends green on the building tree',
    `run.end ${JSON.stringify(e)}`);

  // ---- the checkpoint trees (§2.2's evidential test; audit §255) -----------------------
  //
  // The harness marks every checkpoint evidential, and the test needs the tree at
  // each checkpoint, which it never kept for a hint or the run's end. Each
  // checkpoint now keeps the files that differ from the starting tree, taken
  // before the harness builds, beside the trace.
  const treeDir = r.out.replace(/\.json$/, '.checkpoints');
  const m = existsSync(join(treeDir, 'manifest.json')) ? JSON.parse(readFileSync(join(treeDir, 'manifest.json'), 'utf8')) : null;
  const cps = m?.checkpoints ?? [];
  check(m?.trace === r.out.split(/[\\/]/).at(-1) && JSON.stringify(cps.map((c) => [c.index, c.kind])) === JSON.stringify((e?.checkpoints ?? []).map((c, i) => [i + 1, c.kind])),
    'a run keeps one checkpoint tree per run.end checkpoint, in the same order and of the same kind, beside its trace',
    `manifest ${JSON.stringify(m && { trace: m.trace, checkpoints: cps.map((c) => [c.index, c.kind]) })}`);
  const typed = cps.map((c) => c.changed?.['src/not-typed.ts']);
  check(typed[0] && typed[1] && typed[0] !== typed[1] && typed[2] === typed[1] && cps.every((c) => c.deleted.length === 0),
    'the tree is taken as submitted: the ill-typed and the well-typed module differ, and the run-end tree is the last submission\'s',
    `not-typed.ts by checkpoint ${JSON.stringify(typed)}`);
  const changedStart = [...new Set(cps.flatMap((c) => Object.keys(c.changed)))].filter((p) => p !== 'src/not-typed.ts').sort();
  check(changedStart.length > 0 && JSON.stringify(Object.keys(m?.start ?? {}).sort()) === JSON.stringify(changedStart),
    'the starting side is kept for exactly the starting files some checkpoint changed or deleted, and not for a file the run created',
    `start ${JSON.stringify(Object.keys(m?.start ?? {}))}, changed starting files ${JSON.stringify(changedStart)}`);
  const shas = new Set([...Object.values(m?.start ?? {}), ...cps.flatMap((c) => Object.values(c.changed))]);
  const blobOk = [...shas].every((s) => existsSync(join(treeDir, 'blobs', s))
    && createHash('sha256').update(readFileSync(join(treeDir, 'blobs', s))).digest('hex') === s);
  check(shas.size > 0 && blobOk && readdirSync(join(treeDir, 'blobs')).length === shas.size,
    'every sha the manifest names is a blob whose bytes hash to it, each kept once',
    `${shas.size} sha(s), ${existsSync(join(treeDir, 'blobs')) ? readdirSync(join(treeDir, 'blobs')).length : 0} blob(s)`);
}

if (existsSync(work)) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }
console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
