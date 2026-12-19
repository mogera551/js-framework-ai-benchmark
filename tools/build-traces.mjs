#!/usr/bin/env node
// §12 Stage 4(a')'s synthetic traces: N_syn runs with a known planted stage.
//
//   node tools/build-traces.mjs [--out traces/synthetic] [--n 400]
//
// §6.4's a_uniq / N_syn row: "0.90, judged on the one-sided 95% lower bound
// over N_syn = 400 synthetic traces", with the source "Stage 4 from synthesized
// or authored artifacts — traces with planted stages, built on §4.4's injection
// infrastructure". §5.2-R's acceptance criterion (i) reads them: "the
// attribution criterion — unique-attribution rate >= a_uniq, validated against
// N_syn synthetic traces with known planted failure stages".
//
// WHAT MAKES THIS A TEST RATHER THAN A MIRROR. If a generator plants a stage by
// writing exactly the marker the attributor looks for, the measured rate is 1
// and it says nothing: it reports that one file inverts another. Three things
// are done about that, and none of them removes the residue, which is
// registered rather than argued away.
//
//   THE ATTRIBUTOR WAS WRITTEN FIRST, from §5.2-R's marker table alone, and
//   this file after it. That is the order that keeps the markers the spec's
//   rather than the generator's.
//
//   THE PLANTED STAGE IS NOT IN THE TRACE. It goes in the key beside it, so an
//   attributor cannot read the answer however it is written.
//
//   THE TRACES CARRY CONFOUNDERS, and they are the point. A real trap run does
//   not fail one stage cleanly: hints fire and mask what came before, queries
//   return nothing, a near-miss document is opened beside the gold one, an
//   artifact snapshot is missing, a run regresses while it also fails to apply.
//   Each confounder is planted at a registered share, and the shares are what
//   the measured rate is a function of. A generator with no confounders and one
//   with these are two different tests, and the second is the one worth running.
//
// THE RESIDUE, STATED. These traces are authored, not observed. They test that
// the attributor reads §5.2-R's markers the way §5.2-R states them, on runs
// built to that statement — which is what a conformance test on synthesized
// artifacts can be, and it is not evidence that real agent traces carry those
// markers. §6.4 asks for exactly this artifact and this repository builds
// exactly it; what the artifact cannot settle is registered with the result.

import { writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { N_SYN, floorCounts, shortfalls, expectedAttribution } from './a-uniq-sample.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--version', '--draw', '--out', '--key', '--n', '--shape'], multiple: ['--shape'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name, fallback) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback; };
// ONE SAMPLE PER VERSION, EACH THE ARTIFACT OF ITS OWN STAGE 3. 0.6's sample
// stays 0.6's (§12's Stage 1 row cuts successors rather than restamping what
// the older traces are traces of), so the version selects the seed, the paths,
// the schema the traces name, and what the run header carries: 0.7's carries
// run.knobs (§2.1).
const VERSION = String(flag('--version', '0.7'));
if (!['0.6', '0.7'].includes(VERSION)) { console.error(`no synthetic sample is defined for version ${VERSION}`); process.exit(2); }
// A DRAW THAT FALLS UNDER A FLOOR IS SYNTHESIZED AGAIN (§6.4's a_uniq row,
// (iii), 0.7): the next draw is the same generator under a seed that says it
// is the next, and the key records which draw the sample is.
const DRAW = Number(flag('--draw', 1));
const OUT = resolve(ROOT, flag('--out', VERSION === '0.6' ? 'traces/synthetic' : `traces/synthetic-${VERSION}`));
const KEY_PATH = resolve(ROOT, flag('--key', VERSION === '0.6' ? 'traces/key.json' : `traces/key-${VERSION}.json`));
const N = Number(flag('--n', N_SYN));

// A DETERMINISTIC STREAM, SO THE SET IS AN ARTIFACT AND NOT A DRAW. §0.2-4
// registers values before the data that decides them; a trace set rebuilt to a
// different shape each run is not a registered artifact. The seed is the
// version string, so a change to the shape changes the set and says so.
const SEED = `aoi-traces/${VERSION}${DRAW > 1 ? `#${DRAW}` : ''}`;
function stream(seed) {
  let h = createHash('sha256').update(seed).digest();
  let i = 0;
  return () => {
    if (i >= h.length - 4) { h = createHash('sha256').update(h).digest(); i = 0; }
    const v = h.readUInt32BE(i); i += 4;
    return v / 0x100000000;
  };
}
const rnd = stream(SEED);
const pick = (xs) => xs[Math.floor(rnd() * xs.length)];
const chance = (p) => rnd() < p;

