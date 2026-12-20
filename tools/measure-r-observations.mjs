#!/usr/bin/env node
// §5.2-R's observation-count criterion, and the sizing calculation behind it.
//
//   node tools/measure-r-observations.mjs [--dirs pilot-p7] [--out corpus/r-observations-0.7.json]
//
// THE CRITERION. §5.2-R's acceptance criteria include one that asks whether
// each stage of the R chain reaches n_min observations, at the unit that
// criterion fixes: per framework × model point and per scored condition, with
// R1 alone taken across both conditions on §5.2-R's own exception. Serial
// attrition makes it demanding exactly when R1 is doing its job, which is why
// §6.4's s_trap row gives the trap cells an enlarged allocation.
//
// THE SIZING, AND WHY A SMALL ARM STILL SAYS SOMETHING. §6.4's s_trap row
// registers 60 trap task-seeds per scored condition per paraphrase variant and
// sizes the stages on five planning assumptions — the per-stage pass rates
// p₁ = 0.4 and p₂–p₄ = 0.8, the unaided share u₀ = 0.5 on which R1 and R2
// are counted, and the share v₀ = 0.6 of runs receiving AT MOST ladder step 1,
// on which R3 is counted. The row states the three requirements in its own
// words and this file evaluates them, which that cell deliberately does not:
//
//   R1 (pooled)      2 · n_para · total · u        ≥ n_min
//   R2 (per cond.)   n_para · total · u · p₁       ≥ n_min
//   R3 (per cond.)   n_para · total · v · p₁p₂     ≥ n_min
//
// An arm below the registered allocation cannot reach n_min and this file says
// so rather than reporting a shortfall. What it CAN do is put measured shares
// in place of the assumed ones and re-run those three requirements AT THE
// REGISTERED ALLOCATION — a finding about the registry rather than about the
// arm. The row is explicit that this is an expected-observation sufficiency
// calculation and not a power calculation, and nothing here claims otherwise.
//
// THE ATTRIBUTOR IS §5.2-R'S AND LIVES IN tools/attribute.mjs. This file reads
// its verdicts and does not re-implement the unlock table.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { attribute, admissible, highestStep, RULE, VERSION, ruleFor } from './attribute.mjs';
import { conditionOf } from './lib/condition.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--dirs', '--dir', '--out'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const BS = String.fromCharCode(92);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

// §6.4's rows. Each digit here is that table's and is named with its row, so a
// reader can see which registration a figure came from.
const REGISTERED = {
  n_min: { value: 20, row: "§6.4's n_min row — per-stage R observations" },
  trap_total: { value: 60, row: "§6.4's s_trap row — trap task-seeds per scored condition per paraphrase variant" },
  n_para: { value: 2, row: "§10-1's paraphrase-variant count" },
  u0: { value: 0.5, row: "§6.4's s_trap row — the unaided share R1 and R2 are counted on" },
  v0: { value: 0.6, row: "§6.4's s_trap row — the share receiving at most ladder step 1, which R3 is counted on" },
  p1: { value: 0.4, row: "§6.4's s_trap row — R1's planning pass rate" },
  p2_p4: { value: 0.8, row: "§6.4's s_trap row — the planning pass rate of R2, R3 and R4" },
};

const dirNames = (flag('--dirs', null) ?? flag('--dir', 'pilot-p7')).split(',').map((d) => d.trim()).filter(Boolean);
const isBare = (d) => !d.includes('/') && !d.includes(BS);
const dirs = dirNames.map((d) => resolve(ROOT, isBare(d) ? join('traces', 'runs', d) : d));
const outPath = resolve(ROOT, flag('--out', 'corpus/r-observations-0.7.json'));

const manifestCache = new Map();
const manifestOf = (id) => {
  if (!manifestCache.has(id)) {
    const p = join(ROOT, 'tasks', id, 'task.json');
    manifestCache.set(id, existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null);
  }
  return manifestCache.get(id);
};

