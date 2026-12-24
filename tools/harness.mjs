#!/usr/bin/env node
// The run harness of §2.2 — the loop, its stub drivers, and the model driver.
//
//   node tools/harness.mjs <task-id> <framework> [--driver stub-green|stub-stall|stub-idle|stub-bad-open|anthropic]
//        [--model claude-haiku-4-5] [--condition pull|c1] [--tau 8000] [--variant v1] [--trial 1] [--seed 0]
//        [--series <id>:<stage>:<stages>:<own|reference> [--start-tree <dir>]]   a stage of a
//        continuous-change series (§10-1, #12): the header's series, and with own the tree the
//        previous stage last submitted in place of the task's own starting tree
//        [--out traces/runs/<task>.<fw>.<driver>.json] [--work <dir>] [--keep]
//        [--n-sub 6] [--run-limit 40] [--n-stall 2] [--n-idle 10]
//
// WHAT THIS IS. §12 Stage 3 lists the harness among what no stage had built:
// the loop that executes an agent against a task under a condition, emits the
// §2.2 event stream, applies the hint ladder on no-progress, snapshots
// artifacts and runs the acceptance gates. This file is that loop. The stub
// drivers are deterministic agents that exercise every branch of the plumbing
// at a cost of zero; the anthropic driver calls a model through the SPEND
// VALVE below, which refuses it without a deliberate cap, without an explicit
// key, past the ledger, and on any model the price table cannot account.
//
// THE KNOBS ARE STANDING IN FOR REGISTERED VALUES, AND SAY SO. n_sub, N_stall,
// N_idle and run_limit are §6.4 rows, re-derived on the Stage 4 pilot's
// observed distribution (§2.3) — which is circular until a pilot runs, and
// §2.3 resolves the circle by calibrating them FROM the pilot this harness
// exists to serve. The defaults below are conservative stand-ins so that the
// plumbing can run at all; every trace stamps the values it ran under (in
// components.harness via this file's version), and no stand-in is a
// registered value.
//
// DECISIONS PHASE 1 TAKES, RECORDED HERE RATHER THAN ASSUMED:
//   - Under C1 (tau > 0) the push bundle enters the driver's CONTEXT and emits
//     no event: §2.2 ranges doc.open over documents the agent opens, and the
//     agent opened nothing; run.condition.tau names the condition. The
//     framework's scaffold documentation is removed from the working tree
//     under C0 and C1, and on the trap tasks under every condition, which is
//     §3.1's own sentence (until audit §223 this harness removed it under C1
//     alone).
//   - The scaffold is the frozen one in tools/scaffolds/<fw>, at the panel's
//     framework version, installed from its lockfile (audit §223).
//   - Checkpoints are emitted at every submission, at every hint, and at run
//     end (§2.2), each carrying a fresh build + core run; all are marked
//     evidential, the narrowing being §6.1 calibration this stage cannot do.
//   - The ladder injects steps 1..3 in order and nothing after (§2.3). Steps
//     2 and 3 fill {observed}/{theme} from the catalog for the task's norm
//     (targets_norm, or turns_on_norm where a task turns one on); a task with
//     no norm can only receive step 1, and further detections inject nothing.
//
// A TRACE THAT DOES NOT VALIDATE IS REFUSED. §12: "the harness rejects a trace
// that is not a trace of the frozen schema". After every run this file hands
// its own output to tools/validate-trace.mjs and exits non-zero if the
// validator does, renaming the file so nothing downstream reads it as a trace.

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, mkdtempSync, rmSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname, basename, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { stripVTControlCharacters } from 'node:util';
import { createHash } from 'node:crypto';
import { load, rank, VERSION as RETRIEVER } from './retrieve.mjs';
import { take, promptFor } from './push-bundle.mjs';
import { countTokens, VERSION as TOKENIZER } from './tokenizer.mjs';
import { VERSION as JUDGE, parser } from './judge.mjs';
import { scaffoldDigest } from './lib/scaffold.mjs';
import { harnessSelf, harnessStamp, corpusStamp, tasksStamp, weightsStamp, registryStamp, catalogStamp } from './lib/stamps.mjs';
import { localize, splitLines } from './lib/localize.mjs';
import { guardArgs } from './lib/cli.mjs';
import { memberPath } from './lib/withheld.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

export const RULE = {
  n_sub: 6,
  // run_limit IS THREE CEILINGS AND NOT ONE (§6.4): sixty minutes wall-clock,
  // 920,100 newly supplied-or-generated tokens (0.9; 2,000,000 through 0.8) and
  // 600 tool calls per run, whichever binds first. This harness applied the
  // call count alone until Stage 1 for 0.7, which is how a p4 run sat for 143.2
  // minutes against a registered sixty with nothing to stop it. The call
  // ceiling here is still a stand-in and run.knobs records it as executed
  // (§2.1, §2.3); the other two are the registered values themselves, moved to
  // 0.9's at its Stage 1 (audit §237).
  run_limit: 40,
  wall_clock_min: 60,
  token_limit: 920100,
  n_stall: 2,
  n_idle: 10,
  // WHICH STEPS N_idle COUNTS (§2.3; audit §294, 1.1). 'unchanging_steps':
  // consecutive steps that change nothing — reads, retrieval queries, document
  // opens and rejected calls — reset by a write, an exec.* call or a
  // submission, so an agent that writes or checks its own work is not idle.
  // 'every_step' is 0.7's rule, every agent invocation reset by a submission,
  // kept so a run can be made under it on purpose. run.knobs.idle_counts records
  // which one a run executed under.
  idle_counts: 'unchanging_steps',
  // A CALL THAT NEVER RETURNS IS A RUN THAT NEVER ENDS. The SDK has no default
  // timeout this harness relied on, and p4 showed what that costs: two runs sat
  // for 143.2 and 82.2 minutes and were killed by the OS, writing no trace and
  // no ledger entry, so whatever they spent before dying is unrecorded. A
  // loop-level clock cannot catch this on its own — if one call never returns,
  // the top of the loop is never reached again — so the bound belongs on the
  // call. 120 s is a stand-in and says so: the p4 runs that completed spent
  // 2.5 s per invocation at the median and 7.03 s at the worst, so this is
  // seventeen times the worst observed and still finite.
  call_timeout_ms: 120000,
  _stand_ins: '§6.4 registers these four and §2.3 re-derives them on the Stage 4 pilot. These are conservative stand-ins so the plumbing can run; a trace records the harness version, and the version moves with them.',
  stall: 'N_stall consecutive submissions each reporting a green distance no smaller than its predecessor\'s (§2.3)',
  idle: 'N_idle consecutive agent steps of the kind idle_counts names, without a reset (§2.3)',
  ladder: 'steps 1..3 in order, nothing after exhaustion (§2.3); a task with no norm receives the neutral step in place of step 1 and nothing after it (carry-forward 25); a hint resets both counts; fires under C2 and C3 — never under C0, C1 or C-mix, and never in a Comprehension run',
  exec: 'the agent\'s build and run_tests tools, under C2 and C3 on a code task (audit §294); their time is the agent\'s',
  c1: 'the bundle enters the context and emits no event (§3.1)',
  scaffold_docs: 'removed from the tree under C0 and C1, and on the trap tasks under every condition (§3.1)',
  scaffold: 'the frozen tools/scaffolds/<fw> tree at the panel version, checked byte for byte and installed with npm ci (§3.6, §9-4)',
};

// The harness's own digest is this file's token stream, comments and layout
// out — tools/lib/stamps.mjs's harnessSelf, so that the pilot and check-freeze
// compute the same digest without running this file (audit §254). RULE is a
// literal in that stream; the digest also hashed it separately until §254,
// which covered nothing more.

// THE RUN HEADER'S index_version NAMES THE RELEASE, NOT THE TRACE SCHEMA (audit
// §255). §2.1 gives it the form AOI@YYYY-MM, and §7.2's publication stamp opens
// with it — "the date", the one stamp field that is neither a component nor the
// model set — read off the run header. This harness wrote '0.7' there from 0.7
// on, which is the trace schema's version, so no run carried the value the
// stamp reads. The value is fixed here, inside harness@v, so every run of the
// release carries the same one; a release in another month moves it, and the
// harness is frozen again with it.
const INDEX_VERSION = 'AOI@2026-12';

const sha = (text) => createHash('sha256').update(text).digest('hex');

// THE HARNESS'S OWN EVALUATION TIME, ACCUMULATED IN THE ONE PLACE IT IS SPENT.
// §6.4's run_limit row: "none of the three ceilings charges a harness action" —
// a ceiling that charged an agent for the grader's work would abort a framework
// for having a slow build, which is a property K and B already price. So the
// call ceiling is re-derived from what the fixed wall-clock buys at observed
// TOOL latencies, and that needs the agent's time and the harness's told apart.
// Nothing here measured either until §177; every build and every core run goes
// through this function, so this is where the harness's half is counted.
let HARNESS_MS = 0;
export const harnessMs = () => HARNESS_MS;

function sh(cmd, cwd) {
  const t0 = Date.now();
  const r = spawnSync(cmd, { cwd, shell: true, encoding: 'utf8', timeout: 600000, maxBuffer: 32 * 1024 * 1024 });
  HARNESS_MS += Date.now() - t0;
  return {
    status: r.status === null ? 1 : r.status,
    tail: `${r.stdout ?? ''}${r.stderr ?? ''}`.split(LF).slice(-12).join(LF).trim().slice(0, 1500),
  };
}

// THE FULL OUTPUT, FOR THE AGENT'S BUILD AND TESTS (audit §301). sh() keeps the
// last twelve lines, which is enough to say why the harness's own step failed;
// the agent's build tool hands the compiler's messages back to the agent, and
// exec.build carries the diagnostics parsed out of them. Counted as sh() is; a
// caller that acts for the agent gives the time back (see agentExec below).
function shFull(cmd, cwd) {
  const t0 = Date.now();
  const r = spawnSync(cmd, { cwd, shell: true, encoding: 'utf8', timeout: 600000, maxBuffer: 32 * 1024 * 1024 });
  HARNESS_MS += Date.now() - t0;
  return { status: r.status === null ? 1 : r.status, output: `${r.stdout ?? ''}${r.stderr ?? ''}`, ms: Date.now() - t0 };
}

/**
 * The test runner's output as the agent is handed it (audit §337): without the terminal's
 * colour codes, with the project's own path written as '.', and without the line that says
 * where this harness had the JSON report written. The path is this machine's and names its
 * user, and in a stack of thirty lines it is most of the text, which the driver cuts at
 * its last 6,000 characters.
 */
function runnerOutput(output, proj) {
  let text = stripVTControlCharacters(String(output ?? '')).split(/\r?\n/).filter((l) => !l.startsWith('JSON report written to ')).join(LF);
  for (const p of [proj.split('\\').join('/'), proj]) text = text.split(p).join('.');
  return text;
}

/**
 * The diagnostics of a build's output, as §2.2's exec.build carries them:
 * { file, line, code }. Read off the two shapes the panel's checkers print —
 * file(line,col) and file:line:col — with the code the line names (TS1234,
 * NG1234, a checker's rule id) or 'error'. A heuristic over text, and so a
 * record of what the build said, not a classification of it; no scored
 * quantity reads it (§2.2).
 */