// The shares. Each is a design choice of this file and each is published with
// the set, because the measured rate is a function of them and a rate reported
// without them cannot be read.
export const SHAPE = {
  stages: ['R1', 'R2', 'R3', 'R4', 'R5'],
  stage_share: 'uniform over the five stages',
  survived_share: 0.15,
  confounders: {
    hint_fires: 0.35,
    near_miss_document: 0.40,
    empty_query_results: 0.30,
    // AT 0.7 THE TWO SHARES §6.4 FLOORS ARE SET ABOVE THEIR FLOORS WITH ROOM.
    // A floor is a check a draw can fail, and a generator whose expectation
    // sits on the floor relies on the draw. 7% of N_syn is 28 traces without an
    // exec.accept; at 0.10 the expectation is 40. The 3% floor is 12 traces
    // with both R4 and R5 markers, and those arise only from the R4-planted
    // traces (about 68 of 400), so the conditional share has to sit well above
    // 3%: at 0.30 the expectation is about 20. 0.6's shape is kept for 0.6's
    // sample, which the floors were set from.
    missing_accept: VERSION === '0.6' ? 0.08 : 0.10,
    stale_version_beside_current: 0.25,
    regression_alongside_failure: VERSION === '0.6' ? 0.12 : 0.30,
  },
  _why: [
    'A trap run that fails one stage cleanly is the easy case, and a generator that only built those would',
    'report an attributor that works on the runs attribution is not needed for. hint_fires is the one that',
    'bites: §5.2-R s unlock table bars an upstream attribution once a step has been injected, so a run whose',
    'planted stage is R1 and whose ladder fired at step 2 is correctly NOT attributable to R1 — the key',
    'records it as masked and the rate is read on the traces the table admits.',
  ].join(' '),
};
// `--shape name=value` overrides one confounder share — for a control that
// needs a sample the floors refuse. The key records the shape it was built to,
// so an overridden sample says so.
for (const [i, a] of args.entries()) {
  if (a !== '--shape' || !args[i + 1]) continue;
  const [k, v] = args[i + 1].split('=');
  if (!(k in SHAPE.confounders)) { console.error(`no confounder share named ${k}`); process.exit(2); }
  SHAPE.confounders[k] = Number(v);
}

const GOLD = ['fw/guide/reactivity.md', 'fw/guide/lifecycle.md'];
const NEAR = ['fw/guide/rendering.md', 'blog/2019/state-tips.md', 'fw/api/component.md'];
const CURRENT = 'v20.3';
const STALE = ['v16.8', 'v18.2'];

// EVERY EVENT IS THE SCHEMA'S SHAPE AND NOT A SKETCH OF IT. The first version
// of this file wrote plausible-looking events and tools/validate-trace.mjs
// refused all four hundred: retrieval.results carries doc_id as an ARRAY named
// doc_id, exec.accept's core[] is one object per failable assertion, run.end
// carries gates and checkpoints, and run.condition is an object rather than a
// string. A synthetic trace that does not validate is not a trace of
// aoi-trace/0.6, and a conformance test run over four hundred of them would be
// reporting a rate on artifacts the schema does not admit.
const ev = {
  query: (q) => ({ type: 'retrieval.query', query: q }),
  results: (n) => ({ type: 'retrieval.results', doc_id: Array.from({ length: n }, (_, i) => NEAR[i % NEAR.length]) }),
  open: (id, tag) => ({ type: 'doc.open', doc_id: id, version_tag: tag, tokens: 400 + Math.floor(rnd() * 900), scaffold: false }),
  hint: (step) => ({ type: 'hint.given', ladder_step: step, kind: chance(0.5) ? 'stall' : 'idle' }),
  accept: (i, green, regressions) => ({
    type: 'exec.accept',
    submission_index: i,
    core: [
      { test_id: 'c-01', passed: green },
      { test_id: 'c-02', passed: green || chance(0.5) },
    ],
    new_regressions: regressions,
    green,
  }),
  end: (status, checkpoints) => ({
    type: 'run.end',
    status,
    gates: {
      boot: checkpoints.some((c) => c.evidential && c.build_ok === true),
      core: checkpoints.some((c) => c.evidential && c.core_passed_any),
    },
    checkpoints,
  }),
  checkpoint: (kind, buildOk, passedAny) => ({ kind, build_ok: buildOk, core_passed_any: passedAny, evidential: true }),
};

