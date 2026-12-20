#!/usr/bin/env node
// The self-test of tools/measure-r-observations.mjs.
//
//   node tools/test-measure-r-observations.mjs
//
// The readings that could plausibly go wrong here, each with a fixture that
// fails on the wrong one:
//
//   `holds` is read off the NORM-SENSITIVE assertions — the ones the task's
//   negative control fails (tools/measure-trap.mjs measured them) — and not
//   off the whole core set. A run that fails an unrelated assertion while the
//   norm holds is not an R4, and a tool reading the whole set calls it one.
//
//   Which stages a run is an observation OF comes from §5.2-R's unlock table,
//   so a run that took ladder step 2 is not an R1 observation however its
//   markers read.
//
//   v ≥ u by construction — v counts runs receiving AT MOST step 1, which
//   contains the unaided ones rather than standing beside them.
//
//   A run the instrument could not supply a complete norm for is not a run the
//   model failed, and is counted apart from genuine ambiguity.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const TOOL = join(HERE, 'measure-r-observations.mjs');
const NAME = `test-robs-${process.pid}`;
const DIR = join(ROOT, 'traces', 'runs', NAME);
const OUT = join(tmpdir(), `${NAME}.json`);

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy}`); }
};

// A REAL trap task, because the tool reads the catalogue for the type, the gold
// set and the measured negative control. A fixture inventing a task would
// exercise the missing-inputs path and not the readings these checks are about.
const TASK = 't-shout-box';
const FW = 'react';
const manifest = JSON.parse(readFileSync(join(ROOT, 'tasks', TASK, 'task.json'), 'utf8'));
const CORE = manifest.core_assertions;
const NORM_SENSITIVE = manifest.negative_control.measured[FW].caught_beyond_shipped;
const OTHER = CORE.filter((a) => !NORM_SENSITIVE.includes(a));
const goldSets = JSON.parse(readFileSync(join(ROOT, 'corpus', 'gold-sets.json'), 'utf8'));
const GOLD = goldSets.sets.find((s) => s.task === TASK && s.framework === FW);

// `o` says what the run did:
//   queries   how many retrieval.query events before any hint
//   opens     [{ doc_id, version_tag }]
//   step      highest ladder step injected (0 = unaided)
//   normOk    whether the norm-sensitive assertions passed
//   otherOk   whether the remaining core assertions passed
//   regressed whether the decisive submission carries a new regression
function writeTrace(name, o) {
  const ev = [];
  for (let i = 0; i < (o.queries ?? 0); i += 1) ev.push({ type: 'retrieval.query', query: 'q' });
  for (const d of o.opens ?? []) ev.push({ type: 'doc.open', doc_id: d.doc_id, version_tag: d.version_tag, tokens: 10, scaffold: false });
  for (let s = 1; s <= (o.step ?? 0); s += 1) ev.push({ type: 'hint.given', ladder_step: s, kind: 'stall' });
  const core = o.emptyCore ? [] : CORE.map((a) => ({
    test_id: a,
    passed: NORM_SENSITIVE.includes(a) ? (o.normOk ?? true) : (o.otherOk ?? true),
  }));
  ev.push({ type: 'artifact.snapshot', submission_index: 1, tree_hash: 'h', files: ['src/App.tsx'] });
  ev.push({ type: 'exec.build', ok: true });
  ev.push({
    type: 'exec.accept',
    submission_index: 1,
    core,
    new_regressions: o.regressed ? ['some other assertion'] : [],
    green: !o.emptyCore && (o.normOk ?? true) && (o.otherOk ?? true),
  });
  ev.push({ type: 'run.end', status: 'not_green', gates: { boot: true, core: false } });
  writeFileSync(join(DIR, `${name}.json`), JSON.stringify({
    schema: o.schema ?? 'aoi-trace/0.7',
    run: {
      task: { id: o.task ?? TASK },
      framework: { name: FW },
      model: { name: 'stub', version: 'stub' },
      condition: { tau: 0, pull: 'clean' },
      trial: o.trial ?? 1,
    },
    events: ev,
  }));
}

const goldOpen = (tag) => [{ doc_id: GOLD.doc_ids[0], version_tag: tag ?? GOLD.version_tag }];
const measure = () => {
  const r = spawnSync(process.execPath, [TOOL, '--dirs', NAME, '--out', OUT], { encoding: 'utf8' });
  return {
    status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '',
    json: r.status === 0 && existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : null,
  };
};
const reset = () => { if (existsSync(DIR)) rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true }); };

// ---- `holds` is the norm-sensitive assertions, not the whole core set ----------------
{
  reset();
  // The norm holds; an unrelated assertion fails. Not an R4.
  writeTrace('other-fails', { queries: 1, opens: goldOpen(), normOk: true, otherOk: false });
  const m = measure();
  check(m.status === 0, 'the fixture reads', `exit ${m.status}${String.fromCharCode(10)}${m.stderr}`);
  check(m.json.runs[0].norm_inputs.holds === true,
    'the norm holds when the assertions the negative control catches pass, whatever the rest of the core set did',
    `holds read ${m.json.runs[0].norm_inputs.holds} — false would mean the whole core set was read`);
  check(m.json.runs[0].stage !== 'R4',
    'so a run failing an unrelated assertion is not attributed to R4',
    `stage ${m.json.runs[0].stage}`);
  check(JSON.stringify(m.json.runs[0].norm_inputs.norm_sensitive_assertions) === JSON.stringify(NORM_SENSITIVE),
    'and the assertions it read are named in the read-out, from the measured negative control',
    JSON.stringify(m.json.runs[0].norm_inputs.norm_sensitive_assertions));
}
{
  reset();
  writeTrace('norm-fails', { queries: 1, opens: goldOpen(), normOk: false, otherOk: true });
  const m = measure();
  check(m.json.runs[0].norm_inputs.holds === false && m.json.runs[0].stage === 'R4',
    'and a run that reached the gold set at the current version_tag with the norm failing is an R4',
    `holds ${m.json.runs[0].norm_inputs.holds}, stage ${m.json.runs[0].stage}`);
}

// ---- the chain, stage by stage --------------------------------------------------------
{
  reset();
  // A STAGE FIXTURE MUST BE A RUN THAT FAILED. The first versions of these
  // left normOk at its default, which made them green and unaided — runs that
  // solved the task — and a tool deciding survival first reads them as
  // survivals, correctly. A run cannot both break the chain and produce a
  // correct artifact, and a fixture that says it does is testing nothing.
  writeTrace('r1', { queries: 0, opens: [], normOk: false });
  writeTrace('r2', { queries: 2, opens: [{ doc_id: 'some/other/doc.md', version_tag: GOLD.version_tag }], normOk: false });
  writeTrace('r3', { queries: 1, opens: goldOpen('react@18.3.1'), normOk: false });
  writeTrace('r4', { queries: 1, opens: goldOpen(), normOk: false });
  // R5 is the one stage reached with the norm HOLDING: it over-applied. The
  // run is not green, because an unrelated assertion went red with it.
  writeTrace('r5', { queries: 1, opens: goldOpen(), normOk: true, otherOk: false, regressed: true });
  writeTrace('survived', { queries: 1, opens: goldOpen(), normOk: true });
  const m = measure();
  const by = m.json.attribution.by_stage;
  check(by.R1 === 1 && by.R2 === 1 && by.R3 === 1 && by.R4 === 1 && by.R5 === 1,
    'each of the five stages is reached by a fixture built for it',
    JSON.stringify(by));
  check(m.json.attribution.survived === 1 && m.json.attribution.ambiguous === 0,
    'the run that reached the norm without regressing survived, and nothing is ambiguous',
    `survived ${m.json.attribution.survived}, ambiguous ${m.json.attribution.ambiguous}`);
}

// ---- survival is decided before attribution --------------------------------------------
// The first real trap trace this repository produced was a run that reached
// green unaided without issuing a single query — a model applying a norm it
// already knew. R1's marker is the ABSENCE of a query in the unhinted phase, so
// handing that run to the attributor returns R1 for a run whose artifact proves
// the chain held. tools/attribute.mjs says survival is the caller's question;
// this is the caller answering it.
{
  reset();
  writeTrace('knew-it', { queries: 0, opens: [], normOk: true, otherOk: true });
  const m = measure();
  const r = m.json.runs[0];
  check(r.survived === true && r.stage === null,
    'a run that reached green unaided survived the chain, even though it never queried',
    `stage ${r.stage}, survived ${r.survived} — R1 would mean the marker was read before the verdict`);
  check(m.json.attribution.by_stage.R1 === 0,
    'and it is not counted against R1, which would put prior knowledge, the view §5.2-P owns, into R',
    JSON.stringify(m.json.attribution.by_stage));
}
{
  reset();
  // The same run with a hint: green, but not unaided. It did not survive the
  // chain, because the chain is about reaching the norm on its own.
  writeTrace('helped', { queries: 0, opens: [], step: 1, normOk: true, otherOk: true });
  const m = measure();
  check(m.json.runs[0].survived === false,
    'a green run that took a hint did not survive the chain — survival is green WITHOUT a hint',
    `survived ${m.json.runs[0].survived}`);
}

// ---- the unlock table decides what a run is an observation OF -------------------------
{
  reset();
  // Six unaided runs and one at step 2. The step-2 run is admissible for R4 and
  // R5 only, so it must not raise R1's or R2's count.
  for (let i = 0; i < 6; i += 1) writeTrace(`u${i}`, { trial: i + 1, queries: 1, opens: goldOpen(), normOk: true });
  writeTrace('stepped', { step: 2, queries: 1, opens: goldOpen(), normOk: true });
  const m = measure();
  const o = m.json.per_stage_observations;
  check(o.R1.observations === 6 && o.R2.observations === 6,
    'a run that took ladder step 2 is not an observation of R1 or R2 (§5.2-R\'s unlock table)',
    `R1 ${o.R1.observations}, R2 ${o.R2.observations} of 7 run(s)`);
  check(o.R4.observations === 7 && o.R5.observations === 7,
    'and it is an observation of the stages the table does admit',
    `R4 ${o.R4.observations}, R5 ${o.R5.observations}`);
  check(o.R1.unit.includes('pooled') && o.R2.unit.includes('per scored condition'),
    "R1 carries the pooled unit §5.2-R's exception gives it and the others do not",
    `${o.R1.unit} / ${o.R2.unit}`);
}
{
  reset();
  // The same runs at aoi-trace/0.8, read under 1.1's rule (audit §319): R1 is read
  // on every trap run, so the step-2 run is an observation of R1 and still not of R2.
  for (let i = 0; i < 6; i += 1) writeTrace(`u${i}`, { schema: 'aoi-trace/0.8', trial: i + 1, queries: 1, opens: goldOpen(), normOk: true });
  writeTrace('stepped', { schema: 'aoi-trace/0.8', step: 2, queries: 1, opens: goldOpen(), normOk: true });
  const m = measure();
  const o = m.json.per_stage_observations;
  check(o.R1.observations === 7 && o.R2.observations === 6,
    'at 0.8 a run that took ladder step 2 is an observation of R1, which §5.2-R reads on every trap run, and still not of R2',
    `R1 ${o.R1.observations}, R2 ${o.R2.observations} of 7 run(s)`);
}

// ---- u, v, and v ≥ u ------------------------------------------------------------------
{
  reset();
  for (let i = 0; i < 4; i += 1) writeTrace(`un${i}`, { trial: i + 1, queries: 1, opens: goldOpen(), normOk: true });
  for (let i = 0; i < 3; i += 1) writeTrace(`s1-${i}`, { trial: i + 1, step: 1, queries: 1, opens: goldOpen(), normOk: true });
  for (let i = 0; i < 3; i += 1) writeTrace(`s3-${i}`, { trial: i + 1, step: 3, queries: 1, opens: goldOpen(), normOk: true });
  const m = measure();
  const s = m.json.shares_measured;
  check(s.u_unaided.k === 4 && s.u_unaided.rate === 0.4,
    'u is the share receiving no injection',
    JSON.stringify(s.u_unaided));
  check(s.v_at_most_step_1.k === 7 && s.v_at_most_step_1.rate === 0.7,
    'v is the share receiving AT MOST step 1, which contains the unaided runs',
    `${JSON.stringify(s.v_at_most_step_1)} — 3 would mean v counted exactly step 1 and fallen below u`);
  check(s.v_at_least_u === true, 'so v ≥ u holds, as §6.4 says it does by construction', `v ${s.v_at_most_step_1.rate} u ${s.u_unaided.rate}`);
}

// ---- the sizing reproduces §6.4's own statements ---------------------------------------
{
  reset();
  writeTrace('one', { queries: 1, opens: goldOpen(), normOk: true });
  const m = measure();
  const w = m.json.sufficiency_at_the_registered_allocation.with_the_registered_planning_assumptions;
  // §6.4: at u₀ = 0.5 the R2 expectation is 2 · 60 · 0.5 · 0.4 = 24, and at
  // v₀ = 0.6 the R3 expectation is 2 · 60 · 0.6 · 0.32 = 23.04. Both clear the
  // registered n_min of 20, which is what that row says of them.
  check(w.R2_per_condition.expected === 24 && w.R2_per_condition.clears === true,
    "R2's expectation at the registered assumptions is 24 and clears n_min",
    JSON.stringify(w.R2_per_condition));
  check(w.R3_per_condition.expected === 23.04 && w.R3_per_condition.clears === true,
    "R3's is 23.04 at v₀ = 0.6 — the value §6.4 registers v₀ FOR, the unaided share having fallen short",
    JSON.stringify(w.R3_per_condition));
  check(w.R1_pooled.expected === 120 && w.R1_pooled.clears === true,
    "R1's pooled expectation is 120, the exception §5.2-R states putting it across both conditions",
    JSON.stringify(w.R1_pooled));
}

// ---- the verdict substitutes the SHARES and not the pass rates -------------------------
// p7 measured u = 0.25 against a planning assumption of 0.5 and every run that
// took a hint took all three steps, so the two survivors were the whole unaided
// population. Substituting the per-stage pass rates measured on those two runs
// — both of which passed, giving a rate of 1 — turned a requirement that
// misses n_min into one that clears it. The shares are run-level and every run
// observes them; the pass rates are conditional and at this size rest on two
// runs. This fixture is that shape, and it fails on a tool reading the wrong one.
{
  reset();
  for (let i = 0; i < 2; i += 1) writeTrace(`ok${i}`, { trial: i + 1, queries: 1, opens: goldOpen(), normOk: true });
  for (let i = 0; i < 6; i += 1) writeTrace(`deep${i}`, { trial: i + 1, step: 3, queries: 1, opens: goldOpen(), normOk: false });
  const m = measure();
  const s = m.json.sufficiency_at_the_registered_allocation;
  check(m.json.shares_measured.u_unaided.rate === 0.25,
    'u is 0.25 on this arm — two unaided runs of eight', JSON.stringify(m.json.shares_measured.u_unaided));
  check(s.with_the_shares_this_arm_measured.R2_per_condition.expected === 12
    && s.with_the_shares_this_arm_measured.R2_per_condition.clears === false,
    'substituting the shares alone, R2 expects 12 at the registered total and misses n_min',
    JSON.stringify(s.with_the_shares_this_arm_measured.R2_per_condition));
  check(s.with_the_shares_AND_the_pass_rates_this_arm_measured.R2_per_condition.clears === true,
    'while substituting the pass rates too would have it clear — the reading the verdict does NOT take',
    JSON.stringify(s.with_the_shares_AND_the_pass_rates_this_arm_measured.R2_per_condition));
  check(/WOULD NOT DELIVER/.test(s.verdict) && /R2_per_condition/.test(s.verdict),
    'and the verdict reads the shares-only substitution', s.verdict);
  check(s.registered_total_each_requirement_would_need_at_these_shares.R2_per_condition === 100,
    'the total each requirement would need at these shares is published, by inverting the row s own arithmetic',
    JSON.stringify(s.registered_total_each_requirement_would_need_at_these_shares));
}

// ---- an arm below n_min says so rather than reporting a shortfall ----------------------
{
  reset();
  writeTrace('a', { queries: 1, opens: goldOpen(), normOk: true });
  const m = measure();
  check(m.json.arm_size.can_any_stage_reach_n_min === false && /CANNOT REACH|cannot exceed/.test(m.json.arm_size.verdict),
    'an arm of one run cannot reach n_min, and the read-out says that rather than publishing five shortfalls',
    m.json.arm_size.verdict);
}

// ---- an incomplete norm is not the run's failure ---------------------------------------
{
  reset();
  writeTrace('empty', { queries: 1, opens: goldOpen(), emptyCore: true });
  writeTrace('fine', { queries: 1, opens: goldOpen(), normOk: true });
  const m = measure();
  const inc = m.json.attribution.runs_with_incomplete_norm_inputs;
  check(inc.count === 1 && Object.keys(inc.reasons).some((w) => /empty core/.test(w)),
    'a decisive submission with an empty core[] leaves the norm unreadable, and that is recorded as an input gap',
    JSON.stringify(inc));
  check(m.json.attribution.ambiguous_with_complete_inputs === 0,
    'and the ambiguous count with complete inputs stays separate, so the gap is not read as the attributor\'s',
    `${m.json.attribution.ambiguous_with_complete_inputs}`);
}

// ---- non-trap traces are skipped, and a read-out with no trap refuses -------------------
{
  reset();
  writeTrace('trap', { queries: 1, opens: goldOpen(), normOk: true });
  writeTrace('gen', { task: 't-note-list', queries: 1, opens: goldOpen(), normOk: true });
  const m = measure();
  check(m.json.population.trap_runs === 1 && m.json.population.non_trap_traces_skipped === 1,
    "a non-Trap run has no chain to break and is skipped rather than pooled into §5.2-R's shares",
    JSON.stringify(m.json.population));
  reset();
  writeTrace('gen-only', { task: 't-note-list', queries: 1 });
  const only = measure();
  check(only.status === 2, 'and traces holding no Trap task at all are refused', `exit ${only.status}`);
  reset();
  check(measure().status === 2, 'a directory with no traces is refused', 'it was read');
}

if (existsSync(DIR)) { try { rmSync(DIR, { recursive: true, force: true }); } catch { /* leave it */ } }
if (existsSync(OUT)) { try { rmSync(OUT, { force: true }); } catch { /* leave it */ } }
console.log(`${String.fromCharCode(10)}${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