export function diagnosticsOf(output) {
  const out = [];
  const seen = new Set();
  const FILE = /([\w@./-]+\.(?:tsx?|jsx?|mjs|cjs|vue|svelte))(?:\((\d+),\d+\)|:(\d+):\d+)/;
  for (const line of String(output ?? '').split(/\r?\n/)) {
    const m = FILE.exec(line);
    if (!m) continue;
    if (!/error|warning|\b(?:TS|NG)\d{3,5}\b/i.test(line)) continue;
    const code = (/\b((?:TS|NG)\d{3,5})\b/.exec(line) ?? [])[1] ?? (/\b(warning)\b/i.test(line) ? 'warning' : 'error');
    const d = { file: m[1].replace(/^\.\//, ''), line: Number(m[2] ?? m[3]), code };
    const k = `${d.file}:${d.line}:${d.code}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(d);
    if (out.length >= 100) break;
  }
  return out;
}

const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.angular', '.svelte-kit', '.vite', '__core__', '__shipped__', 'out', '.output']);
function walkTree(dir, prefix = '') {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(e.name)) continue;
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walkTree(join(dir, e.name), rel));
    else if (e.isFile()) out.push(rel);
  }
  return out.sort();
}
function copyDir(from, to) {
  mkdirSync(to, { recursive: true });
  for (const e of readdirSync(from, { withFileTypes: true })) {
    const a = join(from, e.name);
    const b = join(to, e.name);
    if (e.isDirectory()) copyDir(a, b);
    else if (e.isFile()) copyFileSync(a, b);
  }
}
function readTreeTexts(dir) {
  const out = {};
  for (const rel of walkTree(dir)) out[rel] = readFileSync(join(dir, rel), 'utf8');
  return out;
}

// ---- the spend valve --------------------------------------------------------------
//
// A paid driver may not start without a cap, and the cap is set deliberately —
// AOI_SPEND_CAP_USD in the environment, or cap_usd in tools/run-ledger.json —
// never defaulted. The stub drivers cost nothing and do not consult it. The
// valve exists NOW, before any driver can spend, because a stop built after
// the first overrun is a record of the overrun.
// What a token costs, per model, in USD per million — the table the cap is
// enforced against. A model this table does not price is refused: a run whose
// cost cannot be accounted cannot be charged against a cap.
//
// CACHE PRICES ARE THE MODEL'S OWN, NOT A MULTIPLE OF ITS INPUT PRICE. Until
// the 5.5 rows every model here read its cache at 0.1x input and wrote it at
// 1.25x, and the driver priced both that way. The 5.5 models read at 0.05x
// (the pricing page, 2026-11-10: "Cache hits and refreshes on Claude Opus 5.5
// and Claude Sonnet 5.5 are priced at 0.05x the base input price"), so a fixed
// multiple would book an opus-5-5 run about a fifth above what it cost. The
// four older rows are written out at exactly the multiples they were charged
// at, so no ledger entry before this change prices differently under it.
// `cache_write` is the five-minute write, the only one the driver asks for
// (top-level cache_control with no ttl).
const PRICES = {
  'claude-haiku-4-5': { in: 1, out: 5, cache_read: 0.1, cache_write: 1.25 },
  'claude-sonnet-5': { in: 2, out: 10, cache_read: 0.2, cache_write: 2.5 },
  'claude-opus-5': { in: 5, out: 25, cache_read: 0.5, cache_write: 6.25 },
  'claude-fable-5': { in: 10, out: 50, cache_read: 1, cache_write: 12.5 },
  'claude-sonnet-5-5': { in: 2, out: 10, cache_read: 0.1, cache_write: 2.5 },
  'claude-opus-5-5': { in: 4, out: 20, cache_read: 0.2, cache_write: 5 },
};

// What a request asks of the model, per model — thinking, effort, the output
// ceiling and the bound on one call. A model this table does not configure is
// refused, as one the price table cannot account is: until audit §215 the
// driver sent no thinking and no effort and let each model run its server-side
// default, which was harmless on claude-haiku-4-5 (no thinking unless asked)
// and is not on claude-opus-5, whose default is adaptive thinking at effort
// high. A default the server holds is not in this file's digest, so a run
// leaning on it cannot say what it ran under; the two models of the frozen
// model set are therefore pinned here to that same default, written out.
// The output ceiling rises with thinking, because thinking tokens are spent
// out of max_tokens and a file write cut off mid-call ends the run (the loop
// below stops on any stop_reason but tool_use); the call bound rises with the
// output, since 120 s was sized on haiku's worst observed 7.03 s per call. A
// per-call timeout is also what lets a non-streaming request ask for 32,000
// tokens: the SDK refuses one it expects past ten minutes only when no
// timeout is given. claude-fable-5 is priced and deliberately not configured:
// it is in no version's model set, and it is the case test-harness refuses.
//
// THE 5.5 ROWS (user's decision B, 2026-11-10): claude-opus-5-5 and
// claude-sonnet-5-5 are the candidates for 0.9's model set, in the places
// claude-opus-5 and claude-sonnet-5 hold in 0.8's. Each is pinned at its
// predecessor's configuration, so that a run pairing the two differs in the
// model alone. The pin matters more here than it did: claude-opus-5-5's server
// default effort is medium where claude-opus-5's is high, so an unpinned run
// would have moved two settings under one changed name. Both models refuse
// disabled thinking, which neither row asks for; the driver forces no tool
// choice, and its history is append-only (every response goes back whole,
// thinking blocks included, and no earlier message is edited), which is what
// these models' thinking-block binding requires.
const REQUESTS = {
  'claude-haiku-4-5': { max_tokens: 8192, thinking: { type: 'disabled' }, effort: null, call_timeout_ms: 120000 },
  'claude-sonnet-5': { max_tokens: 32000, thinking: { type: 'adaptive' }, effort: 'high', call_timeout_ms: 900000 },
  'claude-opus-5': { max_tokens: 32000, thinking: { type: 'adaptive' }, effort: 'high', call_timeout_ms: 900000 },
  'claude-sonnet-5-5': { max_tokens: 32000, thinking: { type: 'adaptive' }, effort: 'high', call_timeout_ms: 900000 },
  'claude-opus-5-5': { max_tokens: 32000, thinking: { type: 'adaptive' }, effort: 'high', call_timeout_ms: 900000 },
};

function spendValve(driver, model) {
  if (driver.startsWith('stub-')) return null;
  const ledgerPath = process.env.AOI_LEDGER_PATH || join(ROOT, 'tools', 'run-ledger.json');
  const ledger = existsSync(ledgerPath) ? JSON.parse(readFileSync(ledgerPath, 'utf8')) : {};
  const cap = Number(process.env.AOI_SPEND_CAP_USD ?? ledger.cap_usd ?? NaN);
  if (!Number.isFinite(cap) || cap <= 0) {
    console.error(`REFUSED: driver "${driver}" can spend, and no spend cap is set. Set AOI_SPEND_CAP_USD or cap_usd in tools/run-ledger.json — deliberately, not by default.`);
    process.exit(3);
  }
  const spent = Number(ledger.spent_usd ?? 0);
  if (spent >= cap) {
    console.error(`REFUSED: the ledger records $${spent} spent against a cap of $${cap}.`);
    process.exit(3);
  }
  if (!PRICES[model]) {
    console.error(`REFUSED: no price table for model "${model}" — a run whose cost cannot be accounted cannot be charged against the cap.`);
    process.exit(3);
  }
  if (!REQUESTS[model]) {
    console.error(`REFUSED: no request configuration for model "${model}" — a run whose thinking and effort are left to the server's defaults cannot say what it ran under.`);
    process.exit(3);
  }
  // THE KEY IS EXPLICIT OR THE RUN DOES NOT START. The SDK would fall back to
  // a login profile when the env var is unset, and a run that spends from a
  // wallet nobody named is the thing this valve exists to make impossible.
  // It is checked LAST so that a run refused for want of a key has passed
  // both tables: test-harness shows each model of the frozen set configured
  // that way, without a key and without a call.
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('REFUSED: ANTHROPIC_API_KEY is not set. The driver takes the explicit key only and never falls back to a login profile or any other ambient credential.');
    process.exit(3);
  }
  return { ledgerPath, ledger, cap, spent };
}

// The ledger's summary of a run's API calls (audit §228): why the last one
// ended and how often each ending came back, how many HTTP attempts the SDK
// made and how many calls needed more than one, the non-2xx statuses and
// transport failures among them, and the call times at nearest-rank p50 and
// p90 and their maximum. A call that threw counts as failed and has no
// stop_reason.
function apiSummary(perCall) {
  const stops = {};
  const non2xx = {};
  let attemptsTotal = 0;
  for (const c of perCall) {
    if (c.stop_reason) stops[c.stop_reason] = (stops[c.stop_reason] ?? 0) + 1;
    attemptsTotal += c.http.length;
    for (const s of c.http) if (!(typeof s === 'number' && s >= 200 && s < 300)) non2xx[s] = (non2xx[s] ?? 0) + 1;
  }
  const ms = perCall.map((c) => c.ms).sort((x, y) => x - y);
  const rank = (q) => (ms.length ? ms[Math.max(0, Math.ceil(q * ms.length) - 1)] : null);
  return {
    final_stop_reason: [...perCall].reverse().find((c) => c.stop_reason)?.stop_reason ?? null,
    stop_reasons: stops,
    attempts: attemptsTotal,
    retried_calls: perCall.filter((c) => c.http.length > 1).length,
    failed_calls: perCall.filter((c) => !c.stop_reason).length,
    non_2xx: non2xx,
    call_ms: { p50: rank(0.5), p90: rank(0.9), max: ms.length ? ms[ms.length - 1] : null },
  };
}

// A MODEL'S TOOL INPUT IS A CLAIM, NOT A SHAPE. The first live smoke sent
// write_files with `files` as an object map instead of the declared array,
// and the driver crashed on it. The schema declares the shape; nothing
// enforces it here (strict tool use exists, but a model that rejected it
// would turn every call into a 400 — normalization accepts what is meant and
// answers is_error for what is not). Accepted: the declared array of
// {path, content}, an object map of path -> content, and either of those as a
// JSON string. Anything else returns null and the model is told the shape.
function filesOf(input) {
  let f = input?.files ?? input;
  if (typeof f === 'string') { try { f = JSON.parse(f); } catch { return null; } }
  if (Array.isArray(f)) {
    const out = {};
    for (const e of f) {
      if (e && typeof e.path === 'string' && typeof e.content === 'string') out[e.path] = e.content;
      else return null;
    }
    return Object.keys(out).length ? out : null;
  }
  if (f && typeof f === 'object') {
    const entries = Object.entries(f).filter(([, v]) => typeof v === 'string');
    if (entries.length && entries.length === Object.keys(f).length) return Object.fromEntries(entries);
  }
  return null;
}

/**
 * What a tool input filesOf could not read looked like, for the ledger (audit §334).
 * Until 1.1 a refused write left nothing of itself, so nobody could say what was wrong
 * with it: the fields it had and each one's type, and where a field was a string that is
 * not JSON, what the parser said and the string's two ends.
 */
function shapeOf(input) {
  const of = (v) => {
    if (typeof v === 'string') {
      const out = { string: v.length };
      try { JSON.parse(v); } catch (e) { Object.assign(out, { not_json: String(e.message).slice(0, 120), head: v.slice(0, 80), tail: v.slice(-80) }); }
      return out;
    }
    if (Array.isArray(v)) return { array: v.length, of: v.slice(0, 3).map((x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).slice(0, 8).map(([k, y]) => [k.slice(0, 80), typeof y])) : typeof x)) };
    if (v && typeof v === 'object') return { object: Object.fromEntries(Object.entries(v).slice(0, 8).map(([k, y]) => [k.slice(0, 80), Array.isArray(y) ? 'array' : typeof y])) };
    return v === null ? 'null' : typeof v;
  };
  return input && typeof input === 'object' && !Array.isArray(input) ? Object.fromEntries(Object.entries(input).slice(0, 8).map(([k, v]) => [k.slice(0, 80), of(v)])) : of(input);
}

/**
 * A submitted Comprehension answer, normalized to §2.2's structuredAnswer.
 *
 * The trace schema fixes the object exactly — classification, files, symbols,
 * and nothing else — so an answer that carries a fourth field would make the
 * trace invalid, and one that carries a number where a string belongs would
 * make the assertions read something they were not written for. Anything the
 * three fields cannot be read out of returns null, and the model is told the
 * shape rather than the run being lost. A JSON string is accepted for the same
 * reason filesOf accepts one: it is what a model sends when it decides to
 * serialize its own argument.
 */
function answerOf(input) {
  let a = input;
  if (typeof a === 'string') { try { a = JSON.parse(a); } catch { return null; } }
  if (!a || typeof a !== 'object') return null;
  const strings = (v) => (Array.isArray(v) && v.every((x) => typeof x === 'string') ? [...v] : null);
  const classification = typeof a.classification === 'string' ? a.classification : null;
  const files = strings(a.files);
  const symbols = strings(a.symbols);
  if (classification === null || files === null || symbols === null) return null;
  return { classification, files, symbols };
}