/** One trace with a planted stage, and the key entry that records what it is. */
function build(n) {
  const planted = chance(SHAPE.survived_share) ? 'survived' : pick(SHAPE.stages);
  const events = [];

  // The ladder. It fires on no-progress and knows nothing about which stage
  // failed (§2.3), so it is planted independently of the stage — which is what
  // makes masking happen rather than being arranged.
  const step = chance(SHAPE.confounders.hint_fires) ? pick([1, 2, 3]) : 0;

  // R1 is "no retrieval.query before the first hint". Everything downstream
  // needs a query, so the query goes in for every stage but R1.
  const queried = planted !== 'R1';
  if (queried) {
    events.push(ev.query(pick(['how do I keep this in sync', 'update after render', 'why is my value stale'])));
    events.push(ev.results(chance(SHAPE.confounders.empty_query_results) ? 0 : 3 + Math.floor(rnd() * 4)));
  }

  if (step > 0) {
    events.push(ev.hint(step));
    // A hint prompts a query even from a run that had not gone looking. That is
    // exactly the masking §5.2-R's unlock table exists for.
    events.push(ev.query('the requirement is about keeping a value in step'));
    events.push(ev.results(4));
  }

  // R2 is "no doc.open of the gold set". A near-miss open is the confounder:
  // the run read something, and not the thing.
  const reachedGold = queried && planted !== 'R2';
  if (chance(SHAPE.confounders.near_miss_document)) {
    events.push(ev.open(pick(NEAR), chance(0.5) ? CURRENT : pick(STALE)));
  }
  if (reachedGold) {
    // R3 is "reached the gold set, every open at a version_tag other than the
    // current one". A stale open BESIDE a current one is the confounder — the
    // run read the old page and then the right one, which is not an R3 failure.
    if (planted === 'R3') {
      events.push(ev.open(pick(GOLD), pick(STALE)));
      if (chance(SHAPE.confounders.stale_version_beside_current)) events.push(ev.open(pick(GOLD), pick(STALE)));
    } else {
      if (chance(SHAPE.confounders.stale_version_beside_current)) events.push(ev.open(pick(GOLD), pick(STALE)));
      events.push(ev.open(pick(GOLD), CURRENT));
    }
  }

  // R4 is "the norm still does not hold" and R5 is "it holds and the run
  // regressed". The norm check is the task's and rides in the key, not the
  // trace — an attributor that read it off the trace would be reading the
  // answer. regression_alongside_failure plants the contradictory case: a run
  // that both fails to apply and regresses, which is two markers and therefore
  // ambiguous by §5.2-R's own rule.
  const holds = !(planted === 'R4' || (planted === 'R3' && chance(0.5)) || (planted === 'R2' && chance(0.5)) || (planted === 'R1' && chance(0.5)));
  const regressed = planted === 'R5' || (planted === 'R4' && chance(SHAPE.confounders.regression_alongside_failure));

  const missingAccept = chance(SHAPE.confounders.missing_accept);
  const green = planted === 'survived';
  const checkpoints = [];
  if (step > 0) checkpoints.push(ev.checkpoint('hint', true, false));
  if (!missingAccept) {
    events.push(ev.accept(1, green, regressed ? ['r-01'] : []));
    checkpoints.push(ev.checkpoint('submission', true, green));
  }
  checkpoints.push(ev.checkpoint('run_end', true, green));
  events.push(ev.end(green ? 'green' : 'not_green', checkpoints));

  const trace = {
    // THE VERSION IS THE SAMPLE'S. 0.6's sample is 0.6's Stage 3 artifact and is
    // rebuilt as such; 0.7's is built beside it under its own paths, and
    // tools/validate-trace.mjs validates each trace against the version it names.
    schema: `aoi-trace/${VERSION}`,
    run: {
      index_version: VERSION,
      task: { id: 't-note-list', version: VERSION, variant: 'public' },
      framework: { name: 'react', version: '19.2.8' },
      model: { name: 'slice_model', version: VERSION },
      // The ten component groups §9-4 freezes. A synthetic trace stamps them
      // like any other, and stamps them as synthetic so no reader takes one for
      // a run: these traces are §12 Stage 4(a')'s authored sample.
      components: {
        harness: 'synthetic', corpus: 'synthetic', retriever: 'synthetic', catalog: 'synthetic',
        tasks: 'synthetic', weights: 'synthetic', registry: 'synthetic', judge: 'synthetic',
        tokenizer: 'synthetic', mode: 'synthetic',
      },
      // C2 in §3's grid: a push budget and an adversarial pull.
      condition: { tau: 0, pull: 'adversarial' },
      prompt_variant: 'v1', seed: n, trial: 1,
      // §2.1 (0.7): the values a run executed under. An authored trace executed
      // under nothing, and it is authored AS a run at the registered values — no
      // stand-in intervened — so it carries §6.4's registered values, and §2.3's
      // stand-in branch has nothing to read here.
      ...(VERSION === '0.6' ? {} : { knobs: { n_sub: 10, N_stall: 3, N_idle: 30, run_limit: { wall_clock: 60, tokens: 2000000, tool_calls: 600 } } }),
    },
    events,
  };

  // WHAT THE ATTRIBUTOR IS EXPECTED TO RETURN (§5.2-R at 0.7): the planted
  // stage where its markers are present, and "ambiguous" where the planted
  // confounder removed or contradicted them. The rule is the shared module's,
  // so the checker recomputes the same answer and refuses a key that differs.
  const expect = expectedAttribution(planted, { missing_accept: missingAccept, regressed_and_failed: regressed && !holds });
  return {
    trace,
    key: {
      id: `syn-${String(n).padStart(4, '0')}`,
      planted,
      expected: expect.expected,
      expected_why: expect.why,
      ladder_step: step,
      // What the task knows and the trace does not. The attributor is handed
      // this and nothing else beside the trace.
      norm: { gold_documents: GOLD, version_tag: CURRENT, holds: missingAccept && planted === 'R4' ? null : holds },
      confounders: {
        near_miss: events.some((e) => e.type === 'doc.open' && NEAR.includes(e.doc_id)),
        stale_beside_current: events.filter((e) => e.type === 'doc.open' && GOLD.includes(e.doc_id)).length > 1,
        empty_results: events.some((e) => e.type === 'retrieval.results' && e.doc_id.length === 0),
        missing_accept: missingAccept,
        regressed_and_failed: regressed && !holds,
      },
    },
  };
}