// ---- WHAT THE ATTRIBUTOR NEEDS THAT A TRACE DOES NOT CARRY ---------------------------
// tools/attribute.mjs takes a `norm` — the gold document set, the version_tag
// that counts as current, and whether the norm HOLDS on the run's artifact —
// because "neither is a property of the trace, and an attributor that read them
// off the trace would be reading the answer". On the synthetic sample the
// generator supplies all three. On a run a model produced they come from three
// artifacts this repository already holds, and none of them is a judgement made
// here:
//
//   gold_documents, version_tag   corpus/gold-sets.json, §4.5-f's sets, per
//                                 (task, framework), built by tools/build-gold-sets.mjs
//   holds                         the assertions the task's NEGATIVE CONTROL
//                                 fails — `negative_control.measured.<fw>.caught_beyond_shipped`,
//                                 measured by tools/measure-trap.mjs — all
//                                 passing in the run's decisive submission.
//
// The last is the load-bearing choice and it is made this way because the
// repository already measured it: a trap task is authored so an implementation
// that never thinks about the norm fails the core set, and the assertions that
// catch the negative control ARE the norm-sensitive ones. Reading `holds` off
// the whole core set instead would let an unrelated assertion decide R4.
const goldSets = (() => {
  const p = join(ROOT, 'corpus', 'gold-sets.json');
  if (!existsSync(p)) return null;
  const g = JSON.parse(readFileSync(p, 'utf8'));
  const by = new Map();
  for (const s of g.sets ?? []) by.set(`${s.task}|${s.framework}`, s);
  return by;
})();

function normFor(taskId, framework, trace, manifest) {
  const missing = [];
  const set = goldSets?.get(`${taskId}|${framework}`) ?? null;
  if (!set) missing.push(`no §4.5-f gold set for ${taskId} at ${framework} in corpus/gold-sets.json`);

  const caught = manifest?.negative_control?.measured?.[framework]?.caught_beyond_shipped ?? null;
  if (!Array.isArray(caught) || !caught.length) missing.push(`no measured negative-control result for ${taskId} at ${framework}, so which assertions carry the norm is not established`);

  // §0.3 reads a non-Comprehension run's verdict at the HIGHEST submission
  // index; §2.2 at 0.7 and audit §196 make an empty core[] no verdict at all.
  const accepts = (trace.events ?? []).filter((e) => e.type === 'exec.accept');
  const decisive = accepts.at(-1);
  let holds = null;
  if (!decisive) missing.push('the run made no submission, so there is no artifact to read the norm off');
  else if (!decisive.core?.length) missing.push('the decisive submission carries an empty core[] — no verdict (§196)');
  else if (Array.isArray(caught) && caught.length) {
    const byId = new Map(decisive.core.map((c) => [c.test_id, c.passed]));
    const unknown = caught.filter((id) => !byId.has(id));
    if (unknown.length) missing.push(`the negative control names assertion(s) the run did not report: ${unknown.join('; ')}`);
    else holds = caught.every((id) => byId.get(id) === true);
  }

  return {
    norm: {
      gold_documents: set?.doc_ids ?? [],
      version_tag: set?.version_tag ?? null,
      holds,
    },
    norm_sensitive_assertions: Array.isArray(caught) ? caught : null,
    missing,
  };
}

const files = [];
for (const d of dirs) {
  if (!existsSync(d)) { console.error(`no ${d}`); process.exit(2); }
  for (const f of readdirSync(d).filter((x) => x.endsWith('.json')).sort()) files.push({ d, f });
}
if (!files.length) { console.error(`no traces in ${dirNames.join(', ')}`); process.exit(2); }