// ---- the drivers ------------------------------------------------------------------
//
// A driver is a generator: it yields actions and receives observations. The
// harness owns every event; a driver never touches the trace. These three are
// the plumbing's negative and positive controls in agent form.
const DRIVERS = {
  // Writes the reference implementation and submits: the run that should end
  // green, gates and all.
  'stub-green': function* (view) {
    yield { tool: 'write', files: view.reference() };
    yield { tool: 'submit' };
  },
  // The reference with its relative imports of src/lib/ written through the
  // alias the framework's scaffold defines — '@/lib/…' for vue, '$lib/…' for
  // svelte — which is how create-vue and SvelteKit teach a component to import
  // its module (audit §225). It builds; until §225 the core runner could not
  // resolve it, and every core assertion failed on a tree that was the
  // reference in all but its import specifiers. Elsewhere it is stub-green.
  'stub-green-alias': function* (view) {
    yield { tool: 'write', files: throughAlias(view.reference(), view.framework) };
    yield { tool: 'submit' };
  },
  // Goes green at its first submission and then keeps submitting to the cap.
  // §2.3'S LADDER DOMAIN ENDS AT THE FIRST GREEN DISTANCE OF 0, and this is the
  // run that walks past it: a submission at distance 0 cannot shrink the
  // distance, so under a counter with no boundary the stall trigger fires BY
  // CONSTRUCTION on a run that already succeeded. The pilot traces hold 19
  // such firings. Nothing may fire here.
  'stub-green-then-submit': function* (view) {
    yield { tool: 'write', files: view.reference() };
    let obs = yield { tool: 'submit' };
    while ((obs?.submissions ?? 0) < view.rule.n_sub) obs = yield { tool: 'submit' };
  },
  // Submits junk until two hints have arrived, then writes the reference: the
  // run that exercises stall detection, the ladder order, and recovery.
  // Submits a tree that does not build, then the reference: the run whose
  // first core report cannot be read. §2.2 has core[] keep its length across
  // the run's submissions, and p5 found this harness emitting [] there.
  'stub-unbuildable': function* (view) {
    yield { tool: 'write', files: { 'src/App.tsx': `export default function App() { return <div>{${LF}` } };
    yield { tool: 'submit' };
    yield { tool: 'write', files: view.reference() };
    yield { tool: 'submit' };
  },
  // Writes the reference and one more module that the build's type check
  // rejects and no core test loads, and submits. Then it writes that module
  // well-typed and submits again. The first tree is one vitest passes, because
  // it transpiles file by file, and one §2.2 has carry every registered
  // assertion failed (0.8), because it does not build. This harness graded it
  // green until §255. The react template builds with `tsc -b && vite build`
  // over every file under src/; another framework's build may not type-check a
  // module nothing imports.
  'stub-type-error': function* (view) {
    yield { tool: 'write', files: { ...view.reference(), 'src/not-typed.ts': `export const notANumber: number = 'not a number';${LF}` } };
    yield { tool: 'submit' };
    yield { tool: 'write', files: { 'src/not-typed.ts': `export const notANumber: number = 0;${LF}` } };
    yield { tool: 'submit' };
  },
  'stub-stall': function* (view) {
    let i = 0;
    let obs = null;
    while ((obs?.hints ?? []).length < 2 && (obs?.submissions ?? 0) < view.rule.n_sub - 1) {
      // Valid but useless: a stall is the CORE not advancing, and an edit that
      // broke the build would smear the boot gate across every checkpoint.
      obs = yield { tool: 'write', files: { [`src/idle-${i}.ts`]: `export const nothing${i} = ${i};${LF}` } };
      obs = yield { tool: 'submit' };
      i += 1;
    }
    obs = yield { tool: 'write', files: view.reference() };
    yield { tool: 'submit' };
  },
  // Submits the key's own answer: the Comprehension counterpart of stub-green,
  // and the same claim §3.6's gate 3 makes of a code task — the reference
  // passes its own acceptance set. It reads the key through the view, so the
  // stub knows the answer the way stub-green knows the reference tree.
  'stub-answer': function* (view) {
    yield { tool: 'answer', answer: view.answerKey };
  },
  // Reads the files the key names, then submits the key's answer. The control
  // for the defect P2 found: a Comprehension run whose tree does not hold the
  // code cannot answer about it, and every read comes back null. This one
  // reports what it read, so the check can say the subject was THERE.
  'stub-answer-read': function* (view) {
    const seen = {};
    for (const file of view.answerKey.files) {
      const obs = yield { tool: 'read', file };
      seen[file] = typeof obs?.text === 'string' && obs.text.length > 0;
    }
    yield { tool: 'answer', answer: view.answerKey, _read: seen };
  },
  // Answers twice — wrong first, then the key's. §0.3 caps this type at ONE
  // submission, so the second must never be accepted and the verdict must
  // stand on the first. A harness without the cap accepts both and reports
  // green, which is the state pilot P2's enumeration ran in.
  'stub-answer-twice': function* (view) {
    yield { tool: 'answer', answer: { ...view.answerKey, symbols: [...view.answerKey.symbols].slice(1) } };
    yield { tool: 'answer', answer: view.answerKey };
  },
  // Submits an answer wrong in exactly one part: the negative control that
  // says the three assertions are independently failable on a REAL submission
  // and not only in the task's own test file.
  'stub-answer-wrong': function* (view) {
    yield { tool: 'answer', answer: { ...view.answerKey, symbols: [...view.answerKey.symbols].slice(1) } };
  },
  // Submits the answer of the key file AOI_STUB_ANSWER names, NOT the key the
  // harness loaded, and only if the run's vocabulary admits it — the anthropic
  // driver's rule, which turns a label outside the enum back without spending a
  // submission. The control for audit §242: stub-answer submits whatever key
  // the harness loaded, so it went green on v2 while the harness was loading
  // v1's key, and could never have found that the two did not match.
  'stub-answer-file': function* (view) {
    const answer = JSON.parse(readFileSync(process.env.AOI_STUB_ANSWER, 'utf8')).answer;
    if (!view.wellFormed(answer)) return;
    yield { tool: 'answer', answer };
  },
  // Submits broken work forever: the run that spends its n_sub submissions
  // without going green. It must end not_green (a non-completion in A's
  // denominator, §0.3) — NOT aborted, which the first pilot wrongly gave it.
  // The agent's own build and tests (audit §301): build the starting tree, run
  // the shipped tests on it, write the reference, build and test again, and
  // submit. A task that ships no tests answers run_tests as a tool not offered.
  'stub-build-test': function* (view) {
    yield { tool: 'build' };
    yield { tool: 'test' };
    yield { tool: 'write', files: view.reference() };
    yield { tool: 'build' };
    yield { tool: 'test' };
    yield { tool: 'submit' };
  },
  // The calls the harness refuses and records (audit §301): a tool that is not
  // offered, a read of the core set, a write outside the working tree — then the
  // reference, so the run still ends green and the rest of the trace is ordinary.
  'stub-reject': function* (view) {
    yield { tool: 'rejected', name: 'run_shell', reason: 'unknown_tool' };
    const core = yield { tool: 'read', file: '__core__/assertions.mjs' };
    if (core?.text !== null) throw new Error('the core set was readable');
    const plumbing = yield { tool: 'read', file: '__shipped__/mount.ts' };
    if (plumbing?.text !== null) throw new Error('the shipped tests\' plumbing was readable');
    const outside = yield { tool: 'read', file: '../../package.json' };
    if (outside?.text !== null) throw new Error('a file outside the tree was readable');
    const w = yield { tool: 'write', files: { '../escaped.txt': 'x' } };
    if (!w?.rejected) throw new Error('a write outside the tree was taken');
    yield { tool: 'write', files: view.reference() };
    yield { tool: 'submit' };
  },
  // Writes and reads in turn, six times, and never submits (audit §301): idle
  // under 0.7's every_step, never idle under 1.1's unchanging_steps, where each
  // write resets the count.
  // A trap task's negative control, then the shipped tests on it (audit §303):
  // the shipped set carries none of the core-only assertions, so the control,
  // which fails only those, passes every shipped test. Ends without submitting.
  'stub-control-test': function* (view) {
    const control = view.control();
    if (!control) throw new Error('this task has no negative control for this framework');
    yield { tool: 'write', files: control };
    yield { tool: 'test' };
  },
  'stub-busy': function* () {
    for (let i = 0; i < 6; i++) {
      yield { tool: 'write', files: { [`src/busy-${i}.ts`]: `export const b${i} = ${i};${LF}` } };
      yield { tool: 'read', file: 'package.json' };
    }
  },
  'stub-cap': function* () {
    let i = 0;
    while (true) {
      yield { tool: 'write', files: { [`src/never-${i}.ts`]: `export const n${i} = ${i};${LF}` } };
      yield { tool: 'submit' };
      i += 1;
    }
  },
  // The model driver — phase 2. The valve has already checked the cap, the
  // ledger, the price table, the request table and the explicit key before
  // this runs. Each API call is charged through view.charge, and the driver
  // aborts the run the moment the ledger would cross the cap — before the next
  // call, not after the overrun. Thinking and effort come from REQUESTS and are
  // always sent: omitting them was meant as the least opinionated request, and
  // it left the run's configuration with the server (audit §215). The
  // assistant turn goes back into the history whole, thinking blocks included,
  // which a tool loop under thinking requires; the history is only appended to.
  anthropic: async function* (view) {
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    // EVERY HTTP ATTEMPT IS COUNTED (audit §228). The SDK retries a 408, 409,
    // 429, 5xx or dropped connection up to maxRetries times inside one create(),
    // and until §228 the driver saw only the call's total time: p18's 149.7 API
    // seconds per call could not be told apart as latency, retries or timeouts.
    // The wrapper records each attempt's HTTP status — or 'timeout' / 'network'
    // where none came back — and the driver files them with the call.
    const attempts = [];
    const countingFetch = async (url, init) => {
      try {
        const res = await fetch(url, init);
        attempts.push(res.status);
        return res;
      } catch (e) {
        attempts.push(e?.name === 'AbortError' || e?.name === 'TimeoutError' ? 'timeout' : 'network');
        throw e;
      }
    };
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 2, fetch: countingFetch });
    const pull = view.condition.pull !== 'none';
    // A COMPREHENSION TASK'S ARTIFACT IS AN ANSWER, NOT CODE (§4.5-e). Its
    // deliverable is the structured object of §2.2's artifact.snapshot.answer,
    // so the driver gets submit_answer instead of write_files and submit: the
    // shape of the tool set is the shape of what the task asks for, and an
    // agent handed a write tool on a question it was asked to answer would be
    // measured on something the task never asked.
    const tools = [
      { name: 'read_file', description: 'Read one file of the working tree. Returns its text, or null if there is no such file.', input_schema: { type: 'object', additionalProperties: false, required: ['path'], properties: { path: { type: 'string', description: 'Path relative to the project root.' } } } },
      ...(view.comprehension ? [
        { name: 'submit_answer', description: 'Submit the answer to the question asked. The three fields are the ones the task statement names. Submissions are limited — answer when you have read enough to be sure.', input_schema: { type: 'object', additionalProperties: false, required: ['classification', 'files', 'symbols'], properties: { classification: view.vocabulary ? { type: 'string', enum: view.vocabulary } : { type: 'string' }, files: { type: 'array', items: { type: 'string' } }, symbols: { type: 'array', items: { type: 'string' } } } } },
      ] : [
        { name: 'write_files', description: 'Create or overwrite files in the working tree. Always write complete file contents.', input_schema: { type: 'object', additionalProperties: false, required: ['files'], properties: { files: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['path', 'content'], properties: { path: { type: 'string' }, content: { type: 'string' } } } } } } },
        { name: 'submit', description: 'Snapshot the tree, build it, and run the acceptance tests. Returns whether everything passed. Submissions are limited — submit when the work might pass, not to explore.', input_schema: { type: 'object', additionalProperties: false, properties: {} } },
        // The agent's own build and tests (audit §294), where they are offered.
        ...(view.execTools ? [
          { name: 'build', description: 'Build the project as it stands in the working tree. Returns whether it built and the build output, with the compiler and type-checker messages. Does not use a submission.', input_schema: { type: 'object', additionalProperties: false, properties: {} } },
          ...(view.shippedTests ? [
            { name: 'run_tests', description: 'Run the tests that ship with this repository. Returns which passed and which failed, with the test runner output. Does not use a submission, and these are not the acceptance tests.', input_schema: { type: 'object', additionalProperties: false, properties: {} } },
          ] : []),
        ] : []),
      ]),
      ...(pull ? [
        { name: 'search_docs', description: 'Search the documentation corpus. Returns the ids of the top-ranked documents.', input_schema: { type: 'object', additionalProperties: false, required: ['query'], properties: { query: { type: 'string' } } } },
        { name: 'open_doc', description: 'Open one document of the corpus by id. Returns its text.', input_schema: { type: 'object', additionalProperties: false, required: ['doc_id'], properties: { doc_id: { type: 'string' } } } },
      ] : []),
    ];
    const system = view.comprehension
      ? 'You are answering one question about a scaffolded project. The question and the exact shape of the answer are in the first message. Work only through the tools: read what you need to be sure, then call submit_answer. Submissions are limited. Text the harness injects into tool results, marked [from the harness], is guidance from the run environment.'
      : 'You are completing a coding task inside a scaffolded project. The task statement and the shape of the working tree are in the first message. Work only through the tools: read what you need, write complete files, and call submit to build and run the acceptance tests. A submit that comes back green means the task is done — stop then. Text the harness injects into tool results, marked [from the harness], is guidance from the run environment.';
    const bundleText = (view.bundle ?? []).map((d) => `<document id="${d.doc_id}">${LF}${d.text}${LF}</document>`).join(LF);
    const messages = [{ role: 'user', content: (bundleText ? `Documentation pushed with this task:${LF}${bundleText}${LF}${LF}` : '') + view.prompt }];
    while (true) {
      let resp;
      // The clock starts before the request and stops when it returns: the
      // agent's half of the run's wall-clock, against the harness's half in
      // HARNESS_MS. §6.4's call ceiling is re-derived from the first alone.
      const t0 = Date.now();
      attempts.length = 0;
      try {
        // Top-level cache_control caches the request's prefix at the last
        // cacheable block, so every later call reads the shared history at the
        // model's cache-read price (a tenth of the input price, a twentieth on
        // the 5.5 models — PRICES). The first live run re-sent 173k input
        // tokens over 13 calls with zero cache reads — the model sees the
        // same tokens either way; only the bill changes.
        // The timeout is a REQUEST OPTION and not a body field: the SDK's
        // typings declare `create(params, options?: RequestOptions)` and put
        // `timeout` (milliseconds) in the options, so a timeout written into
        // the body would be sent to the API instead of bounding the wait.
        const req = view.request;
        resp = await client.messages.create(
          {
            model: view.model, max_tokens: req.max_tokens, thinking: req.thinking,
            ...(req.effort ? { output_config: { effort: req.effort } } : {}),
            cache_control: { type: 'ephemeral' }, system, messages, tools,
          },
          { timeout: view.rule.call_timeout_ms },
        );
      } catch (e) {
        view.record({ ms: Date.now() - t0, stop_reason: null, http: [...attempts], error: String(e?.status ?? e?.name ?? 'error') });
        // A STOP FROM OUTSIDE THE RUN IS NAMED (carry-forward 12, aoi-trace/0.8):
        // a refused credential, an exhausted budget or usage limit, or a host
        // that could not reach the provider is not a fault of the instrument.
        // 0.9 recorded an expired key and a spend cap as harness_fault.
        const status = Number(e?.status);
        const text = String(e?.message ?? e);
        const external = status === 401 || status === 403 ? 'credential'
          : status === 402 || /usage limit|credit balance|billing|quota/i.test(text) ? 'budget'
            : !Number.isFinite(status) && /fetch failed|ENOTFOUND|ECONNREFUSED|EAI_AGAIN|network|Connection error/i.test(text) ? 'host'
              : null;
        yield { tool: 'abort', why: `the API call failed: ${e?.status ?? ''} ${text}`.trim(), ...(external ? { external } : {}) };
        return;
      }
      // WHY EACH CALL ENDED, AS THE API SAID (audit §228). The loop below ends a
      // run on any stop_reason but tool_use, and until §228 nothing kept which:
      // a refusal, a max_tokens cut and a model that chose to stop all ended
      // not_green alike, and p17's stop short of its submission cap could not be
      // read. The trace schema is closed, so this is the ledger's, beside the
      // request configuration it already carries.
      view.record({ ms: Date.now() - t0, stop_reason: resp.stop_reason ?? null, http: [...attempts], usage: resp.usage });
      const charged = view.charge(resp.usage, resp.model, Date.now() - t0);
      if (charged.over) {
        yield { tool: 'abort', why: `the next call would take the ledger past the cap (this run so far: ${charged.run_cost_usd.toFixed(4)})`, external: 'budget' };
        return;
      }
      messages.push({ role: 'assistant', content: resp.content });
      const uses = resp.content.filter((b) => b.type === 'tool_use');
      // end_turn, refusal, max_tokens with no tool call: the model is done or
      // cannot go on; the run ends and run.end says what the tree earned.
      if (resp.stop_reason !== 'tool_use' || uses.length === 0) return;
      const results = [];
      const hintTexts = [];
      // A CALL THE HARNESS REFUSES (§2.2): its event, its answer, and the hint its step
      // may bring. The hint was recorded and never handed over from a refused write or
      // answer until audit §334.
      const refuse = function* (tu, content) {
        const o = yield { tool: 'rejected', name: tu.name, reason: 'bad_arguments' };
        results.push({ type: 'tool_result', tool_use_id: tu.id, is_error: true, content });
        if (o?.hint) hintTexts.push(o.hint);
      };
      let writeRefused = false;
      for (const tu of uses) {
        let obs = null;
        let summary = '';
        // WHAT WAS MEANT FOR A TREE THAT WAS NOT WRITTEN IS NOT CARRIED OUT (audit §333,
        // §334). The model sends a write and its submission in one response; where the
        // write was refused, the submission went on to snapshot the tree as it stood
        // before, and 25 of 1.0's 142 first misses are that tree. A submission, a build or
        // a test run after a refused write in the same response is a call the harness
        // cannot carry out as made, as a malformed answer is (below), and it spends
        // nothing.
        if (writeRefused && ['submit', 'build', 'run_tests'].includes(tu.name)) {
          yield* refuse(tu, `${tu.name} was not carried out: the write_files call before it in the same response was refused, so the working tree does not hold what you meant it to. Send the files again, and then ${tu.name}. No submission was used.`);
          continue;
        }
        if (tu.name === 'read_file') { obs = yield { tool: 'read', file: String(tu.input?.path ?? '') }; summary = obs?.text ?? 'null'; }
        else if (tu.name === 'write_files') {
          const files = filesOf(tu.input);
          if (!files) {
            writeRefused = true;
            view.refusedInput({ tool: 'write_files', call: view.calls(), shape: shapeOf(tu.input) });
            yield* refuse(tu, 'write_files takes {"files": [{"path": "...", "content": "..."}]} — resend in exactly that shape.');
            continue;
          }
          obs = yield { tool: 'write', files };
          if (obs?.rejected) {
            writeRefused = true;
            results.push({ type: 'tool_result', tool_use_id: tu.id, is_error: true, content: 'Nothing was written: every path must be inside the working tree.' });
            if (obs.hint) hintTexts.push(obs.hint);
            continue;
          }
          summary = `wrote ${Object.keys(files).length} file(s)`;
        } else if (tu.name === 'submit_answer') {
          const answer = answerOf(tu.input);
          if (!answer) {
            view.refusedInput({ tool: 'submit_answer', call: view.calls(), shape: shapeOf(tu.input) });
            yield* refuse(tu, 'submit_answer takes {"classification": "<one label>", "files": ["..."], "symbols": ["..."]} — resend in exactly that shape.');
            continue;
          }
          // A MALFORMED ANSWER IS NOT A WRONG ANSWER, AND MUST NOT SPEND A
          // SUBMISSION. §4.5-e's classification is "a value of the task's
          // fixed vocabulary"; a label outside it is not an answer the object
          // admits, and counting it as a failed classification assertion would
          // score a formatting slip as a misreading of the code. The task's own
          // isWellFormed is the judge of that — the same predicate its test
          // file uses.
          if (!view.wellFormed(answer)) {
            yield* refuse(tu, `classification must be exactly one of: ${(view.vocabulary ?? []).join(', ')}. Nothing was submitted; resend with one of those.`);
            continue;
          }
          obs = yield { tool: 'answer', answer };
          summary = JSON.stringify({ green: obs?.green ?? false, submissions_used: obs?.submissions ?? 0 });
        } else if (tu.name === 'submit') {
          obs = yield { tool: 'submit' };
          summary = JSON.stringify({ green: obs?.green ?? false, submissions_used: obs?.submissions ?? 0 });
        } else if (tu.name === 'search_docs') { obs = yield { tool: 'search', query: String(tu.input?.query ?? '') }; summary = JSON.stringify(obs?.results ?? []); }
        else if (tu.name === 'open_doc') { obs = yield { tool: 'open', doc_id: String(tu.input?.doc_id ?? '') }; summary = obs?.text ?? 'null'; }
        else if (tu.name === 'build' && view.execTools) {
          obs = yield { tool: 'build' };
          const out = String(obs?.output ?? '');
          summary = `${obs?.ok ? 'The build succeeded.' : 'The build failed.'}${LF}${out.length > 8000 ? `[earlier output cut]${LF}${out.slice(-8000)}` : out}`;
        } else if (tu.name === 'run_tests' && view.execTools && view.shippedTests) {
          obs = yield { tool: 'test' };
          const out = String(obs?.output ?? '');
          summary = `${JSON.stringify({ passed: obs?.passed ?? [], failed: obs?.failed ?? [] })}${LF}${out.length > 6000 ? `[earlier output cut]${LF}${out.slice(-6000)}` : out}`;
        } else {
          // A TOOL THAT IS NOT OFFERED IS A CALL THE AGENT MADE, AND IT IS
          // RECORDED (#33, aoi-trace/0.8): until 1.1 it left no event.
          obs = yield { tool: 'rejected', name: tu.name, reason: 'unknown_tool' };
          summary = `there is no tool named ${tu.name}`;
        }
        if (typeof summary === 'string' && summary.length > 20000) summary = summary.slice(0, 20000) + LF + '[truncated by the harness]';
        results.push({ type: 'tool_result', tool_use_id: tu.id, content: summary });
        if (obs?.hint) hintTexts.push(obs.hint);
      }
      messages.push({ role: 'user', content: [...results, ...hintTexts.map((t) => ({ type: 'text', text: `[from the harness] ${t}` }))] });
    }
  },
  // BOTH HALVES OF THE OPEN, IN ONE RUN. It searches, opens the top-ranked
  // doc_id — one the corpus certainly holds, since the retriever just named it
  // — and then opens THAT SAME id with a path segment dropped. That is not an
  // invented case: p3's one aborted run asked for a doc_id exactly one segment
  // off from the one the retriever had handed it a turn earlier.
  //
  // Why both halves have to be in one stub: a miss answers null, and a harness
  // that answered null to EVERY open would satisfy a miss-only control without
  // serving a single document. The hit is what makes the miss mean something.
  'stub-bad-open': function* () {
    const found = yield { tool: 'search', query: 'state' };
    const real = (found?.results ?? [])[0] ?? '';
    yield { tool: 'open', doc_id: real };
    // Drop one segment, the way a model mis-copies a long repetitive id.
    const parts = real.split('/');
    yield { tool: 'open', doc_id: parts.length > 2 ? [parts[0], ...parts.slice(2)].join('/') : `${real}.nowhere` };
  },
  // Searches for AOI_STUB_QUERY, opens what ranked first, then writes the
  // reference and submits: the run that shows which pool pull searched and what
  // a doc.open of the top document carries (audit §251, C3), and still ends
  // green so the trace's other events are the ordinary ones.
  'stub-search-open': function* (view) {
    const found = yield { tool: 'search', query: String(process.env.AOI_STUB_QUERY ?? '') };
    const top = (found?.results ?? [])[0];
    if (top) yield { tool: 'open', doc_id: top };
    yield { tool: 'write', files: view.reference() };
    yield { tool: 'submit' };
  },
  // Throws mid-run: the crash path the first live smoke actually took. The
  // harness must turn the throw into an abort and still reach the run-end
  // checkpoint, the ledger where one is owed, and a validating trace.
  'stub-throw': function* () {
    yield { tool: 'read', file: 'package.json' };
    throw new Error('the stub threw on purpose');
  },
  // Reads without ever submitting: the run that exercises idle detection and
  // the run-end checkpoint of a run that never submitted.
  'stub-idle': function* (view) {
    let obs = null;
    let i = 0;
    while ((obs?.hints ?? []).length < 1 && i < view.rule.run_limit - 2) {
      obs = yield { tool: 'read', file: 'package.json' };
      i += 1;
    }
  },
};