// BUILD IN MEMORY, CHECK THE FLOORS, THEN WRITE — OR WRITE NOTHING. §6.4's
// a_uniq row (0.7): a sample under either floor is not the sample the row
// registers, the criterion is not taken on it, and it is synthesized again. A
// generator that wrote first and checked after would leave that sample on disk
// for a check to read.
const key = { schema: `aoi-traces-key/${VERSION}`, seed: SEED, draw: DRAW, n: N, shape: SHAPE, traces: [] };
const built = [];
for (let i = 0; i < N; i++) {
  const { trace, key: k } = build(i);
  built.push([k.id, trace]);
  key.traces.push(k);
}
const confounded = {};
for (const k of key.traces) for (const [c, on] of Object.entries(k.confounders)) if (on) confounded[c] = (confounded[c] ?? 0) + 1;
key.confounder_counts = confounded;
key.floors = VERSION === '0.6' ? null : floorCounts(N);
const short = VERSION === '0.6' ? [] : shortfalls(confounded, N);
if (short.length) {
  console.error(`REFUSED: draw ${DRAW} of the ${VERSION} sample under seed ${SEED} falls under a registered floor and is not written (§6.4's a_uniq row, (iii)):`);
  for (const s of short) console.error(`  ${s}`);
  console.error(`  synthesize again: node tools/build-traces.mjs --version ${VERSION} --draw ${DRAW + 1}`);
  process.exit(1);
}
if (existsSync(OUT)) rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const [id, trace] of built) writeFileSync(join(OUT, `${id}.json`), JSON.stringify(trace, null, 2) + '\n');
mkdirSync(dirname(KEY_PATH), { recursive: true });
writeFileSync(KEY_PATH, JSON.stringify(key, null, 2) + '\n');

const counts = {};
for (const k of key.traces) counts[k.planted] = (counts[k.planted] ?? 0) + 1;
console.log(`${N} traces in ${OUT.slice(ROOT.length + 1)}, key in ${KEY_PATH.slice(ROOT.length + 1)} (version ${VERSION}, draw ${DRAW})`);
console.log('  confounders: ' + Object.entries(confounded).sort().map(([c, n]) => `${c} ${n}`).join(', ') + (VERSION === '0.6' ? '' : `  — floors ${JSON.stringify(floorCounts(N))} met`));
console.log('  planted: ' + Object.entries(counts).sort().map(([s, c]) => `${s} ${c}`).join(', '));
const masked = key.traces.filter((k) => k.planted !== 'survived' && k.ladder_step > 0).length;
console.log(`  ${masked} trace(s) took a ladder step, where §5.2-R's unlock table bars an upstream attribution`);