// §5.2-R's shares are a framework's TRAP runs. A non-trap run has no targeted
// norm and no chain to break, so it is not in any of these populations — and a
// tool that pooled it would report a share over a denominator the row does not
// have.
const runs = [];
let skippedNonTrap = 0;
for (const { d, f } of files) {
  const trace = JSON.parse(readFileSync(join(d, f), 'utf8'));
  const m = manifestOf(trace.run.task.id);
  if (m?.type !== 'Trap') { skippedNonTrap += 1; continue; }
  const step = highestStep(trace);
  // 1.1's rule for a 0.8 trace: R1 is read on every trap run (attribute.mjs, audit §319).
  const rule = ruleFor(trace.schema);
  const built = normFor(trace.run.task.id, trace.run.framework.name, trace, m);

  // SURVIVAL IS DECIDED HERE AND NOT BY THE ATTRIBUTOR. tools/attribute.mjs
  // says so in its own header — "It does not decide whether the chain
  // survived. That is the trap run's own green-without-a-hint question" — and
  // a caller that hands it every run and reads back a stage gets a wrong
  // answer on the runs that succeeded: a model carrying the norm from training
  // applies it without issuing a query, so R1's marker ("no retrieval.query in
  // the unhinted phase") fires on a run whose artifact proves the chain was
  // never broken. The first real trap trace this repository produced was
  // exactly that run, and this file attributed it to R1 until the ordering was
  // fixed (audit §201). §5.2-P is the view that measures prior knowledge; R1
  // is not, and reading a correct unqueried run as a failure to notice would
  // put popularity into R.
  //
  // So: a trap run survived the chain when it reached green WITHOUT a hint —
  // green at §0.3's reading, which is the highest submission index and which
  // an empty core[] does not satisfy (§2.2 at 0.7, audit §196). Those runs are
  // not attributed to a stage; the rest go to the attributor.
  const accepts = (trace.events ?? []).filter((e) => e.type === 'exec.accept');
  const decisive = accepts.at(-1);
  const endedGreen = !!decisive && decisive.green === true && decisive.core.length > 0;
  const chainSurvived = endedGreen && step === 0;
  const a = chainSurvived
    ? { stage: null, survived: true, step, admissible: admissible(step, rule), why: ['reached green unaided — the chain was not broken'] }
    : attribute(trace, built.norm, rule);
  runs.push({
    file: f,
    task: trace.run.task.id,
    level: m.level,
    norm: m.targets_norm,
    norm_inputs: {
      gold_documents: built.norm.gold_documents.length,
      version_tag: built.norm.version_tag,
      holds: built.norm.holds,
      norm_sensitive_assertions: built.norm_sensitive_assertions,
      missing: built.missing,
    },
    framework: trace.run.framework.name,
    model: trace.run.model?.name ?? null,
    condition: conditionOf(trace.run.condition),
    variant: trace.run.prompt_variant ?? null,
    trial: trace.run.trial ?? null,
    step,                       // null / 1 / 2 / 3 — the highest ladder step injected
    admissible: admissible(step, rule),
    attributor: rule.version,
    stage: a.stage,             // 'R1'..'R5' | 'ambiguous' | null when it survived
    survived: a.survived,
    ended_green: endedGreen,
    why: a.why,
  });
}
if (!runs.length) { console.error(`no Trap task among the ${files.length} trace(s) read — §5.2-R has no population here`); process.exit(2); }

const frameworks = [...new Set(runs.map((r) => r.framework))].sort();
const models = [...new Set(runs.map((r) => r.model))].sort();
const conditions = [...new Set(runs.map((r) => r.condition))].sort();
const tasks = [...new Set(runs.map((r) => r.task))].sort();
const shareOf = (k, n) => ({ k, n, rate: n ? Number((k / n).toFixed(4)) : null });

// ---- the two shares the sizing rests on ----------------------------------------------
// u is the share receiving NO injection; v the share receiving AT MOST step 1.
// v ≥ u by construction, the unaided runs being a subset — a property the read-out
// checks rather than assumes, because a tool computing v as "exactly step 1"
// would break it and return a v below u.
const unaided = runs.filter((r) => r.step === null || r.step === 0);
const atMostOne = runs.filter((r) => r.step === null || r.step === 0 || r.step === 1);
const u = shareOf(unaided.length, runs.length);
const v = shareOf(atMostOne.length, runs.length);

// ---- per-stage observations, at the unit the criterion fixes --------------------------
// A run is an observation of a stage when that stage is admissible for it under
// §5.2-R's unlock table AND the run is placeable — an ambiguous run is reported
// separately and is not an observation of any stage.
const placeable = runs.filter((r) => r.stage !== 'ambiguous');
const observationsOf = (stage, pop) => pop.filter((r) => r.admissible.includes(stage)).length;
const STAGES = ['R1', 'R2', 'R3', 'R4', 'R5'];

const perStage = {};
for (const s of STAGES) {
  // R1 is pooled across conditions on §5.2-R's own exception; the rest are per
  // condition. Both units are published so the exception is visible.
  const pooled = observationsOf(s, placeable);
  const byCondition = Object.fromEntries(conditions.map((c) => [c, observationsOf(s, placeable.filter((r) => r.condition === c))]));
  const unit = s === 'R1' ? 'pooled across both scored conditions (§5.2-R\'s exception)' : 'per scored condition';
  const count = s === 'R1' ? pooled : Math.min(...Object.values(byCondition));
  perStage[s] = {
    unit,
    observations: count,
    pooled,
    by_condition: byCondition,
    n_min: REGISTERED.n_min.value,
    reaches_n_min: count >= REGISTERED.n_min.value,
  };
}