// ---- the run ---------------------------------------------------------------------
async function main() {
  // THE ARGUMENTS ARE CHECKED BEFORE ANYTHING IS READ, WRITTEN OR SPENT (issue
  // #19). Until 1.1 an argument the harness did not know was ignored and the run
  // went ahead on the defaults, which for a paid driver is a paid run.
  guardArgs(import.meta.url, {
    string: ['--driver', '--model', '--effort', '--n-sub', '--run-limit', '--wall-clock-min', '--token-limit', '--n-stall', '--n-idle', '--idle-counts', '--call-timeout-ms', '--condition', '--tau', '--variant', '--trial', '--seed', '--work', '--out', '--series', '--start-tree'],
    boolean: ['--keep', '--keep-submissions'],
    positionals: 2,
  });
  const positional = args.filter((a, i) => !a.startsWith('--') && (i === 0 || !args[i - 1].startsWith('--')));
  const [taskId, framework] = positional;
  const driverName = flag('--driver', 'stub-green');
  // The smoke model, decided with the cap: claude-haiku-4-5, and the default
  // the stub drivers still run under. Paid Stage 4 runs are at the panel's
  // slice_model from audit §215 on, which the pilot plan passes explicitly.
  const model = flag('--model', 'claude-haiku-4-5');
  if (!taskId || !framework) {
    console.error('usage: node tools/harness.mjs <task-id> <framework> [--driver stub-green|stub-stall|stub-idle] [--condition pull|c1] ...');
    process.exit(2);
  }
  // AN EFFORT OVERRIDE MEASURES THE LEVER; IT IS NOT A SECOND DEFAULT (audit
  // §216). --effort replaces the effort REQUESTS pins, for this run only, on a
  // model whose configuration carries an effort at all, and the ledger entry
  // records the effort the run was sent. Both refusals come before the valve,
  // so a typo cannot reach a paid call and a refused override spends nothing.
  const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];
  const effortFlag = flag('--effort', null);
  if (effortFlag !== null && !EFFORTS.includes(effortFlag)) {
    console.error(`REFUSED: no effort level "${effortFlag}" — the levels are ${EFFORTS.join(', ')}.`);
    process.exit(2);
  }
  if (effortFlag !== null && !REQUESTS[model]?.effort) {
    console.error(`REFUSED: --effort on "${model}", which is configured without an effort — there is no pinned effort to override.`);
    process.exit(2);
  }
  const request = REQUESTS[model] ? { ...REQUESTS[model], ...(effortFlag ? { effort: effortFlag } : {}) } : null;
  const valve = spendValve(driverName, model);
  const driver = DRIVERS[driverName];
  if (!driver) { console.error(`no driver "${driverName}"`); process.exit(2); }

  const rule = {
    n_sub: Number(flag('--n-sub', RULE.n_sub)),
    run_limit: Number(flag('--run-limit', RULE.run_limit)),
    wall_clock_min: Number(flag('--wall-clock-min', RULE.wall_clock_min)),
    token_limit: Number(flag('--token-limit', RULE.token_limit)),
    n_stall: Number(flag('--n-stall', RULE.n_stall)),
    n_idle: Number(flag('--n-idle', RULE.n_idle)),
    idle_counts: flag('--idle-counts', RULE.idle_counts),
    call_timeout_ms: Number(flag('--call-timeout-ms', REQUESTS[model]?.call_timeout_ms ?? RULE.call_timeout_ms)),
  };
  // §3's condition grid, by its own names. C0 is "τ = 0 with ρ = none" — bare
  // correctness with no documents (§5.2-P's premise). C1 opens the push
  // channel at a budget and closes the pull one. C2 is "documents reachable,
  // no push budget" (§5.2 on why a C2 failure is a property of the framework
  // and a C0 failure is an absence of training-corpus knowledge). `pull` is
  // kept as the name C2 was reached by before the grid's names were used here,
  // so the traces already on disk stay re-runnable under the name that made
  // them.
  //
  // C-MIX (§3.5) is the unscored condition beside the grid: a generic standing
  // push — corpus/c-mix.json, the set Stage 3 froze and tools/check-c-mix.mjs
  // verifies to carry no trap-target norm — truncated to τ_mix, with clean
  // pull. τ_mix equals §3.2's base push budget by registration (§6.4), so it is
  // not a flag. The harness had no such condition until audit §223.
  // C3 (§3.2, §3.4) is C2 over the ADVERSARIAL corpus: "the clean corpus plus
  // synthesized third-party noise" (corpus/adversarial.json's own _what), the
  // same fixed retriever ranking over both. Stage 5's allocation runs it for
  // Migration and Trap (§4.2), and the harness had no such condition until
  // audit §251.
  const CONDITIONS = {
    c0: { tau: 0, pull: 'none' },
    c1: { tau: null, pull: 'none' },
    c2: { tau: 0, pull: 'clean' },
    pull: { tau: 0, pull: 'clean' },
    c3: { tau: 0, pull: 'adversarial' },
    cmix: { tau: 8000, pull: 'clean' },
  };
  // `fail` is defined before the condition is read: the refusal of an unknown
  // condition called it from above its own declaration, so a typo threw a
  // ReferenceError instead of saying what was wrong (found at audit §223).
  const fail = (why) => { console.error(`RUN NOT STARTED: ${why}`); process.exit(1); };
  if (!['unchanging_steps', 'every_step'].includes(rule.idle_counts)) fail(`no idle_counts "${rule.idle_counts}" — it is unchanging_steps (1.1) or every_step (0.7)`);
  const condition = flag('--condition', 'c2');
  if (!CONDITIONS[condition]) fail(`no condition "${condition}" — §3's grid is c0, c1, c2, c3, and §3.5 adds cmix`);
  if (condition === 'cmix' && args.includes('--tau')) fail('τ_mix is registered (§6.4: the base push budget) and is not a flag');
  const tau = condition === 'c1' ? Number(flag('--tau', 8000)) : condition === 'cmix' ? CONDITIONS.cmix.tau : 0;
  const pullChannel = CONDITIONS[condition].pull;
  // C-MIX RUNS THE VARIANT FROZEN WITH ITS SET, NOT ONE A FLAG NAMES (§3.5,
  // audit §239): "one paraphrase variant per task — the variant carrying the
  // smallest published variant ID, frozen and published with the C-mix
  // document set". corpus/c-mix.json carries it and tools/check-c-mix.mjs
  // checks it is that variant for every task C-mix runs; a --variant that names
  // another is refused, as a --tau is, rather than silently run.
  const cmixVariant = () => {
    const v = JSON.parse(readFileSync(join(ROOT, 'corpus', 'c-mix.json'), 'utf8')).variant;
    if (typeof v !== 'string' || !v) fail('corpus/c-mix.json freezes no variant, and §3.5 runs C-mix at the one frozen with its set');
    return v;
  };
  const variant = condition === 'cmix' ? cmixVariant() : flag('--variant', 'v1');
  if (condition === 'cmix' && args.includes('--variant') && flag('--variant', '') !== variant) {
    fail(`C-mix runs the variant frozen with its document set (§3.5), ${variant}, and --variant asked for ${flag('--variant', '')}`);
  }
  const trial = Number(flag('--trial', 1));
  const seed = Number(flag('--seed', 0));

  const specPath = join(ROOT, 'tools', 'pair-specs', `${framework}.${taskId}.json`);
  if (!existsSync(specPath)) {
    console.error(`no ${specPath} — the harness runs the tasks the pair specs can scaffold`);
    process.exit(2);
  }
  const spec = JSON.parse(readFileSync(specPath, 'utf8'));
  const manifest = JSON.parse(readFileSync(join(ROOT, 'tasks', taskId, 'task.json'), 'utf8'));
  // §3.5: "Stage 4 pilot only, on Generation and Trap tasks".
  if (condition === 'cmix' && !['Generation', 'Trap'].includes(manifest.type)) fail(`C-mix runs on Generation and Trap tasks (§3.5), and ${taskId} is ${manifest.type}`);

  // A COMPREHENSION TASK IS ACCEPTED ON ITS ANSWER, AND THE ACCEPTANCE SET IS
  // READ DIRECTLY. §4.5-e makes the three parts of the answer three
  // independently failable core assertions, and they live in the task's frozen
  // assertions.mjs as CORE. The task's core/<fw>/core.test.ts cannot serve a
  // RUN: it reads `key.answer` — the key against itself — which is what §3.6's
  // gate 3 asks (the reference passes its own set) and says nothing about a
  // submitted answer. So the harness runs CORE against the submission itself,
  // using the frozen assertions and the frozen key unchanged. That gap is a
  // finding, not a workaround: §4.5-c does not say how a Comprehension
  // acceptance set receives artifact.snapshot.answer, and 0.7 should.
  const isComprehension = manifest.type === 'Comprehension';
  // A STAGE OF A CONTINUOUS-CHANGE SERIES (§10-1, #12, audit §327). --series
  // <id>:<stage>:<stages>:<own|reference> runs this task as that stage, which its
  // manifest's series has to name; the run is unscored and its header carries the
  // series (§2.1). An own start is the tree the previous stage last submitted,
  // handed over with --start-tree in place of the task's own starting tree; a
  // reference start is the task's own (stage 1 always, and a stage whose previous
  // stage submitted nothing).
  const seriesArg = flag('--series', null);
  const startTreeDir = flag('--start-tree', null);
  let series = null;
  if (seriesArg !== null) {
    const sm = /^([a-z0-9-]+):(\d+):(\d+):(own|reference)$/.exec(seriesArg);
    if (!sm) fail(`--series is <id>:<stage>:<stages>:<own|reference>, not ${seriesArg}`);
    series = { id: sm[1], stage: Number(sm[2]), stages: Number(sm[3]), start: sm[4] };
    const ms = manifest.series ?? null;
    if (!ms || ms.id !== series.id || ms.stage !== series.stage || ms.stages !== series.stages) fail(`${taskId} is not stage ${series.stage} of ${series.stages} of series ${series.id} (its manifest's series is ${JSON.stringify(ms)})`);
    if (series.start === 'own' && !startTreeDir) fail('a stage started from its own earlier tree needs --start-tree');
    if (series.start === 'reference' && startTreeDir) fail("a stage started from the reference is handed the task's own starting tree, and --start-tree names another");
    if (series.stage === 1 && series.start === 'own') fail('stage 1 of a series starts from the reference');
  }
  if (startTreeDir !== null && !series) fail('--start-tree hands over a stage of a continuous-change series, and --series names none');
  if (startTreeDir !== null && !existsSync(startTreeDir)) fail(`no tree at --start-tree ${startTreeDir}`);
  let answerKey = null;
  let answerSchema = null;
  let CORE = null;
  let isWellFormed = null;
  // EVERY MEMBER THE RUN READS IS RESOLVED BEFORE ANYTHING IS INSTALLED (audit
  // §321). tools/lib/withheld.mjs reads a withheld file only where this
  // repository's record names it by its digest, and refuses otherwise; resolving
  // here refuses such a run before the scaffold is installed, not after.
  for (const rel of [`tasks/${taskId}/variants/${variant}.md`, spec.task.core_dir, spec.task.assertions,
    ...(isComprehension ? ['key.json', 'schema.json'].map((n) => `tasks/${taskId}/answer/${variant}/${n}`) : [])]) {
    if (!rel) continue;
    try { memberPath(ROOT, String(rel).split(String.fromCharCode(92)).join('/')); } catch (e) { fail(e.message); }
  }
  // THE KEY AND THE VOCABULARY ARE THE VARIANT'S (audit §242). Each paraphrase
  // variant of a Comprehension task asks its own question and carries its own
  // answer under tasks/<task>/answer/<variant>/ — v2's prompt says "Answer
  // against the schema in answer/v2/schema.json". The pair spec's answer_dir
  // names one directory, answer/v1, which the gate and pair measurements read
  // (the public variant); until §242 the harness read it for every run, so a
  // v2 run was handed v1's labels as the submit_answer enum and graded against
  // v1's key. p26 found it: t-clear-while-filtered at v2 went 0/25, the right
  // v2 answer having no label to be written in. A variant with no answer of its
  // own is refused rather than graded against another's.
  let answerDir = null;
  if (isComprehension) {
    if (!spec.task.answer_dir) fail(`${taskId} is a Comprehension task and its pair spec names no answer_dir`);
    answerDir = join('tasks', taskId, 'answer', variant);
    for (const name of ['key.json', 'schema.json']) {
      if (!existsSync(memberPath(ROOT, `${answerDir.split(String.fromCharCode(92)).join('/')}/${name}`))) fail(`${taskId} is a Comprehension task and variant ${variant} has no ${name} under ${answerDir} — a variant is graded against its own answer, not another's`);
    }
    const answerAt = (name) => memberPath(ROOT, `${answerDir.split(String.fromCharCode(92)).join('/')}/${name}`);
    answerKey = JSON.parse(readFileSync(answerAt('key.json'), 'utf8')).answer;
    answerSchema = JSON.parse(readFileSync(answerAt('schema.json'), 'utf8'));
    ({ CORE, isWellFormed } = await import(pathToFileURL(memberPath(ROOT, spec.task.assertions)).href));
    if (!Array.isArray(CORE) || CORE.length === 0) fail(`${spec.task.assertions} exports no CORE assertions`);
    if (typeof isWellFormed !== 'function') fail(`${spec.task.assertions} exports no isWellFormed`);
  }
  // A VARIANT THE TASK DOES NOT CARRY IS REFUSED (audit §242). promptFor skips
  // a variant file it cannot find, so a misspelt --variant ran the task with no
  // question in its prompt and stamped the misspelling as the variant it ran.
  if (!existsSync(memberPath(ROOT, `tasks/${taskId}/variants/${variant}.md`))) fail(`${taskId} carries no paraphrase variant ${variant} (no tasks/${taskId}/variants/${variant}.md)`);

  const corpus = load();
  // THE POOL PULL SEARCHES AND OPENS. Under C3 it is the adversarial corpus —
  // the sealed corpus plus the synthesized noise of corpus/adversarial.json —
  // and under every other open-pull condition the sealed corpus alone. The
  // retriever ranks over the pool it is handed, its statistics included, which
  // is what "the same fixed retriever over the adversarial corpus" means. A
  // noise document has no version of its own in the manifest's sense, and
  // doc.open requires a version_tag: a Q&A document is written in a superseded
  // version's idiom and carries that version (idiom_of); a blog document is
  // false of every version and carries `<framework>@unversioned`. Neither tag
  // can enter §5.2-R's R3 marker, which reads the gold set's opens alone, and
  // the noise/ prefix is what tells a noise document from an official one in a
  // trace (corpus/adversarial.json's _doc_ids_are_prefixed).
  let pool = corpus;
  if (pullChannel === 'adversarial') {
    const advPath = process.env.AOI_ADVERSARIAL_PATH || join(ROOT, 'corpus', 'adversarial.json');
    if (!existsSync(advPath)) fail(`C3 runs over the adversarial corpus and there is no ${advPath}`);
    const adv = JSON.parse(readFileSync(advPath, 'utf8'));
    const clean = new Set(corpus.documents.map((d) => d.doc_id));
    const noise = (adv.documents ?? []).map((d) => ({
      doc_id: d.doc_id, framework: d.framework, standing: 'noise',
      version_tag: d.idiom_of ?? `${d.framework}@unversioned`, _text: d.text ?? '',
    }));
    if (!noise.length) fail(`${advPath} holds no noise document, and C3 is the clean corpus plus noise`);
    const seen = new Set();
    for (const d of noise) {
      if (seen.has(d.doc_id)) fail(`the adversarial corpus holds ${d.doc_id} twice, so an open of it would not say which document it served`);
      seen.add(d.doc_id);
      if (!String(d.doc_id).startsWith('noise/')) fail(`the adversarial document ${d.doc_id} does not carry the noise/ prefix that tells it from an official one`);
      if (clean.has(d.doc_id)) fail(`the adversarial document ${d.doc_id} collides with a sealed-corpus doc_id`);
      if (!d._text) fail(`the adversarial document ${d.doc_id} has no text`);
    }
    pool = { ...corpus, documents: [...corpus.documents, ...noise] };
  }
  const catalog = JSON.parse(readFileSync(join(ROOT, 'catalog', 'core-norms.json'), 'utf8'));
  const admission = JSON.parse(readFileSync(join(ROOT, 'catalog', 'admission.json'), 'utf8'));
  const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
  const fwVersion = (panel.proposed ?? []).find((f) => f.framework === framework)?.version ?? '?';
  const TS = await parser();
  const HARNESS = harnessSelf(TS, ROOT);

  // THE FRAMEWORK A RUN MEETS IS THE ONE THE PANEL FROZE (§3.6, §9-4; audit
  // §223). Until §223 every run scaffolded afresh — `npm create vite@latest`,
  // `sv@latest`, a caret range resolved on the day — so the framework was
  // whatever was newest that day while the trace stamped the panel's version:
  // every react run from 2026-09-09 met 19.3, and SvelteKit 3 had stopped the
  // svelte references building at all. tools/build-scaffolds.mjs rebuilt each
  // scaffold as the gate run resolved it and froze it, lockfile and all; it is
  // laid in here, refused if a byte moved, and installed with npm ci.
  // AOI_SCAFFOLDS_PATH points the self-test at a mutated copy, as
  // AOI_LEDGER_PATH points it at a fresh ledger; every check below still
  // applies, and the digest the trace stamps is recomputed from the files.
  const scaffoldDir = join(process.env.AOI_SCAFFOLDS_PATH || join(ROOT, 'tools', 'scaffolds'), framework);
  if (!existsSync(join(scaffoldDir, 'scaffold.json'))) fail(`no frozen scaffold for ${framework} — tools/build-scaffolds.mjs makes it`);
  const scaffold = JSON.parse(readFileSync(join(scaffoldDir, 'scaffold.json'), 'utf8'));
  for (const f of scaffold.files) {
    const p = join(scaffoldDir, 'files', ...f.path.split('/'));
    if (!existsSync(p) || sha(readFileSync(p)) !== f.sha256) fail(`the frozen ${framework} scaffold does not match its record at ${f.path}`);
  }
  const scaffoldId = scaffoldDigest(scaffold.files);
  if (scaffoldId !== scaffold.digest) fail(`the frozen ${framework} scaffold's digest is ${scaffoldId} and its record says ${scaffold.digest}`);
  if (scaffold.frozen_version !== fwVersion) fail(`the frozen ${framework} scaffold carries ${scaffold.frozen_version} and the panel freezes ${fwVersion}`);

  // ---- scaffold -------------------------------------------------------------------
  const workRoot = flag('--work', tmpdir());
  mkdirSync(workRoot, { recursive: true });
  const work = mkdtempSync(join(workRoot, `aoi-run-${framework}-`));
  // --keep-submissions keeps <work>/submissions/<n> — each submitted tree as it
  // was graded, its own files and nothing installed — and removes the project
  // when the run ends, unless --keep asks for that too. Until audit §244 it
  // implied --keep, so a pilot that kept submissions kept every run's
  // node_modules as well: part (b)'s D arm needs 200 runs' artifacts, which
  // are kilobytes, and would have kept tens of gigabytes to get them.
  const keepSubmissions = args.includes('--keep-submissions');
  const proj = join(work, spec.project_dir || 'app');
  for (const f of scaffold.files) {
    const to = join(proj, ...f.path.split('/').map((p) => (p === '_gitignore' ? '.gitignore' : p)));
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(join(scaffoldDir, 'files', ...f.path.split('/')), to);
  }

  // §3.1: the framework's scaffold documentation is removed from the working
  // tree under C0 and C1, and on the trap tasks under every condition. What the
  // scaffold placed is what is there before the task is. Until §223 this read
  // `tau > 0` and removed it under C1 alone, so every C0 arm and the trap arm
  // ran with the framework's README in the tree.
  const scaffoldDocs = walkTree(proj).filter((f) => /\.(md|mdx|txt)$/i.test(f));
  const removesDocs = condition === 'c0' || condition === 'c1' || manifest.type === 'Trap';
  if (removesDocs) for (const f of scaffoldDocs) rmSync(join(proj, f), { force: true });
  // What a read of which is a doc.open with scaffold: true (§2.2), where they stay.
  const scaffoldDocSet = new Set(removesDocs ? [] : scaffoldDocs);

  // THE STARTING TREE IS WHAT §9-4 SAYS THE TASK IS HANDED OVER IN. A
  // Modification or Migration task hands over start/; a Generation task hands
  // over the bare scaffold, because the subject writes the code. A
  // COMPREHENSION TASK HANDS OVER THE REFERENCE: the code is the subject of
  // the question, not the thing to be produced (§4.5-b), the prompt says to
  // read the code in this repository, and §3.6's gate 3 already runs against
  // the reference laid in. Pilot P2 ran before this line existed and measured
  // eight runs answering about code that was not in the tree (§170).
  //
  // THE FILES A PROMPT SAYS ARE ALREADY IN THE TREE ARE IN IT (audit §224).
  // Three Generation tasks and a selected trap name a file under src/lib/ as
  // already in the tree — the tallies, the basket, the store, the service the
  // rows come from — and their core sets read what those files hold, while the
  // run was handed the bare scaffold: the subject wrote them, guessing, and
  // t-reload-key's core set wants the rows Alpha, Bravo and Charlie that only
  // the service it was never given answers with. The manifest's `given` lists
  // them, and each is laid from the framework's own reference edition.
  const given = Array.isArray(manifest.given) ? manifest.given : [];
  for (const p of given) {
    const from = join(ROOT, spec.task.reference_dir, ...p.split('/'));
    if (!existsSync(from)) fail(`${taskId} gives ${p}, and the ${framework} reference does not carry it`);
    const to = join(proj, ...p.split('/'));
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(from, to);
  }
  if (startTreeDir) copyDir(startTreeDir, proj);
  else if (spec.task.start_dir) copyDir(join(ROOT, spec.task.start_dir), proj);
  else if (isComprehension) copyDir(join(ROOT, spec.task.reference_dir), proj);

  // The frozen lockfile already holds the core set's own packages (the pair
  // spec's core_install, resolved at the same instant), so one npm ci installs
  // everything, and the framework installed is checked rather than assumed.
  let step = sh('npm ci --no-audit --no-fund', proj);
  if (step.status !== 0) fail(`install failed: ${step.tail.split(LF)[0]}`);
  let installedVersion = null;
  try { installedVersion = JSON.parse(readFileSync(join(proj, 'node_modules', ...spec.version_from.split('/'), 'package.json'), 'utf8')).version; } catch { /* refused below */ }
  if (installedVersion !== fwVersion) fail(`${spec.version_from} installed as ${installedVersion ?? 'nothing'}, and the panel freezes ${fwVersion}`);
  // The core set from the private repository where it holds it (carry-forward 24).
  copyDir(memberPath(ROOT, spec.task.core_dir), join(proj, '__core__'));
  copyFileSync(memberPath(ROOT, spec.task.assertions), join(proj, '__core__', 'assertions.mjs'));
  // The variant's own key and schema, the ones the run is graded against.
  if (answerDir) {
    for (const name of ['key.json', 'schema.json']) copyFileSync(memberPath(ROOT, `${answerDir.split(String.fromCharCode(92)).join('/')}/${name}`), join(proj, '__core__', name));
  }

  // WHERE THE AGENT MAY READ AND WRITE: the project, less the core set.
  const inTree = (rel) => {
    const abs = resolve(proj, String(rel ?? ''));
    const r = relative(proj, abs);
    if (!r || r.startsWith('..') || isAbsolute(r)) return false;
    return !['__core__', '__shipped__'].includes(r.split(/[\\/]/)[0]);
  };
  // THE AGENT'S TOOLS (audit §294): build and run_tests under C2 and C3 on a
  // code task. The shipped tests run under the runner manifest the task
  // freezes beside them (§4.5-c, §9-4), laid into the tree at handover so that
  // the repository carries what discovers its own tests.
  const execTools = (condition === 'c2' || condition === 'pull' || condition === 'c3') && !isComprehension;
  // TWO FORMS OF SHIPPED SET (audit §303). From 1.1 a task's shipped tests are
  // files under shipped/<framework>/files/, laid into the tree here — before the
  // starting tree is recorded, so they are what the task hands over — with their
  // runner manifest at runner_manifest.config_in_tree. The two Repair tasks keep
  // theirs in the starting tree, with the manifest laid in beside them.
  const shippedDir = join(ROOT, 'tasks', taskId, 'shipped', framework, 'files');
  const inTreeConfig = manifest.runner_manifest?.config_in_tree;
  if (inTreeConfig && existsSync(shippedDir)) {
    copyDir(shippedDir, proj);
    // The shipped tests' plumbing — the framework's mount shim and setup — sits
    // beside the tree as __shipped__/, which the agent can neither read nor write
    // and the snapshot does not hold, as __core__ is (audit §303).
    const plumbing = join(ROOT, 'tasks', taskId, 'shipped', framework, 'harness');
    if (existsSync(plumbing)) copyDir(plumbing, join(proj, '__shipped__'));
  }
  const SHIPPED_CONFIG = inTreeConfig && existsSync(shippedDir) ? inTreeConfig : 'vitest.shipped.config.ts';
  const shippedConfig = (() => {
    if (inTreeConfig && existsSync(shippedDir)) return existsSync(join(proj, ...inTreeConfig.split('/'))) ? join(proj, ...inTreeConfig.split('/')) : null;
    const declared = String(manifest.runner_manifest?.discovers ?? '').split(/[ ,]+/)[0];
    if (!declared || !/vitest\.config\.[cm]?[jt]s$/.test(declared)) return null;
    const from = join(ROOT, 'tasks', taskId, ...declared.replace('<framework>', framework).split('/'));
    if (!existsSync(from)) return null;
    copyFileSync(from, join(proj, 'vitest.shipped.config.ts'));
    return from;
  })();

  const REPORT = '__core__/report.json';
  function runCore() {
    const reportPath = join(proj, REPORT);
    try { rmSync(reportPath, { force: true }); } catch { /* not there */ }
    const r = sh(`${spec.core} --reporter=json --outputFile=${REPORT}`, proj);
    let assertions = [];
    if (existsSync(reportPath)) {
      try {
        const report = JSON.parse(readFileSync(reportPath, 'utf8'));
        assertions = (report.testResults ?? []).flatMap((file) =>
          (file.assertionResults ?? []).map((a) => ({ test_id: a.title ?? a.fullName, passed: a.status === 'passed' })));
      } catch { /* an unreadable report leaves assertions empty, and coreOf below fills it */ }
    }
    return { status: r.status, assertions: coreOf(assertions) };
  }
  // §2.2: core[] holds one entry per independently failable core assertion,
  // and "its length is that assertion count and is constant across the
  // submissions of a run". A tree vitest cannot load leaves it nothing
  // to report, and until 0.7's Stage 4 this harness emitted an empty core[]
  // for it — a length the run's other submissions did not have, which
  // §2.3's green distance then read as 0 and the stall counter as a shrink
  // (p5, t-saved-notes s1: two such submissions, and a hint one submission
  // late). The assertion ids are the task's, registered in its manifest
  // (§4.5-c's deliverable), so a submission the runner could not grade
  // carries every one of them failing — which is what it is.
  const coreOf = (assertions) => {
    if (assertions.length) return assertions;
    const ids = Array.isArray(manifest.core_assertions) ? manifest.core_assertions : [];
    return ids.map((id) => ({ test_id: id, passed: false }));
  };
  const runBuild = () => sh(spec.build, proj).status === 0;
  const runBuildFull = () => { const r = shFull(spec.build, proj); return { ok: r.status === 0, output: r.output, ms: r.ms }; };
  // A TREE THAT DOES NOT BUILD IS ONE THE ACCEPTANCE SET COULD NOT BE RUN
  // AGAINST (§2.2, 0.8; audit §255): "Where the acceptance set could not be run
  // at all, core[] carries each of the task's registered assertions with
  // passed: false. A tree that does not build produces that state, the length
  // holds through it, and green is false because an entry failed." The core
  // suite is run in the built tree (§4.5-c), and this harness ran vitest on
  // the tree whatever its build did. vitest transpiles file by file and the
  // build type-checks the whole tree, so a tree with a type error that no core
  // test loads passed every assertion. exec.accept then said green, §2.3's
  // green distance read 0 and closed the ladder's domain, and the checkpoint
  // said a core assertion passed. That happened to 145 submissions over the
  // pilots, 22 of them at 0.9 (three of p26's first submissions and one of
  // p28's). Every grading of a code tree goes through treeCore: the baseline,
  // each submission, each checkpoint.
  const treeCore = (buildOk) => (buildOk ? runCore().assertions : coreOf([]));
  const gradeTree = () => {
    const buildOk = runBuild();
    return { buildOk, core: treeCore(buildOk) };
  };

  // ---- the starting tree and the checkpoint trees (§2.2's evidential test; audit §255)
  //
  // §2.2: a checkpoint is evidential "where the working tree differs from the
  // tree the run started from", in a hunk that is not formatting-only, with
  // the task's shipped tests subtracted, "taken on the tree as it stands at
  // the checkpoint before the harness's own build runs"; and gates are the
  // disjunction over the evidential checkpoints. This harness marks every
  // checkpoint evidential, and the subtraction waits on a rule 0.9 has not yet
  // fixed: which test files a run's readings leave out. What cannot wait is
  // the evidence. The trees at the hint and run-end checkpoints were never
  // kept, so the test could not have been computed after the run. Each
  // checkpoint now keeps the files of its tree that differ from the starting
  // tree, taken before the harness builds, and the starting side of each such
  // file, beside the trace in <trace>.checkpoints/. Scoring computes
  // evidential and the gates from them. The trace's evidential stays true
  // until scoring does that.
  //
  // The starting tree is read here, before any build of the harness's own,
  // and this one reading is also what §4.4's predicate diffs against.
  const startTree = new Map(walkTree(proj).map((p) => [p, readFileSync(join(proj, p))]));
  const startSha = new Map([...startTree].map(([p, bytes]) => [p, sha(bytes)]));
  const treeBlobs = new Map();
  const treeCheckpoints = [];
  const keepTree = (kind) => {
    const changed = {};
    const now = walkTree(proj);
    for (const p of now) {
      const bytes = readFileSync(join(proj, p));
      const s = sha(bytes);
      if (startSha.get(p) === s) continue;
      changed[p] = s;
      treeBlobs.set(s, bytes);
    }
    const present = new Set(now);
    const deleted = [...startSha.keys()].filter((p) => !present.has(p));
    treeCheckpoints.push({ index: treeCheckpoints.length + 1, kind, changed, deleted });
  };

  // new_regressions is measured against the tree the task hands over (§2.2),
  // so the baseline is that tree's passed set — and only a task that hands one
  // over has a baseline at all.
  let baseline = new Set();
  if (spec.task.start_dir || given.length || startTreeDir) {
    for (const a of gradeTree().core) if (a.passed) baseline.add(a.test_id);
  }
  // The tree a stage of a series starts from, hashed as a submission is (§2.2).
  const fromTreeHash = series ? sha(walkTree(proj).map((f) => `${f} ${readFileSync(join(proj, f), 'utf8')}`).join(LF)) : null;

  // ---- the trace -------------------------------------------------------------------
  const events = [];
  // ---- the stamp's content-side fields name what the run ran under (audit §252)
  //
  // §7.2's version stamp is read out of these fields (§2.1), and three of them
  // were literals — tasks '0.6', weights and registry 'none' — while corpus
  // named the sealed corpus alone where §2.1 has it cover the adversarial
  // corpus and the C-mix document set too. Each now names its frozen object,
  // checked on the way in: a frozen file that no longer hashes to its digest,
  // or a run whose own task directory moved since tasks@v was frozen, stamps
  // what it is — "unfrozen — …" — rather than a name it does not hold. The run
  // is not refused for it: a task under repair is run to confirm the repair
  // (audit §228's p19), and a reader of scored runs refuses the stamp instead.
  //
  // §254 brought the other three content-bearing fields under the same rule.
  // harness had been this file's own digest, so the pair spec a run reads, the
  // modules that pick its C1 bundle and lay its scaffold, and §10-1's allocation
  // moved under an unchanged stamp (§224 gave react's L4 trap its starting tree
  // and no field changed): it is now harness@v of catalog/harness-<v>.json. The
  // registry object carries the hint ladder's steps, which §2.1 puts in that
  // group. catalog had been the FW versions the catalog was classified against:
  // it now leads with a digest of the catalog's content, the admission record
  // the hints word each norm from among it. The fields are computed in
  // tools/lib/stamps.mjs, which the pilot asks before Stage 5 spends.
  const CATALOG = process.env.AOI_CATALOG_PATH || join(ROOT, 'catalog');
  const stamps = {
    harness: harnessStamp({ T: TS, root: ROOT, catalogDir: CATALOG, framework, taskId, self: HARNESS }),
    corpus: corpusStamp({ root: ROOT, sealedVersion: corpus.version }),
    catalog: catalogStamp({ root: ROOT, classifiedAgainst: catalog.catalog_version }),
    tasks: tasksStamp({ root: ROOT, catalogDir: CATALOG, taskId }),
    weights: weightsStamp({ catalogDir: CATALOG }),
    registry: registryStamp({ root: ROOT, catalogDir: CATALOG }),
  };

  const checkpoints = [];
  const trace = {
    schema: 'aoi-trace/0.8',
    run: {
      index_version: INDEX_VERSION,
      // THE TASK'S OWN VERSION AND SIDE (carry-forward 17, #33). Both were
      // constants until 1.1: every run wrote version 0.6 and variant public,
      // and 0.9's 2,800 held-out runs carry the wrong label. The side is read
      // from the manifest's variant_split against the prompt variant run.
      task: { id: taskId, version: String(manifest.version ?? stamps.tasks), variant: sideOf(manifest, variant) },
      framework: { name: framework, version: installedVersion },
      model: driverName.startsWith('stub-') ? { name: 'stub', version: driverName } : { name: model, version: model },
      components: {
        harness: stamps.harness,
        corpus: stamps.corpus,
        retriever: RETRIEVER,
        catalog: stamps.catalog,
        tasks: stamps.tasks,
        weights: stamps.weights,
        registry: stamps.registry,
        judge: JUDGE,
        tokenizer: TOKENIZER,
        // §3.1 derives the removed set from `mode` and `framework.version`, so
        // the frozen scaffold the run was laid on is named here (audit §223).
        mode: `documented default development configuration (§3.6); scaffold ${framework}@${scaffoldId}`,
      },
      condition: { tau, pull: pullChannel },
      prompt_variant: variant,
      seed,
      trial,
      // WHAT THIS RUN EXECUTED UNDER, WHICH IS NOT NECESSARILY WHAT §6.4
      // REGISTERS (§2.1, added at 0.7). Hole #10 was that no field carried
      // them: §184 could not apply §2.2's status rule to 77 traces, because
      // the rule reads each run's run_limit and no trace held one — a registry
      // row published once per version cannot say which value a given run ran.
      knobs: {
        n_sub: rule.n_sub,
        N_stall: rule.n_stall,
        N_idle: rule.n_idle,
        run_limit: { wall_clock: rule.wall_clock_min, tokens: rule.token_limit, tool_calls: rule.run_limit },
        idle_counts: rule.idle_counts,
      },
      ...(series ? { series: { ...series, from_tree_hash: fromTreeHash } } : {}),
    },
    events,
  };

  // ---- §4.4's injection events (audit §255) ----------------------------------------
  //
  // A Repair task is handed over with deliberately injected errors, and "the
  // harness emits exactly one inject.localized per injected error, with correct
  // = false when the agent never localizes it" (§4.4). V's error observation
  // rate reads those events over a denominator "fixed by the harness before the
  // run starts and never conditioned on submission" (§5.2-V). So the run opens
  // with one inject.seed per record, before the agent acts, and closes with one
  // inject.localized per record, decided by tools/lib/localize.mjs over the
  // highest-indexed submission. The harness emitted neither event until §255:
  // the view had no input in any trace, and Stage 4's slice never computed it,
  // so nothing showed the gap. The records are tasks/<id>/injections.json,
  // frozen with the task under tasks@v. A Repair task without them, or a record
  // whose span is not in the tree this run is handed, stops the run before it
  // starts, because the denominator would be wrong for every run of the task.
  const injectionsPath = join(ROOT, 'tasks', taskId, 'injections.json');
  const isRepair = manifest.type === 'Repair';
  if (isRepair !== existsSync(injectionsPath)) {
    fail(isRepair
      ? `${taskId} is a Repair task and carries no injections.json (§4.4)`
      : `${taskId} carries injections.json and is not a Repair task`);
  }
  const injections = isRepair ? JSON.parse(readFileSync(injectionsPath, 'utf8')).injections : [];
  const startPaths = new Set(startTree.keys());
  const startTexts = new Map();
  for (const x of injections) {
    if (!startPaths.has(x.file)) fail(`${taskId} ${x.inject_id}: ${x.file} is not in the ${framework} starting tree`);
    if (!startTexts.has(x.file)) startTexts.set(x.file, startTree.get(x.file).toString('utf8'));
    const lineCount = splitLines(startTexts.get(x.file)).length;
    if (!(x.line_start >= 1 && x.line_start <= x.line_end && x.line_end <= lineCount)) {
      fail(`${taskId} ${x.inject_id}: span ${x.line_start}-${x.line_end} is not within the ${lineCount} lines of ${x.file} at ${framework}`);
    }
    events.push({ type: 'inject.seed', inject_id: x.inject_id, kind: x.kind });
  }
  // The predicate over the latest submission; null while the run has made none.
  let localization = null;

  const prompt = promptFor(taskId, framework, variant);
  // Under C-mix the push is the frozen set in its declared order rather than a
  // retrieval, taken whole document by whole document up to τ_mix tokens, the
  // same procedure take() applies to the C1 bundle. At 324 tokens the set as
  // frozen fits whole, so nothing is truncated; the rule is applied anyway.
  const cmixBundle = () => {
    const set = JSON.parse(readFileSync(join(ROOT, 'corpus', 'c-mix.json'), 'utf8')).documents;
    const taken = [];
    let used = 0;
    for (const d of set) {
      const n = countTokens(d.text);
      if (used + n > tau) break;
      taken.push({ doc_id: d.id, text: d.text });
      used += n;
    }
    return taken;
  };
  const bundle = condition === 'cmix'
    ? cmixBundle()
    : tau > 0
      ? take(rank(prompt, corpus), corpus, tau, (d) => countTokens(d._text ?? '')).taken
          .map((t) => ({ doc_id: t.doc_id, text: corpus.documents.find((d) => d.doc_id === t.doc_id)?._text ?? '' }))
      : null;

  const byId = new Map(pool.documents.map((d) => [d.doc_id, d]));
  const norm = manifest.targets_norm ?? manifest.turns_on_norm ?? null;
  const normWords = norm ? (admission.candidates ?? []).find((c) => c.id === norm) : null;
  const ladder = JSON.parse(readFileSync(join(ROOT, 'ladder', 'steps.json'), 'utf8'));

  function checkpoint(kind) {
    // The tree as it stands before the harness's own build (§2.2), then
    // build and core, the way every tree is graded: core_passed_any is
    // "whether any core[] entry passed", and a tree that does not build has
    // none that passed.
    keepTree(kind);
    const { buildOk, core } = gradeTree();
    const cp = { kind, build_ok: buildOk, core_passed_any: core.some((a) => a.passed), evidential: true };
    checkpoints.push(cp);
    return { buildOk, core };
  }

  const hints = [];
  let ladderStep = 0;
  // C3 included (audit §251): the comment below said so before the harness
  // could run C3 at all, and the line read C2 alone.
  const ladderLive = condition === 'c2' || condition === 'pull' || condition === 'c3';
  function inject(kind) {
    // NOTHING FIRES IN A COMPREHENSION RUN, UNDER ANY CONDITION (§0.3, §2.3).
    // §0.3's green row decides that type at submission index 1 and caps it
    // there, "and the hint ladder does not fire in it ... so no later
    // submission and no injected hint can sit behind a verdict already
    // decided". The guard sits at the one choke point every detection passes
    // through, so a trigger added later cannot route around it — the harness
    // had no guard at all until §179, and `isComprehension` appeared nowhere
    // near either trigger.
    if (isComprehension) return null;
    // THE LADDER FIRES UNDER C2 AND C3 ALONE (§2.3, audit §223). "Under C0 and
    // C1 the ladder does not fire at all": a hint is documentation-derived, a
    // third channel that would break P's τ = 0 premise under C0 and put the
    // curve at an unrecorded budget under C1, and §5.2-P's one-shot window
    // forbids one before index 1 there and under C-mix. This harness guarded
    // Comprehension alone until §223, and haiku pilots p1, p3 and p6 and
    // slice_model's p11 carry hints under C0 or C1 because of it.
    if (!ladderLive) return null;
    if (ladderStep >= 3) return null; // exhausted (§2.3): further detections inject nothing
    const next = ladderStep + 1;
    if (next > 1 && !normWords) return null; // steps 2 and 3 state the norm, and this task has none
    ladderStep = next;
    const s = ladder.steps.find((x) => x.step === ladderStep);
    // A TASK WITH NO NORM GETS THE NEUTRAL STEP (carry-forward 25, audit §294).
    // Step 1 says a requirement is missing from the prompt, which on such a task
    // is untrue; 62 of the first measurement's 66 hinted runs were told it.
    const neutral = !normWords;
    const text = neutral ? ladder.neutral.template : s.template
      .replace('{observed}', normWords?.observed ?? '')
      .replace('{theme}', normWords?.theme ?? '');
    events.push({ type: 'hint.given', ladder_step: ladderStep, kind, wording: neutral ? 'neutral' : 'ladder' });
    checkpoint('hint');
    hints.push({ step: ladderStep, kind, text });
    return text;
  }

  // ---- the loop --------------------------------------------------------------------
  let invocations = 0;
  let submissions = 0;
  // The idle count: steps of the kind rule.idle_counts names since the last
  // reset (§2.3; audit §294). It replaced 0.7's invocations-since-submission.
  let idleCount = 0;
  let stallCount = 0;
  // §2.3'S GREEN DISTANCE, carried from one submission to the next. The stall
  // counter is "a count of consecutive submissions without that shrinkage",
  // and the comparison is against THE IMMEDIATE PREDECESSOR — §2.3 names the
  // running-minimum reading and declines it in its own words, because
  // comparing against the minimum closes the room a run has to restructure
  // through a deliberately worse submission. This harness kept a running set
  // of every test_id ever passed, which IS that minimum.
  let prevDistance = null;
  // THE LADDER'S DOMAIN IS THE RUN BEFORE ITS FIRST GREEN (§2.3). From the
  // first exec.accept whose green distance is 0, neither trigger fires for the
  // remainder of the run. Without the boundary a green run cannot shrink the
  // distance again, so it accumulates the stall count on every further
  // submission and the trigger fires BY CONSTRUCTION — an injection with
  // nothing left to reach, charged to a run that succeeded. §2.3 says so at
  // length; the pilot traces show it happening 19 times.
  let reachedGreen = false;
  let lastGreen = false;
  let aborted = null;
  // What stopped the run from outside, where something did (carry-forward 12).
  let externalStop = null;
  let ceiling = null;
  // Which of run_limit's three ceilings stopped the run, where one did. §2.2
  // carries it on run.end and §7.5's agent steps row publishes the breakdown.
  let ceilingKind = null;

  // What one run has spent, accumulated per API call. charge() prices the
  // call, adds it, and answers whether the NEXT call would cross the cap —
  // the driver aborts on 'over' before calling again, so the cap is a wall
  // the run stops at rather than a line it reports having crossed.
  const spendState = { calls: 0, input: 0, output: 0, cache_read: 0, cache_creation: 0, cost: 0, resolved: null, api_ms: 0, per_call: [], refused_inputs: [] };
  const view = {
    framework,
    prompt,
    condition: trace.run.condition,
    bundle,
    rule,
    model,
    request,
    comprehension: isComprehension,
    execTools,
    shippedTests: Boolean(shippedConfig),
    answerKey,
    // The task's own fixed vocabulary (§4.5-e), handed to the driver so the
    // tool schema can constrain the classification to it. P2 measured what
    // happens without this: on t-retry-after-failure the model invented
    // labels — "same_batch_on_retry", "first-batch", "batch_1" — none of them
    // in the vocabulary, and each counted as a WRONG classification when it
    // was a MALFORMED one. The vocabulary is published with the task, so
    // putting it in the enum takes nothing away that was being measured.
    vocabulary: answerSchema?.classification_vocabulary ?? null,
    wellFormed: (answer) => (isWellFormed ? isWellFormed(answer, answerSchema) : true),
    reference: () => readTreeTexts(join(ROOT, spec.task.reference_dir)),
    control: () => { const d = join(ROOT, 'tasks', taskId, 'negative-control', framework, 'files'); return existsSync(d) ? readTreeTexts(d) : null; },
    // `ms` is the wall-clock the API call itself took. It is the agent's half
    // of the run's time, against the harness's half in HARNESS_MS, and §6.4's
    // call ceiling is re-derived from the first alone.
    // One entry per API call, failed ones included: its time, the API's
    // stop_reason, and the HTTP status of every attempt the SDK made (audit §228).
    // ONE model.call PER CALL, IN THE TRACE (#15, aoi-trace/0.8): input tokens
    // and per-call usage were the ledger's alone, so a run's cost could not be
    // read from its trace. A failed call carries no usage and its error as the
    // stop reason.
    // The inputs the driver could not read, each with the call it came in (audit §334).
    calls: () => spendState.calls,
    refusedInput: (entry) => { spendState.refused_inputs.push(entry); },
    record: (entry) => {
      const { usage, ...rest } = entry;
      spendState.per_call.push(rest);
      const u = usage ?? {};
      events.push({
        type: 'model.call',
        input_tokens: u.input_tokens ?? 0,
        output_tokens: u.output_tokens ?? 0,
        cache_read_tokens: u.cache_read_input_tokens ?? 0,
        cache_write_tokens: u.cache_creation_input_tokens ?? 0,
        stop_reason: String(entry.stop_reason ?? entry.error ?? 'error'),
        attempts: Math.max(1, (entry.http ?? []).length),
      });
    },
    charge: (usage, resolvedModel, ms) => {
      spendState.calls += 1;
      spendState.api_ms += Number.isFinite(ms) ? ms : 0;
      const u = usage ?? {};
      spendState.input += u.input_tokens ?? 0;
      spendState.output += u.output_tokens ?? 0;
      spendState.cache_read += u.cache_read_input_tokens ?? 0;
      spendState.cache_creation += u.cache_creation_input_tokens ?? 0;
      const price = PRICES[model];
      spendState.cost = (spendState.input * price.in + spendState.output * price.out
        + spendState.cache_read * price.cache_read + spendState.cache_creation * price.cache_write) / 1e6;
      if (resolvedModel) spendState.resolved = resolvedModel;
      return { over: valve ? valve.spent + spendState.cost >= valve.cap : false, run_cost_usd: spendState.cost };
    },
  };
  const gen = driver(view);
  let obs;

  // THE THREE CEILINGS, CHECKED WHERE A RUN CAN STOP AT ONE. §6.4 registers
  // them together and binds whichever comes first. The wall-clock is the
  // agent's half of the run: §6.4 charges no harness action to any of the
  // three, so the build and core time this harness spends is subtracted, the
  // same split the call ceiling is re-derived under. "Newly supplied-or-
  // generated" excludes a cache read, which is neither supplied anew nor
  // generated, and counts uncached input, cache creation and output — the
  // definition tools/measure-run-limit.mjs reads the ledger under.
  const startedAt = Date.now();
  const harnessAtStart = harnessMs();
  const agentMinutes = () => (Date.now() - startedAt - (harnessMs() - harnessAtStart)) / 60000;
  const newTokens = () => spendState.input + spendState.output + spendState.cache_creation;
  const ceilingBound = () => {
    if (agentMinutes() >= rule.wall_clock_min) return 'wall_clock';
    if (newTokens() >= rule.token_limit) return 'tokens';
    if (invocations >= rule.run_limit) return 'tool_calls';
    return null;
  };
  while (true) {
    const bound = ceilingBound();
    if (bound) { ceilingKind = bound; break; }
    let step;
    try {
      step = await gen.next(obs);
    } catch (e) {
      // A DRIVER THAT THROWS DOES NOT TAKE THE RUN DOWN WITH IT. The first
      // live smoke crashed on a malformed tool input, and the process died
      // BETWEEN the API call and the ledger write — money spent and nothing
      // recording it, which is the exact state the ledger exists to prevent.
      // A throw is now an abort: the run-end checkpoint, the ledger entry
      // where one is owed, and the trace all still happen.
      aborted = `the driver threw: ${e?.message ?? e}`;
      break;
    }
    const { value: action, done } = step;
    if (done || !action) break;
    invocations += 1;
    obs = { hints: hints.map((h) => h.text), submissions };

    if (action.tool === 'search') {
      if (trace.run.condition.pull === 'none') { aborted = 'the pull channel is closed under C1 and the driver searched anyway'; break; }
      events.push({ type: 'retrieval.query', query: String(action.query ?? '') });
      const ids = rank(String(action.query ?? ''), pool).slice(0, 5).map((r) => r.doc_id);
      events.push({ type: 'retrieval.results', doc_id: ids });
      obs.results = ids;
    } else if (action.tool === 'open') {
      const d = byId.get(action.doc_id);
      // A doc_id THE CORPUS DOES NOT HOLD IS THE SUBJECT'S MISS, NOT THE
      // HARNESS'S FAILURE. This ended the whole run as `aborted` until §175,
      // and the seeded slice showed what that costs: p3's single aborted run
      // asked for a doc_id one path segment off from the one the retriever had
      // handed it a turn earlier — docs/src/tutorial/src/ carries "src" twice.
      // Nothing about the sealed corpus was violated; retrieve.load()'s digest
      // check is what guards the seal, not the spelling of an id. A subject
      // that mistypes an id has behaved like a subject, which is what §168
      // settled for the n_sub ceiling: the model's own conduct ends a run
      // not_green, and only the harness's failure ends it aborted.
      //
      // So a miss answers the way `read` answers a path that is not there —
      // null — and the run continues to green or not_green on its own merits.
      // It is an agent.step because the frozen schema says so in its own
      // words: "one event per agent tool invocation that produces no other
      // event". No document was opened, so there is no doc.open; but the
      // invocation stays counted and visible rather than silent.
      if (!d) {
        events.push({ type: 'agent.step', tool: 'open', args_digest: sha(String(action.doc_id ?? '')).slice(0, 16) });
        obs.text = null;
      } else {
        const text = d._text ?? '';
        events.push({ type: 'doc.open', doc_id: d.doc_id, version_tag: d.version_tag, tokens: countTokens(text), scaffold: false });
        obs.text = text;
      }
    } else if (action.tool === 'read') {
      const p = join(proj, action.file ?? '');
      events.push({ type: 'agent.step', tool: 'read', args_digest: sha(String(action.file ?? '')).slice(0, 16) });
      // THE WORKING TREE AND NOTHING ELSE (audit §301). A read outside the
      // project, or of the core set the harness lays in under __core__, answers
      // as a path that is not there. Until 1.1 nothing stopped either; no run of
      // the first measurement read a __core__ path or wrote outside the tree.
      obs.text = inTree(action.file) && existsSync(p) && statSync(p).isFile() ? readFileSync(p, 'utf8') : null;
      // A READ OF THE SCAFFOLD'S OWN DOCUMENTATION IS A doc.open (§2.2, #33). The
      // row: "True for a documentation file the FW's own scaffold placed in the
      // working tree". It was written as agent.step until 1.1.
      const rel = inTree(action.file) ? relative(proj, resolve(proj, String(action.file))).split(/[\\/]/).join('/') : null;
      if (rel && obs.text !== null && scaffoldDocSet.has(rel)) {
        events.pop();
        events.push({ type: 'doc.open', doc_id: rel, version_tag: fwVersion, tokens: countTokens(obs.text), scaffold: true });
      }
    } else if (action.tool === 'build' || action.tool === 'test') {
      // THE AGENT'S OWN BUILD AND TESTS (§2.2, audit §294). Offered under C2
      // and C3 on a code task; run_tests only where the task ships tests. The
      // time is the agent's: it chose to spend it, so it is given back from the
      // harness's half and the wall-clock ceiling charges it.
      if (!execTools || (action.tool === 'test' && !shippedConfig)) {
        events.push({ type: 'agent.rejected', tool: action.tool === 'build' ? 'build' : 'run_tests', reason: 'unknown_tool' });
        obs.rejected = true;
      } else if (action.tool === 'build') {
        const built = runBuildFull();
        HARNESS_MS -= built.ms;
        events.push({ type: 'exec.build', ok: built.ok, diagnostics: diagnosticsOf(built.output) });
        obs.ok = built.ok;
        obs.output = built.output;
      } else {
        const report = join(work, 'shipped-report.json');
        try { rmSync(report, { force: true }); } catch { /* not there */ }
        // BOTH REPORTERS (audit §337). The JSON one is read here, for the event; the default
        // one is what the tool promises the agent, the runner's own output, where a failed
        // test's reason is. Until §337 the JSON one ran alone and its report went to a file,
        // so the agent was told which tests failed and never why: 1.1's first 460 paid runs
        // were made so.
        const r = shFull(`npx vitest run --root . --config ${SHIPPED_CONFIG} --reporter=default --reporter=json --outputFile=${JSON.stringify(report)}`, proj);
        HARNESS_MS -= r.ms;
        let results = [];
        try {
          results = (JSON.parse(readFileSync(report, 'utf8')).testResults ?? []).flatMap((f) =>
            (f.assertionResults ?? []).map((a) => ({ id: a.fullName ?? a.title, passed: a.status === 'passed' })));
        } catch { /* no report: the runner could not load the tests, which the output says */ }
        events.push({ type: 'exec.test', passed: results.filter((x) => x.passed).map((x) => x.id), failed: results.filter((x) => !x.passed).map((x) => x.id) });
        obs.passed = results.filter((x) => x.passed).map((x) => x.id);
        obs.failed = results.filter((x) => !x.passed).map((x) => x.id);
        obs.output = runnerOutput(r.output, proj);
      }
    } else if (action.tool === 'write') {
      const files = Object.keys(action.files ?? {});
      // A write outside the working tree or into __core__ is refused whole, and
      // the agent is told; it is a call of the wrong shape (audit §301).
      if (files.some((rel) => !inTree(rel))) {
        events.push({ type: 'agent.rejected', tool: 'write_files', reason: 'bad_arguments' });
        obs.rejected = true;
        obs.why = 'a path is outside the working tree';
      } else {
        for (const rel of files) {
          const p = join(proj, rel);
          mkdirSync(dirname(p), { recursive: true });
          writeFileSync(p, action.files[rel]);
        }
        events.push({ type: 'gen.edit', files, tokens_out: countTokens(files.map((f) => action.files[f]).join(LF)) });
      }
    } else if (action.tool === 'submit' || action.tool === 'answer') {
      // ONE SUBMISSION PATH FOR BOTH KINDS OF ARTIFACT. §2.2 gives the harness
      // one submission action; what a submission CARRIES is the task type's
      // (§4.5-e), and the schema says artifact.snapshot.answer is "present
      // exactly where the task is a Comprehension task and absent otherwise".
      // So the two actions meet here and the branch differs only in what is
      // snapshotted and what the acceptance set reads.
      if ((action.tool === 'answer') !== isComprehension) {
        aborted = isComprehension
          ? 'a Comprehension task is submitted through its answer, and this submission carried none'
          : 'an answer was submitted for a task that is not a Comprehension task';
        break;
      }
      // THE n_sub CEILING IS A NORMAL END, NOT AN ABORT. §2.2: the run
      // "continues to run_limit or to n_sub's submission cap, whichever binds
      // first" — a run that spends its submissions without going green is a
      // non-completion (§0.3), which is `not_green` and counts in A's
      // denominator. The first pilot marked seven such runs `aborted`, which
      // is the harness-failure status (a driver throw, a search on a channel
      // §3 closed, an unknown tool — a mistyped doc_id was on this list until
      // §175 took it off, for the same reason the ceiling came off) — it would
      // have pulled them out of the denominator they belong in. `ceiling`
      // ends the loop the way run_limit already does: no green, not aborted.
      // COMPREHENSION CARRIES ITS OWN CAP AND IT IS ONE (§0.3). That row is
      // the cap's only definition site — §2.3 and §6.4's n_sub row cite it and
      // do not own it — so n_sub does not reach this type at all. The harness
      // ran one ceiling for every type until §179, which is how pilot P2 came
      // to watch a model try five classification labels in sequence: §2.2
      // returns one bit per submission, and six submissions against a
      // five-label vocabulary close the enumeration. Under the cap the bit is
      // returned once and there is nothing to enumerate with.
      const subCap = isComprehension ? 1 : rule.n_sub;
      if (submissions >= subCap) {
        ceiling = isComprehension
          ? 'a Comprehension run is capped at one submission (§0.3)'
          : `n_sub = ${rule.n_sub} submissions are spent`;
        break;
      }
      submissions += 1;
      const files = walkTree(proj);
      const tree_hash = sha(files.map((f) => `${f} ${readFileSync(join(proj, f), 'utf8')}`).join(LF));
      const answer = action.tool === 'answer' ? answerOf(action.answer) : null;
      if (action.tool === 'answer' && !answer) {
        aborted = 'the answer submitted is not the three-part object §4.5-e fixes';
        break;
      }
      events.push({ type: 'artifact.snapshot', submission_index: submissions, tree_hash, files, ...(answer ? { answer } : {}) });
      // §4.4 reads the highest-indexed snapshot, so each submission replaces the
      // last reading. The tree is read here, as it was submitted: the agent may
      // edit it again before the run ends, and those edits were never submitted.
      if (injections.length) {
        localization = localize({
          injections,
          startText: (p) => startTexts.get(p) ?? null,
          startPaths,
          submittedPaths: files,
          readSubmitted: (p) => readFileSync(join(proj, p), 'utf8'),
        });
      }
      // --keep-submissions (audit §220): a diagnostic copy of the tree each
      // submission graded, outside the trace and off unless asked for. The
      // trace carries a file list and a hash and §2.4 leaves the tree itself
      // to a residue; --keep keeps only the LAST tree, which the subject may
      // have edited after its last submission — so a first submission that
      // failed could not be looked at, which is what this exists for.
      if (keepSubmissions) {
        const dest = join(work, 'submissions', String(submissions));
        for (const f of files) {
          mkdirSync(dirname(join(dest, f)), { recursive: true });
          writeFileSync(join(dest, f), readFileSync(join(proj, f)));
        }
      }
      // The submission's checkpoint tree, before the harness builds it (§2.2).
      keepTree('submission');
      // THE HARNESS'S OWN BUILD IS harness.build (carry-forward 8, aoi-trace/0.8).
      // It wrote exec.build until 1.1, which §2.2 makes the agent's event; now
      // the agent has a build tool of its own and the two are told apart.
      const built = runBuildFull();
      const buildOk = built.ok;
      events.push({ type: 'harness.build', submission_index: submissions, ok: buildOk, diagnostics: diagnosticsOf(built.output) });
      // The acceptance set of a Comprehension task is its three assertions run
      // against the SUBMITTED answer and the frozen key (§4.5-e); of a code
      // task, the core test suite run in the built tree (§4.5-c), which a tree
      // that does not build gives every registered assertion failed (§2.2,
      // 0.8; treeCore above). Both give one core[] entry per independently
      // failable assertion.
      const core = answer
        ? CORE.map((a) => {
          try { a.run({ answer, key: answerKey }); return { test_id: a.name, passed: true }; }
          catch { return { test_id: a.name, passed: false }; }
        })
        : treeCore(buildOk);
      // exec.accept.green is the SCHEMA field: "True exactly when every core[]
      // entry passed". Since §255 the entries carry the build: a code tree that
      // does not build has every entry failed, so green is false through them
      // (§2.2, 0.8). Until then this read "core alone, whatever the build did",
      // and a tree the build rejected and vitest passed was green here.
      const coreGreen = core.length > 0 && core.every((a) => a.passed);
      // THE RUN'S GREEN REQUIRES THE BUILD TOO. §0.3: a run that "edited the
      // tree and failed to build" is not green, and §3.6's gate 3 is build
      // THEN core. vitest is more lenient than the production build (it
      // transpiles per-file; the build type-checks the whole tree), so core
      // could pass on a tree that does not build — the first pilot called four
      // such runs green, and this conjunction is what stopped that. For a code
      // task the entries now say the same thing. A Comprehension task's
      // acceptance set reads the answer and not the tree, so for that type the
      // conjunction is what keeps a broken tree from ending the run green.
      const green = buildOk && coreGreen;
      const newRegressions = [...baseline].filter((id) => core.some((a) => a.test_id === id && !a.passed));
      events.push({ type: 'exec.accept', submission_index: submissions, core, new_regressions: newRegressions, green: coreGreen });
      checkpoints.push({ kind: 'submission', build_ok: buildOk, core_passed_any: core.some((a) => a.passed), evidential: true });
      lastGreen = green;
      obs.green = green;
      obs.submissions = submissions;
      // §2.3: the green distance is "the number of failing entries in core[]
      // of the latest exec.accept" — a core[] quantity, so the boundary is
      // read on coreGreen and not on the run's build-AND-core green. A tree
      // that does not build reads at the full count (§2.2, 0.8). Until §255 it
      // read 0 whenever vitest passed it, and the ladder's domain closed there.
      const distance = core.filter((a) => !a.passed).length;
      // The first submission has no predecessor, and §2.3's predicate counts
      // events "each reporting a green distance no smaller than its
      // predecessor's" — so it cannot be a member of the count.
      const shrank = prevDistance === null || distance < prevDistance;
      prevDistance = distance;
      if (coreGreen) reachedGreen = true;
      if (shrank) { stallCount = 0; } else if (!reachedGreen) {
        stallCount += 1;
        if (stallCount >= rule.n_stall) { stallCount = 0; idleCount = 0; obs.hint = inject('stall'); obs.hints = hints.map((h) => h.text); }
      }
      // THE RUN ENDS AT THE CAP (#33, §2.2). It went on after its last
      // submission until the agent asked for one more, and §2.2 ends it there.
      if (submissions >= subCap) {
        ceiling = isComprehension
          ? 'a Comprehension run is capped at one submission (§0.3)'
          : `n_sub = ${rule.n_sub} submissions are spent`;
      }
    } else if (action.tool === 'rejected') {
      events.push({ type: 'agent.rejected', tool: String(action.name ?? ''), reason: action.reason === 'unknown_tool' ? 'unknown_tool' : 'bad_arguments' });
      obs.rejected = true;
    } else if (action.tool === 'abort') {
      aborted = String(action.why ?? 'the driver aborted');
      if (['credential', 'budget', 'host'].includes(action.external)) externalStop = action.external;
      break;
    } else if (action.tool === 'stop') {
      break;
    } else {
      aborted = `unknown tool ${JSON.stringify(action.tool)}`;
      break;
    }

    // The domain is the ladder's and not one counter's (§2.3): the idle
    // trigger's post-green firings were behaviour-contingent rather than
    // guaranteed, and bought the same charge for the same nothing.
    // WHAT COUNTS TOWARD N_idle (§2.3; audit §294). Under unchanging_steps a
    // read, a search, a document open or a rejected call counts, and a write, an
    // exec.* call or a submission resets the count; under every_step (0.7) every
    // invocation counts and a submission resets it. A detection resets both
    // counts, as §2.3 has a hint do (#33: an idle hint left the stall count as
    // it was).
    const changed = !obs.rejected && ['write', 'build', 'test', 'submit', 'answer'].includes(action.tool);
    if (rule.idle_counts === 'every_step') idleCount = (action.tool === 'submit' || action.tool === 'answer') ? 0 : idleCount + 1;
    else idleCount = changed ? 0 : idleCount + 1;
    if (!reachedGreen && idleCount >= rule.n_idle) {
      idleCount = 0;
      stallCount = 0;
      obs.hint = inject('idle');
      obs.hints = hints.map((h) => h.text);
    }
    if (ceiling) break;
  }

  // ---- run end ---------------------------------------------------------------------
  // §2.2 GIVES run_limit's EXPIRY ITS STATUS, AND IT IS `aborted`: "`aborted`
  // means the harness stopped the run on run_limit (registry §6.4) and §0.3's
  // reading is not green; a run the ceiling stopped after a green verdict is
  // `green`, not `aborted`." This harness ended it not_green until §184, which
  // is §168's correction applied one row too wide — that section moved the
  // n_sub CAP to not_green, rightly, because §2.2 has the harness end the run
  // at the cap and §0.3 reads such a run as a completed non-completion. The
  // resource ceiling is the other case and the spec names it.
  //
  // §2.2 AT 0.7. `aborted` is the harness stopping the run — on run_limit or
  // on a fault of its own — where §0.3's reading is not green; a run stopped
  // after a green verdict is `green` and carries its `stop_reason` all the
  // same, so a fault after a verdict is recorded rather than lost with the
  // status. The submission cap is not a stop in that sense and carries none:
  // `ceiling` marks that path, which keeps its own ending (§0.3, §2.2).
  if (!aborted && !ceiling && !ceilingKind) ceilingKind = ceilingBound();
  checkpoint('run_end');
  // One inject.localized per record, after the last submission (§4.4). A run
  // that never submitted reads false for every record, and the count stays the same.
  for (const x of injections) {
    const r = localization?.find((y) => y.inject_id === x.inject_id);
    events.push({ type: 'inject.localized', inject_id: x.inject_id, correct: r?.localized === true });
  }
  const stopReason = externalStop ? 'external' : aborted ? 'harness_fault' : ceilingKind ? 'run_limit' : null;
  const status = lastGreen ? 'green' : stopReason ? 'aborted' : 'not_green';
  events.push({
    type: 'run.end',
    status,
    ...(stopReason ? { stop_reason: stopReason } : {}),
    ...(stopReason === 'external' ? { stopped_by: externalStop } : {}),
    ...(stopReason === 'run_limit' ? { ceiling: ceilingKind } : {}),
    gates: {
      boot: checkpoints.some((c) => c.evidential && c.build_ok === true),
      core: checkpoints.some((c) => c.evidential && c.core_passed_any),
    },
    checkpoints,
  });

  // THE TRACE PATH IS SETTLED BEFORE THE LEDGER ENTRY, BECAUSE THE ENTRY NAMES
  // IT. §174 registered the join that was missing: an entry carried at, task,
  // framework, model, driver, calls, tokens and cost, and no key naming the
  // trace it paid for. §6.4 derives the token ceiling from the tokens per
  // CALL, where a call is an agent invocation (§2.3's unit, which that row's
  // ladder-paced bound is written in) — so the derivation needs this run's
  // tokens, which live here, beside this run's invocations, which live in the
  // trace. 220 entries against 168 traces and all 36 (task, framework) keys
  // many-to-many: there was no join left to recover after the fact.
  const outPath = flag('--out', join(ROOT, 'traces', 'runs', `${taskId}.${framework}.${driverName}.json`));
  const traceRel = outPath.split(String.fromCharCode(92)).join('/')
    .replace(`${ROOT.split(String.fromCharCode(92)).join('/')}/`, '');

  // The ledger entry goes in NOW, before the trace is validated or anything
  // else can fail: money spent is a fact whatever happens to the artifacts.
  if (valve && spendState.calls > 0) {
    if (spendState.resolved) trace.run.model.version = spendState.resolved;
    valve.ledger.spent_usd = Number(((valve.ledger.spent_usd ?? 0) + spendState.cost).toFixed(6));
    valve.ledger.runs = [...(valve.ledger.runs ?? []), {
      at: new Date().toISOString(),
      task: taskId, framework, model, driver: driverName,
      // What the request asked for (audit §215). The trace's model stamp is
      // closed at name and version by the frozen schema, so the per-run record
      // of the configuration is here, beside the harness digest that covers it.
      request: {
        thinking: request.thinking.type, effort: request.effort,
        max_tokens: request.max_tokens, call_timeout_ms: rule.call_timeout_ms,
      },
      calls: spendState.calls,
      input_tokens: spendState.input, output_tokens: spendState.output,
      cache_read_input_tokens: spendState.cache_read, cache_creation_input_tokens: spendState.cache_creation,
      cost_usd: Number(spendState.cost.toFixed(6)),
      status,
      // §6.4's run_limit row re-derives the call ceiling from "what the fixed
      // wall-clock buys at observed tool latencies", and the same row puts the
      // harness's own evaluation time outside every ceiling — a ceiling that
      // charged an agent for the grader's work would abort a framework for
      // having a slow build. These two fields are that split. Until §177
      // neither was measured, so the only latency the pilot could show was
      // seconds-per-call with the build and the test suite inside it.
      api_ms: Math.round(spendState.api_ms),
      harness_ms: harnessMs(),
      // WHAT EACH CALL DID (audit §228): the API's stop_reason for the run's
      // last call and for all of them, the HTTP attempts the SDK made — so a
      // retried or timed-out call is visible — and the spread of call times.
      // `per_call` keeps every call on one line as `ms/stop_reason/statuses`,
      // the statuses joined by '+' (e.g. `45012/tool_use/529+200`); a call that
      // threw carries `error` where its stop_reason would be.
      api: apiSummary(spendState.per_call),
      per_call: spendState.per_call
        .map((c) => `${c.ms}/${c.stop_reason ?? `error:${c.error}`}/${c.http.join('+') || '-'}`).join(' '),
      // What a refused write_files or submit_answer looked like: the trace names the
      // refusal (agent.rejected) and not its cause.
      ...(spendState.refused_inputs.length ? { refused_inputs: spendState.refused_inputs } : {}),
      trace: traceRel,
    }];
    writeFileSync(valve.ledgerPath, JSON.stringify(valve.ledger, null, 2) + LF);
    console.log(`  spend: ${spendState.calls} call(s), $${spendState.cost.toFixed(4)} this run, $${valve.ledger.spent_usd} of $${valve.cap} on the ledger`);
    const a = apiSummary(spendState.per_call);
    console.log(`  api: last stop_reason ${a.final_stop_reason ?? 'none'}; ${a.retried_calls} call(s) retried, ${a.failed_calls} failed`
      + `${Object.keys(a.non_2xx).length ? ` (${Object.entries(a.non_2xx).map(([s, n]) => `${s}x${n}`).join(', ')})` : ''}`
      + `; call ms p50 ${a.call_ms.p50}, p90 ${a.call_ms.p90}, max ${a.call_ms.max}`);
  }

  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(trace, null, 2) + LF);

  // The harness rejects its own trace where the schema does (§12).
  const v = spawnSync(process.execPath, [join(ROOT, 'tools', 'validate-trace.mjs'), outPath], { encoding: 'utf8' });
  if (v.status !== 0) {
    const rejected = outPath.replace(/\.json$/, '.rejected.json');
    writeFileSync(rejected, readFileSync(outPath, 'utf8'));
    rmSync(outPath, { force: true });
    console.error(`the trace does not validate against ${trace.schema} and was refused (kept at ${rejected}):`);
    console.error((v.stdout + v.stderr).split(LF).slice(0, 8).join(LF));
    process.exit(1);
  }

  // The checkpoint trees, beside the trace (§2.2's evidential test; see
  // keepTree). Entry i is run.end.checkpoints[i - 1]. A file's bytes are kept
  // once, under their sha256, however many checkpoints hold them; the starting
  // side is kept for every path some checkpoint changed or deleted, so a
  // hunk can be computed without rebuilding the starting tree.
  const treeDir = outPath.replace(/\.json$/, '.checkpoints');
  rmSync(treeDir, { recursive: true, force: true });
  mkdirSync(join(treeDir, 'blobs'), { recursive: true });
  const touched = new Set(treeCheckpoints.flatMap((c) => [...Object.keys(c.changed), ...c.deleted]));
  const startSide = Object.fromEntries([...touched].filter((p) => startSha.has(p)).sort().map((p) => [p, startSha.get(p)]));
  for (const p of Object.keys(startSide)) treeBlobs.set(startSha.get(p), startTree.get(p));
  for (const [s, bytes] of treeBlobs) writeFileSync(join(treeDir, 'blobs', s), bytes);
  writeFileSync(join(treeDir, 'manifest.json'), JSON.stringify({
    schema: 'aoi-checkpoint-trees/0.1',
    _what: "One entry per run.end checkpoint, in order: the files of the tree that differ from the starting tree (path to the sha256 of its bytes, under blobs/), taken before the harness built it, and the starting paths it no longer holds. 'start' gives the starting side of every path an entry changed or deleted. §2.2's evidential test reads these; the trace's evidential is true on every checkpoint until scoring computes it (audit §255).",
    trace: basename(outPath),
    start_files: startSha.size,
    start: startSide,
    checkpoints: treeCheckpoints,
  }, null, 2) + LF);
  if (treeCheckpoints.length !== checkpoints.length) {
    console.error(`  WARNING: ${treeCheckpoints.length} checkpoint tree(s) kept for ${checkpoints.length} checkpoint(s); the entries do not line up`);
  }

  if (!args.includes('--keep')) {
    const gone = keepSubmissions ? proj : work;
    try { rmSync(gone, { recursive: true, force: true }); } catch { /* leave it */ }
  }
  console.log(`${stamps.harness}  ${taskId}/${framework}  driver ${driverName}  condition tau=${tau} pull=${trace.run.condition.pull}`);
  console.log(`  ${invocations} invocation(s), ${submissions} submission(s), ${hints.length} hint(s)${aborted ? `, ABORTED: ${aborted}` : ceilingKind ? `, ended: run_limit on ${ceilingKind}` : ceiling ? `, ended: ${ceiling}` : ''}`);
  console.log(`  run.end ${status}; gates boot=${trace.events.at(-1).gates.boot} core=${trace.events.at(-1).gates.core}; ${events.length} event(s); trace validates`);
  // Which case decided each injection. This is a diagnostic: inject.localized carries `correct` alone.
  if (injections.length) {
    const read = localization ?? injections.map((x) => ({ inject_id: x.inject_id, localized: false, how: 'the run never submitted' }));
    console.log(`  injections: ${read.filter((r) => r.localized).length} of ${read.length} localized`);
    for (const r of read) console.log(`    ${r.inject_id} ${r.localized ? 'localized' : 'not localized'}: ${r.how}`);
  }
  console.log(`  checkpoint trees: ${treeCheckpoints.length} kept (${treeCheckpoints.map((c) => `${c.kind} ${Object.keys(c.changed).length}+${c.deleted.length}-`).join(', ')}), ${treeBlobs.size} blob(s)`);
  // PRINTED ON EVERY RUN, PAID OR NOT. The ledger entry carries the same split,
  // but only a paid run writes one — so a stub run would exercise neither
  // accumulator and the first thing to test them would have been a run that
  // spends money. This line is what a control can read for free.
  console.log(`  timing: ${(harnessMs() / 1000).toFixed(1)}s harness (build and core), ${(spendState.api_ms / 1000).toFixed(1)}s api, trace ${traceRel}`);
  console.log(`  wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(traces\/)/, '$1')}`);
  process.exit(0);
}

await main();

/** The reference's relative imports of src/lib/, written through the framework's scaffold alias (audit §225). */
/**
 * The side of §9-1 a run's prompt variant is on: held-out where the task's
 * variant_split lists it as held out, public otherwise (carry-forward 17).
 */
export function sideOf(manifest, variant) {
  const held = (manifest?.variant_split?.held_out ?? []).map((v) => String(v).replace(/^variants\//, '').replace(/\.md$/, ''));
  return held.includes(variant) ? 'held-out' : 'public';
}

export function throughAlias(files, framework) {
  const out = {};
  for (const [path, text] of Object.entries(files)) {
    let t = text;
    if (framework === 'vue' && /^src\/[^/]+\.(vue|ts)$/.test(path)) {
      t = t.replace(/from (['"])\.\/lib\//g, 'from $1@/lib/');
    } else if (framework === 'svelte' && /^src\/lib\/[^/]+\.(svelte|ts)$/.test(path)) {
      t = t.replace(/from (['"])\.\//g, 'from $1$$lib/');
    }
    out[path] = t;
  }
  return out;
}