// ---- the per-stage pass rates, as serial attrition ------------------------------------
// The chain is serial: a run attributed to R3 passed R1 and R2, and a run that
// survived passed all five. So each stage's pass rate is taken over the runs
// that reached it AND for which it is admissible — not over every run, which
// would divide by a population the ladder has already removed from the stage.
const rank = Object.fromEntries(STAGES.map((s, i) => [s, i]));
const passRates = {};
for (const s of STAGES) {
  const atRisk = placeable.filter((r) => r.admissible.includes(s)
    && (r.survived || r.stage === null || rank[r.stage] >= rank[s]));
  const failed = atRisk.filter((r) => r.stage === s).length;
  passRates[s] = {
    at_risk: atRisk.length,
    failed,
    pass_rate: atRisk.length ? Number(((atRisk.length - failed) / atRisk.length).toFixed(4)) : null,
    planning_assumption: s === 'R1' ? REGISTERED.p1.value : (s === 'R5' ? null : REGISTERED.p2_p4.value),
    _note: s === 'R5' ? "§6.4's s_trap row registers planning rates for R1 through R4; R5 carries none." : null,
  };
}

// ---- the three requirements, at the REGISTERED allocation ------------------------------
// The row states them; this evaluates them, once with the registered planning
// assumptions and once with the shares measured above. The arithmetic is the
// row's own and the digits come from REGISTERED, so a change to a row moves
// this and nothing restates it.
const N = REGISTERED.trap_total.value;
const P = REGISTERED.n_para.value;
const requirement = (uu, vv, p1, p2) => ({
  R1_pooled: { expected: Number((2 * P * N * uu).toFixed(2)), clears: 2 * P * N * uu >= REGISTERED.n_min.value },
  R2_per_condition: { expected: Number((P * N * uu * p1).toFixed(2)), clears: P * N * uu * p1 >= REGISTERED.n_min.value },
  R3_per_condition: { expected: Number((P * N * vv * p1 * p2).toFixed(2)), clears: P * N * vv * p1 * p2 >= REGISTERED.n_min.value },
});
const withRegistered = requirement(REGISTERED.u0.value, REGISTERED.v0.value, REGISTERED.p1.value, REGISTERED.p2_p4.value);
const p1Obs = passRates.R1.pass_rate;
const p2Obs = passRates.R2.pass_rate;

// WHICH MEASURED QUANTITY MAY BE SUBSTITUTED, AND WHICH MAY NOT. u and v are
// run-level shares: every trap run is one observation of each, so a small arm
// measures them weakly but honestly. The per-stage pass rates are not — serial
// attrition means R2's rate is taken over the runs that passed R1, which at a
// small arm is a handful, and a rate of 1 on two runs is not evidence that the
// stage never fails. Substituting it INFLATES the expectation and can turn a
// failing requirement into a passing one: at this arm's shares the registered
// allocation misses n_min for R2 and R3 on the registered pass rates and clears
// both on the observed ones, which is the observed rate of 1 on two runs doing
// the work. So the verdict reads the shares-only substitution, and the
// everything-substituted reading is published beside it with its at-risk counts
// so a reader can see how thin it is.
const withObservedShares = u.rate === null ? null
  : requirement(u.rate, v.rate, REGISTERED.p1.value, REGISTERED.p2_p4.value);
const withObservedEverything = u.rate === null ? null
  : requirement(u.rate, v.rate, p1Obs ?? REGISTERED.p1.value, p2Obs ?? REGISTERED.p2_p4.value);

// What the registered total would have to be, at the measured shares and the
// registered pass rates, for each requirement to reach n_min. Inverting the
// row's own arithmetic rather than stating a second sizing rule.
const requiredTotal = u.rate ? {
  R1_pooled: Math.ceil(REGISTERED.n_min.value / (2 * P * u.rate)),
  R2_per_condition: Math.ceil(REGISTERED.n_min.value / (P * u.rate * REGISTERED.p1.value)),
  R3_per_condition: v.rate ? Math.ceil(REGISTERED.n_min.value / (P * v.rate * REGISTERED.p1.value * REGISTERED.p2_p4.value)) : null,
  registered: N,
} : null;

// An arm below the registered allocation cannot reach n_min on any stage, and
// saying which stages "fell short" would report the arm's size as a finding
// about the framework. Computed, not asserted: the largest observation count
// this arm could produce is its own run count.
const armCanReach = runs.length >= REGISTERED.n_min.value;

const out = {
  _what: "§5.2-R's observation-count criterion on the pilot's trap runs, and the sizing calculation §6.4's s_trap row rests on, re-evaluated with the shares these runs measured. This file registers nothing.",
  measured_by: 'tools/measure-r-observations.mjs',
  attributor: { version: VERSION, unlock_table: RULE.unlock, versions_read: [...new Set(runs.map((r) => r.attributor))].sort() },
  read_from: dirNames,
  registered: REGISTERED,
  population: {
    trap_runs: runs.length,
    non_trap_traces_skipped: skippedNonTrap,
    frameworks, models, conditions, tasks,
    n_trap: tasks.length,
    s_trap_at_this_n_trap: Math.ceil(REGISTERED.trap_total.value / Math.max(1, tasks.length)),
    seeds_run_per_task: Number((runs.length / Math.max(1, tasks.length)).toFixed(2)),
    _unit: "§5.2-R's criterion is per framework × model point and per scored condition; this arm is one of each unless the lists above say otherwise.",
  },
  arm_size: {
    runs: runs.length,
    registered_allocation_per_condition_per_variant: REGISTERED.trap_total.value,
    can_any_stage_reach_n_min: armCanReach,
    verdict: armCanReach
      ? 'this arm is large enough that a stage could reach n_min, so the per-stage counts below are the criterion\'s.'
      : `AT THIS ARM SIZE NO STAGE CAN REACH n_min = ${REGISTERED.n_min.value}: the arm is ${runs.length} trap run(s) and a stage's observations cannot exceed that. The per-stage counts below are reported so the shape is visible, and they are not a shortfall of the framework. What this arm measures is the shares and pass rates the sizing rests on, evaluated at the registered allocation further down.`,
  },
  shares_measured: {
    u_unaided: { ...u, planning_assumption: REGISTERED.u0.value, _def: 'the share of trap runs receiving no injection — R1 and R2 are counted on these' },
    v_at_most_step_1: { ...v, planning_assumption: REGISTERED.v0.value, _def: 'the share receiving at most ladder step 1 — R3 is counted on these' },
    v_at_least_u: v.rate === null || u.rate === null ? null : v.rate >= u.rate,
    _v_ge_u: '§6.4: v ≥ u by construction, the unaided runs being a subset. A read-out where it fails has computed v as "exactly step 1".',
  },
  per_stage_observations: perStage,
  per_stage_pass_rates: passRates,
  sufficiency_at_the_registered_allocation: {
    _what: `The three requirements §6.4's s_trap row states, evaluated at its registered total of ${N} trap task-seeds per scored condition per paraphrase variant.`,
    with_the_registered_planning_assumptions: withRegistered,
    with_the_shares_this_arm_measured: withObservedShares,
    with_the_shares_AND_the_pass_rates_this_arm_measured: withObservedEverything,
    _why_the_verdict_reads_shares_only: "u and v are run-level shares and every trap run observes both. The per-stage pass rates are conditional on surviving the stages above, so at a small arm they rest on a handful of runs and a rate of 1 is not evidence a stage never fails; substituting them inflates the expectation. The reading beside this one substitutes them too, with the at-risk counts in per_stage_pass_rates, and is shown rather than read.",
    registered_total_each_requirement_would_need_at_these_shares: requiredTotal,
    verdict: withObservedShares === null ? 'no share could be measured'
      : (() => {
        const broke = Object.entries(withObservedShares).filter(([k, x]) => !x.clears && withRegistered[k].clears).map(([k]) => k);
        return broke.length
          ? `THE REGISTERED ALLOCATION WOULD NOT DELIVER n_min FOR ${broke.join(', ')} AT THE SHARES THIS ARM MEASURED. The row's sizing clears at its planning assumptions and does not at the observed ones, so the finding is the assumption and not the allocation. §6.4 is where a planning assumption is re-registered.`
          : 'at the shares this arm measured, the registered allocation still clears every requirement the row states.';
      })(),
  },
  attribution: {
    _what: 'What the attributor returned on these traces. Until this arm it had only ever read traces the generator planted (§194), so the ambiguous rate here is its first reading of model output.',
    survived: runs.filter((r) => r.survived).length,
    ambiguous: runs.filter((r) => r.stage === 'ambiguous').length,
    by_stage: STAGES.reduce((m, s) => ({ ...m, [s]: runs.filter((r) => r.stage === s).length }), {}),
    by_ladder_step: runs.reduce((m, r) => ({ ...m, [r.step ?? 'none']: (m[r.step ?? 'none'] ?? 0) + 1 }), {}),
    ambiguous_reasons: runs.filter((r) => r.stage === 'ambiguous').map((r) => ({ file: r.file, why: r.why })),
    // A RUN THE INSTRUMENT COULD NOT SUPPLY IS NOT A RUN THE MODEL FAILED. Where
    // a gold set, a measured negative control or a readable verdict is missing,
    // the attributor is handed an incomplete norm and returns ambiguous through
    // no property of the run. Those are counted apart so the ambiguous rate is
    // not read as the attributor's or the framework's.
    runs_with_incomplete_norm_inputs: {
      count: runs.filter((r) => r.norm_inputs.missing.length).length,
      of_which_ambiguous: runs.filter((r) => r.norm_inputs.missing.length && r.stage === 'ambiguous').length,
      reasons: runs.filter((r) => r.norm_inputs.missing.length)
        .reduce((m, r) => { for (const w of r.norm_inputs.missing) m[w] = (m[w] ?? 0) + 1; return m; }, {}),
    },
    ambiguous_with_complete_inputs: runs.filter((r) => r.stage === 'ambiguous' && !r.norm_inputs.missing.length).length,
  },
  runs,
};

writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);

console.log(`${runs.length} trap run(s) from ${dirNames.join(', ')}${skippedNonTrap ? ` (${skippedNonTrap} non-trap trace(s) skipped)` : ''}: ${tasks.length} task(s) at ${frameworks.join(', ')} / ${conditions.join(', ')}`);
console.log(`  ${out.arm_size.verdict}`);
console.log(`${LF}shares: u = ${u.rate} (${u.k}/${u.n}, assumption ${REGISTERED.u0.value});  v = ${v.rate} (${v.k}/${v.n}, assumption ${REGISTERED.v0.value})`);
for (const s of STAGES) {
  const o = perStage[s]; const p = passRates[s];
  console.log(`  ${s}: ${o.observations} observation(s) ${o.unit}; pass rate ${p.pass_rate ?? '—'} on ${p.at_risk} at risk${p.planning_assumption === null ? '' : ` (assumption ${p.planning_assumption})`}`);
}
console.log(`${LF}at the registered ${N} trap task-seeds:`);
for (const k of Object.keys(withRegistered)) {
  const a = withRegistered[k]; const b = withObservedShares?.[k]; const c2 = withObservedEverything?.[k];
  console.log(`  ${k}: assumptions ${a.expected} ${a.clears ? '≥' : '<'} ${REGISTERED.n_min.value}${b ? `;  observed shares ${b.expected} ${b.clears ? '≥' : '<'} ${REGISTERED.n_min.value}` : ''}${c2 ? `;  [shares and pass rates ${c2.expected}]` : ''}`);
}
if (requiredTotal) console.log(`  at these shares the registered total would need to be: R1 ${requiredTotal.R1_pooled}, R2 ${requiredTotal.R2_per_condition}, R3 ${requiredTotal.R3_per_condition} — registered ${requiredTotal.registered}`);
console.log(`  ${out.sufficiency_at_the_registered_allocation.verdict}`);
console.log(`${LF}attribution: ${out.attribution.survived} survived, ${out.attribution.ambiguous} ambiguous, by stage ${JSON.stringify(out.attribution.by_stage)}`);
const inc = out.attribution.runs_with_incomplete_norm_inputs;
if (inc.count) {
  console.log(`  ${inc.count} run(s) had incomplete norm inputs (${inc.of_which_ambiguous} of them ambiguous) — not a property of the run:`);
  for (const [w, c] of Object.entries(inc.reasons)) console.log(`    ${c}x ${w}`);
  console.log(`  ambiguous WITH complete inputs: ${out.attribution.ambiguous_with_complete_inputs}`);
}
console.log(`${LF}wrote ${outPath.split(BS).join('/').replace(/^.*\/(corpus\/)/, '$1')}`);
