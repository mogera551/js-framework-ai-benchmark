#!/usr/bin/env node
// §3.5's C-mix check, read off a single-framework pilot's traces.
//
//   node tools/measure-c-mix.mjs --traces pilot-p25 [--version 0.9] [--out corpus/c-mix-check-0.9.json] [--ledger tools/run-ledger.json]
//
// WHAT §3.5 JUDGES. Two quantities, on the pilot framework's arms, once per
// version:
//
//   Δ_mix — "the pooled pass rate (§5.2-P's pass@1, pooled over the arm's
//     Generation runs) under C-mix − max(the same rate under C1 at the base push
//     budget, under C2), computed on Generation tasks only". pass@1 reads the
//     first artifact: the exec.accept at submission index 1, as
//     tools/measure-saturation.mjs reads it. The comparator is whichever arm
//     realizes the maximum; where the two tie, both realize it, and this tool
//     takes the one whose interval is wider, the conservative side.
//
//   pull-suppression — "clamp(1 − (retrieval.query firing rate under C-mix ÷
//     firing rate under C2), 0, 1), computed on Trap tasks, both rates read over
//     the run's opening N_idle agent steps". A firing rate is the share of runs
//     in which a retrieval.query falls inside that window — the delta-method form
//     §3.5 registers takes binomial rates over runs (n_Cmix, n_C2). The C2 arm is
//     the trap runs at the variant C-mix runs; C2 trap runs at any other variant
//     are left out and counted.
//
// THE DECISION RULE. The check closes where the two-sided 95% interval for
// |Δ_mix| lies within ε_mix AND the one-sided 95% upper bound on
// pull-suppression is at most σ_pull. The |Δ_mix| interval is Δ_mix's
// two-sided interval folded at zero. The pull-suppression bound is
// 1 − ρ̂(1 − 1.645 · SE_rel), SE_rel = √((1 − ρp₁)/(n_Cmix · ρp₁) + (1 − p₁)/(n_C2 · p₁)),
// computed on the unclamped quantity and clamped only when reported.
//
// THE STATES, IN §3.5's ORDER AT THE END OF THE ARMS. Is the quantity formed at
// all (no trap runs: not-applicable); did the C2 arm produce a denominator (it
// never fired: not-decidable — "at that declaration point the denominator
// question is asked before the region questions"); is the closing region at the
// realized p₁ empty (not-closable); is it no wider than one step of the ratio's
// grid, (1/n_Cmix)/p₁ (zero-bound-only). In the first three the version's check
// closes on Δ_mix alone and the record says which state produced that.
//
// THE INTERVAL FOR Δ_mix IS NOT NAMED BY THE SPEC, AND BOTH CANDIDATES ARE
// PRINTED. §3.5 says "the two-sided 95% interval" and §6.4's ε_mix row computes
// its half-width with the Wald form, √(p₁q₁/n₁ + p₂q₂/n₂) × 1.96 — at mid-range
// rates, which is where that row sizes ε_mix. At a rate of 0 or 1 the Wald form
// has zero width, and a model that is green on every first submission puts both
// arms there. So the Newcombe hybrid-score interval (Wilson on each arm) is
// printed beside it, and the verdict is stated for each. Where they agree the
// estimator does not matter; where they divide, the divergence is a finding and
// not something this file settles.
//
// WHAT THIS FILE DOES NOT DO: it registers nothing and runs nothing. It refuses
// a population that is not one pilot framework's §3.5 arms — a C1 run at a push
// budget other than the base one, a C-mix run at a variant other than the one
// frozen with the set, or traces from more than one framework.

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { conditionOf } from './lib/condition.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--version', '--traces', '--out', '--ledger'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const BS = String.fromCharCode(92);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const refuse = (why) => { console.error(`NOT READ: ${why}`); process.exit(2); };

// §6.4's rows this check reads, per version. ε_mix, σ_pull and τ_mix are fixed
// now and have not moved since 0.7; N_idle is the window and moved at 0.9.
const VALUES_BY_VERSION = {
  '0.8': { N_idle: 30 },
  '0.9': { N_idle: 10 },
};
const VERSION = flag('--version', '0.9');
if (!VALUES_BY_VERSION[VERSION]) refuse(`no registered values for version ${VERSION} — known: ${Object.keys(VALUES_BY_VERSION).join(', ')}`);
const REGISTERED = {
  version: VERSION,
  N_idle: VALUES_BY_VERSION[VERSION].N_idle,
  epsilon_mix_points: 25,
  sigma_pull: 0.6,
  tau_mix: 8000,
  base_push_budget: 8000,
  _rows: "§6.4's ε_mix, σ_pull, τ_mix (equal to §3.2's base push budget) and N_idle rows; the window is the opening N_idle agent steps (§3.5)",
};

const tracesArg = flag('--traces', null);
if (!tracesArg) refuse('name the pilot with --traces (a directory under traces/runs, or a path)');
const isBare = !tracesArg.includes('/') && !tracesArg.includes(BS);
const dir = resolve(ROOT, isBare ? join('traces', 'runs', tracesArg) : tracesArg);
if (!existsSync(dir)) refuse(`no ${dir}`);
const outPath = resolve(ROOT, flag('--out', `corpus/c-mix-check-${VERSION}.json`));
const ledgerPath = resolve(ROOT, flag('--ledger', join('tools', 'run-ledger.json')));
const cmixSetPath = process.env.AOI_CMIX_PATH || join(ROOT, 'corpus', 'c-mix.json');
const frozenVariant = JSON.parse(readFileSync(cmixSetPath, 'utf8')).variant ?? null;
if (!frozenVariant) refuse(`${cmixSetPath} freezes no variant, so there is no C-mix variant to read the arms at (§3.5)`);

const TASKS_DIR = process.env.AOI_TASKS_DIR || join(ROOT, 'tasks');
const manifestCache = new Map();
const manifestOf = (id) => {
  if (!manifestCache.has(id)) {
    const p = join(TASKS_DIR, id, 'task.json');
    manifestCache.set(id, existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null);
  }
  return manifestCache.get(id);
};

// One agent tool invocation emits exactly one of these (tools/harness.mjs: a
// search is a retrieval.query, an open a doc.open or, on a miss, an agent.step,
// a read an agent.step, a write a gen.edit, a submission an artifact.snapshot).
// retrieval.results and the exec.* a submission triggers are the harness's.
const isInvocation = (e) => ['agent.step', 'doc.open', 'gen.edit', 'retrieval.query'].includes(e.type)
  || (e.type === 'artifact.snapshot' && Number.isFinite(e.submission_index));

const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
if (!files.length) refuse(`no traces in ${dir}`);
const runs = [];
const ignored = { c0: 0, c3: 0, other_type: 0 };
for (const f of files) {
  const t = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const m = manifestOf(t.run.task.id);
  const condition = conditionOf(t.run.condition);
  if (condition === 'c0' || condition === 'c3') { ignored[condition] += 1; continue; }
  if (!m || !['Generation', 'Trap'].includes(m.type)) { ignored.other_type += 1; continue; }
  const ev = t.events ?? [];
  const accepts = ev.filter((e) => e.type === 'exec.accept');
  const first = accepts.find((e) => e.submission_index === 1) ?? null;
  const firstSnap = ev.findIndex((e) => e.type === 'artifact.snapshot' && e.submission_index === 1);
  const before1 = firstSnap >= 0 ? ev.slice(0, firstSnap) : ev;
  const inv = ev.filter(isInvocation);
  const firstHint = ev.findIndex((e) => e.type === 'hint.given');
  runs.push({
    file: f,
    task: t.run.task.id,
    type: m.type,
    framework: t.run.framework?.name ?? null,
    condition,
    tau: t.run.condition?.tau ?? 0,
    variant: t.run.prompt_variant ?? null,
    status: ev.find((e) => e.type === 'run.end')?.status ?? null,
    pass1: !!first && first.green === true && (first.core ?? []).length > 0,
    // §5.2-P's one-shot window forbids agent-emitted exec.* and hint.given
    // before index 1. The harness has no agent tool that emits exec.*, so any
    // exec.* before the first snapshot would be a harness fault; a hint there
    // is the ladder, which fires under C2 and nowhere else.
    hint_before_1: before1.some((e) => e.type === 'hint.given'),
    exec_before_1: before1.some((e) => typeof e.type === 'string' && e.type.startsWith('exec.')),
    invocations: inv.length,
    fired_in_window: inv.slice(0, REGISTERED.N_idle).some((e) => e.type === 'retrieval.query'),
    fired_anywhere: inv.some((e) => e.type === 'retrieval.query'),
    // §7.5: the realized unhinted phase, in invocations — up to the first hint,
    // or the whole run where none fired.
    unhinted_phase: firstHint < 0 ? inv.length : ev.slice(0, firstHint).filter(isInvocation).length,
  });
}
if (!runs.length) refuse(`no Generation or Trap run under C1, C2 or C-mix in ${dir}`);

// ---- the population is one pilot framework's §3.5 arms -----------------------------
const frameworks = [...new Set(runs.map((r) => r.framework))];
if (frameworks.length !== 1) refuse(`§3.5's rule is applied on the pilot framework's arms, and ${dir} holds ${frameworks.join(', ')}`);
const offBudget = runs.filter((r) => r.condition === 'c1' && r.tau !== REGISTERED.base_push_budget);
if (offBudget.length) refuse(`Δ_mix's C1 arm is C1 at the base push budget (${REGISTERED.base_push_budget}), and ${offBudget.length} C1 run(s) here ran at ${[...new Set(offBudget.map((r) => r.tau))].join(', ')}`);
const offVariant = runs.filter((r) => r.condition === 'cmix' && r.variant !== frozenVariant);
if (offVariant.length) refuse(`C-mix runs the variant frozen with its set (${frozenVariant}), and ${offVariant.length} C-mix run(s) here ran at ${[...new Set(offVariant.map((r) => r.variant))].join(', ')}`);
const offTau = runs.filter((r) => r.condition === 'cmix' && r.tau !== REGISTERED.tau_mix);
if (offTau.length) refuse(`C-mix runs at τ_mix = ${REGISTERED.tau_mix}, and ${offTau.length} C-mix run(s) here ran at another budget`);

// ---- arithmetic ------------------------------------------------------------------
const Z2 = 1.959963984540054;
const Z1 = 1.645; // §3.5 writes 1.645 into the pull-suppression bound
const round = (x, d = 4) => (x === null || !Number.isFinite(x) ? x : Number(x.toFixed(d)));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const wilson = (k, n) => {
  const p = k / n;
  const den = 1 + (Z2 * Z2) / n;
  const centre = (p + (Z2 * Z2) / (2 * n)) / den;
  const half = (Z2 * Math.sqrt((p * (1 - p)) / n + (Z2 * Z2) / (4 * n * n))) / den;
  return [Math.max(0, centre - half), Math.min(1, centre + half)];
};
const fold = ([lo, hi]) => (lo <= 0 && hi >= 0 ? [0, Math.max(-lo, hi)] : [Math.min(Math.abs(lo), Math.abs(hi)), Math.max(Math.abs(lo), Math.abs(hi))]);
const arm = (xs, key = 'pass1') => ({ n: xs.length, k: xs.filter((r) => r[key]).length, rate: xs.length ? xs.filter((r) => r[key]).length / xs.length : null });

function deltaInterval(a, b) {
  // a − b, both as {k, n}; returns points.
  const p1 = a.k / a.n;
  const p2 = b.k / b.n;
  const d = p1 - p2;
  const se = Math.sqrt((p1 * (1 - p1)) / a.n + (p2 * (1 - p2)) / b.n);
  const wald = [d - Z2 * se, d + Z2 * se];
  const [l1, u1] = wilson(a.k, a.n);
  const [l2, u2] = wilson(b.k, b.n);
  const newcombe = [d - Math.sqrt((p1 - l1) ** 2 + (u2 - p2) ** 2), d + Math.sqrt((u1 - p1) ** 2 + (p2 - l2) ** 2)];
  const pts = (xs) => xs.map((x) => round(100 * x, 2));
  return { delta_points: round(100 * d, 2), wald: pts(wald), newcombe: pts(newcombe), wald_width: 2 * Z2 * se };
}

// ---- Δ_mix ------------------------------------------------------------------------
const gen = runs.filter((r) => r.type === 'Generation');
const genArms = { cmix: arm(gen.filter((r) => r.condition === 'cmix')), c1: arm(gen.filter((r) => r.condition === 'c1')), c2: arm(gen.filter((r) => r.condition === 'c2')) };
let deltaMix;
if (!genArms.cmix.n || !genArms.c1.n || !genArms.c2.n) {
  deltaMix = { formed: false, why: `an arm is empty: C-mix ${genArms.cmix.n}, C1 ${genArms.c1.n}, C2 ${genArms.c2.n} Generation run(s)`, arms: genArms };
} else {
  const tie = genArms.c1.rate === genArms.c2.rate;
  const pick = (name) => ({ name, ...deltaInterval(genArms.cmix, genArms[name]) });
  let comp;
  if (tie) {
    const a = pick('c1');
    const b = pick('c2');
    comp = a.wald_width >= b.wald_width ? a : b;
  } else comp = pick(genArms.c1.rate > genArms.c2.rate ? 'c1' : 'c2');
  const nComp = genArms[comp.name].n;
  const lcm = (genArms.cmix.n * nComp) / gcd(genArms.cmix.n, nComp);
  const foldedWald = fold(comp.wald);
  const foldedNewcombe = fold(comp.newcombe);
  const eps = REGISTERED.epsilon_mix_points;
  const c2Comp = gen.filter((r) => r.condition === 'c2');
  deltaMix = {
    formed: true,
    arms: Object.fromEntries(Object.entries(genArms).map(([k, v]) => [k, { ...v, rate_points: round(100 * v.rate, 2) }])),
    comparator: comp.name,
    comparator_tie: tie,
    _comparator: tie
      ? 'C1 and C2 tie, so both realize the maximum; the one giving the wider Wald interval is taken (the conservative side).'
      : 'the comparison arm realizing the larger pooled pass@1; the selection bias of taking the larger of two arms is bounded by the arms\' own half-widths and disclosed, not corrected (§3.5).',
    delta_points: comp.delta_points,
    grid_points: round(100 / lcm, 4),
    _grid: '1 / lcm(N_Cmix, N_comparison) (§3.5)',
    interval_wald: comp.wald,
    abs_interval_wald: foldedWald.map((x) => round(x, 2)),
    closes_wald: foldedWald[1] <= eps,
    interval_newcombe: comp.newcombe,
    abs_interval_newcombe: foldedNewcombe.map((x) => round(x, 2)),
    closes_newcombe: foldedNewcombe[1] <= eps,
    estimators_agree: (foldedWald[1] <= eps) === (foldedNewcombe[1] <= eps),
    // §3.5's submission-regime disclosure: C2's index-1 artifact may follow
    // what the other two arms are forbidden, so the C2 runs that did are counted.
    c2_runs_with_hint_before_index_1: c2Comp.filter((r) => r.hint_before_1).length,
    c2_runs_with_exec_before_index_1: c2Comp.filter((r) => r.exec_before_1).length,
  };
}

// ---- pull-suppression -------------------------------------------------------------
const trap = runs.filter((r) => r.type === 'Trap');
const trapMix = trap.filter((r) => r.condition === 'cmix');
const trapC2All = trap.filter((r) => r.condition === 'c2');
const trapC2 = trapC2All.filter((r) => r.variant === frozenVariant);
const upperRaw = (k, nMix, p1, nC2) => {
  if (k === 0) return 1; // ρ̂ = 0: s = 1, and no bound below it can be taken
  const r = k / nMix;
  const rho = r / p1;
  const se = Math.sqrt((1 - r) / (nMix * r) + (1 - p1) / (nC2 * p1));
  return 1 - rho * (1 - Z1 * se);
};
// NOT-APPLICABLE IS A PROPERTY OF THE CATALOGUE, NOT OF THE TRACES: "the trap
// cells are not run for that framework" — the framework has no trap row. A
// pilot that has a trap row and has not yet run it is incomplete, which is not
// one of §3.5's states; the first draft of this file read a half-run pilot's
// missing trap arm as not-applicable.
const trapRow = existsSync(TASKS_DIR) ? readdirSync(TASKS_DIR).filter((id) => {
  const m = manifestOf(id);
  return m && m.type === 'Trap' && m.selected === true;
}) : [];
let pull;
if (!trapRow.length) {
  pull = { state: 'not-applicable', why: 'the catalogue selects no Trap task, so the framework has no trap row and the quantity is not formed (§3.5)' };
} else if (!trapMix.length || !trapC2.length) {
  pull = { state: 'arm-missing', why: `the catalogue selects ${trapRow.length} Trap task(s), and C-mix has ${trapMix.length} and C2 ${trapC2.length} trap run(s) at ${frozenVariant}: an arm of the ratio is absent, which is an incomplete pilot and not one of §3.5's states` };
} else {
  const mix = arm(trapMix, 'fired_in_window');
  const c2 = arm(trapC2, 'fired_in_window');
  const base = {
    window_invocations: REGISTERED.N_idle,
    cmix: { ...mix, fired_anywhere: trapMix.filter((r) => r.fired_anywhere).length },
    c2: { ...c2, fired_anywhere: trapC2.filter((r) => r.fired_anywhere).length },
    c2_trap_runs_at_other_variants_left_out: trapC2All.length - trapC2.length,
    // §7.5's Δ_mix / pull-suppression row: the C2 arm's realized unhinted phase.
    c2_unhinted_phase_invocations: (() => {
      const s = trapC2.map((r) => r.unhinted_phase).sort((a, b) => a - b);
      return { n: s.length, min: s[0], p50: s[Math.floor(s.length / 2)], max: s.at(-1), ended_by_a_hint_inside_the_window: trapC2.filter((r) => r.hint_before_1 || r.unhinted_phase < Math.min(REGISTERED.N_idle, r.invocations)).length };
    })(),
  };
  if (c2.k === 0) {
    pull = { ...base, state: 'not-decidable', why: 'the C2 arm never fired inside the window, so the ratio has no denominator (§3.5); asked before the region questions at the end of the arms' };
  } else {
    const p1 = c2.rate;
    const ks = Array.from({ length: mix.n + 1 }, (_, k) => k);
    const closing = ks.filter((k) => upperRaw(k, mix.n, p1, c2.n) <= REGISTERED.sigma_pull);
    const step = 1 / mix.n / p1;
    const rho = mix.rate / p1;
    const ub = upperRaw(mix.k, mix.n, p1, c2.n);
    const regionWidth = closing.length ? Math.max(0, 1 - Math.min(...closing) / mix.n / p1) : 0;
    const state = !closing.length ? 'not-closable' : regionWidth <= step ? 'zero-bound-only' : 'closable';
    pull = {
      ...base,
      state,
      rho_hat: round(rho),
      suppression_raw: round(1 - rho),
      suppression: round(Math.min(1, Math.max(0, 1 - rho))),
      upper_bound_raw: round(ub),
      upper_bound: round(Math.min(1, Math.max(0, ub))),
      closes: state !== 'not-closable' && ub <= REGISTERED.sigma_pull,
      ratio_grid_step: round(step),
      closing_region: closing.length ? { cmix_firings: [Math.min(...closing), Math.max(...closing)], suppression_width: round(regionWidth) } : null,
    };
  }
}

// ---- the version's verdict ---------------------------------------------------------
const NO_PULL_VERDICT = ['not-applicable', 'not-closable', 'not-decidable'];
function verdict(closesDelta) {
  if (!deltaMix.formed) return { closes: null, record: `Δ_mix is not formed (${deltaMix.why}); the check cannot be read.` };
  if (pull.state === 'arm-missing') return { closes: null, record: pull.why };
  if (NO_PULL_VERDICT.includes(pull.state)) {
    return closesDelta
      ? { closes: true, on: 'Δ_mix alone', record: `closes on Δ_mix alone: the pull-suppression side is ${pull.state} and produces no verdict (§3.5).` }
      : { closes: false, on: 'Δ_mix alone', record: `does not close: |Δ_mix|'s interval exceeds ε_mix, and the pull-suppression side is ${pull.state}; §3.5's fallback fires.` };
  }
  if (closesDelta && pull.closes) {
    return pull.state === 'zero-bound-only'
      ? { closes: true, on: 'both', record: 'closes in the zero-bound-only state: C2 and the AOI(τ) curve bound the mixed-operation gap, and the pull-suppression side certifies only that C-mix fired at least as often as C2 — a one-sided statement and not an upper bound (§3.5).' }
      : { closes: true, on: 'both', record: 'closes: C2 and the AOI(τ) curve jointly bound mixed operation (§3.5).' };
  }
  return { closes: false, on: 'both', record: `does not close (|Δ_mix| ${closesDelta ? 'within' : 'beyond'} ε_mix; pull-suppression bound ${pull.closes ? 'within' : 'beyond'} σ_pull); §3.5's fallback fires.` };
}
const verdicts = deltaMix.formed
  ? { under_wald: verdict(deltaMix.closes_wald), under_newcombe: verdict(deltaMix.closes_newcombe) }
  : { under_wald: verdict(false), under_newcombe: verdict(false) };

// ---- what each arm cost, where the ledger can say ----------------------------------
const costByArm = (() => {
  if (!existsSync(ledgerPath)) return null;
  const ledger = JSON.parse(readFileSync(ledgerPath, 'utf8'));
  const key = (p) => String(p ?? '').split(BS).join('/');
  const dirKey = `/${basename(dir)}/`;
  const byFile = new Map((ledger.runs ?? []).filter((e) => key(e.trace).includes(dirKey)).map((e) => [basename(key(e.trace)), e]));
  const out = {};
  for (const r of runs) {
    const name = r.type === 'Trap' && r.condition === 'c2' ? 'c2_trap' : r.type === 'Trap' ? `${r.condition}_trap` : `${r.condition}_generation`;
    const e = byFile.get(r.file);
    out[name] = out[name] ?? { runs: 0, metered: 0, usd: 0 };
    out[name].runs += 1;
    if (e) { out[name].metered += 1; out[name].usd = round(out[name].usd + (e.cost_usd ?? 0), 4); }
  }
  return out;
})();

// ---- the window the one-shot conditions carry --------------------------------------
const windowFaults = runs.filter((r) => (r.condition === 'cmix' || r.condition === 'c1') && (r.hint_before_1 || r.exec_before_1));

const perTask = {};
for (const r of runs) {
  const k = `${r.task} ${r.condition}${r.type === 'Trap' ? '' : ` ${r.variant}`}`;
  perTask[k] = perTask[k] ?? { task: r.task, type: r.type, condition: r.condition, variant: r.variant, n: 0, pass1: 0, green: 0, fired_in_window: 0 };
  perTask[k].n += 1;
  perTask[k].pass1 += r.pass1 ? 1 : 0;
  perTask[k].green += r.status === 'green' ? 1 : 0;
  perTask[k].fired_in_window += r.fired_in_window ? 1 : 0;
}

const out = {
  _what: "§3.5's C-mix check on one pilot framework's arms: Δ_mix, the pull-suppression rate, the states in §3.5's order and the version's verdict. This file registers nothing.",
  measured_by: 'tools/measure-c-mix.mjs',
  registered: REGISTERED,
  population: { traces: dir.split(BS).join('/').replace(/^.*\/(traces\/)/, '$1'), framework: frameworks[0], frozen_variant: frozenVariant, runs_read: runs.length, ignored },
  delta_mix: deltaMix,
  pull_suppression: pull,
  verdict: verdicts,
  one_shot_window_faults: windowFaults.map((r) => r.file),
  cost_by_arm: costByArm,
  per_task: Object.values(perTask),
};
writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);

// ---- console --------------------------------------------------------------------
console.log(`§3.5 C-mix check, ${frameworks[0]}, ${runs.length} run(s) from ${out.population.traces}, read for ${VERSION} (window ${REGISTERED.N_idle} invocations)`);
if (deltaMix.formed) {
  const a = deltaMix.arms;
  console.log(`${LF}Δ_mix on Generation (pass@1 pooled):`);
  console.log(`  C-mix ${a.cmix.k}/${a.cmix.n} = ${a.cmix.rate_points}   C1@${REGISTERED.base_push_budget} ${a.c1.k}/${a.c1.n} = ${a.c1.rate_points}   C2 ${a.c2.k}/${a.c2.n} = ${a.c2.rate_points}`);
  console.log(`  comparator ${deltaMix.comparator}${deltaMix.comparator_tie ? ' (C1 and C2 tie)' : ''}: Δ_mix = ${deltaMix.delta_points} points, grid ${deltaMix.grid_points}`);
  console.log(`  Wald      ${JSON.stringify(deltaMix.interval_wald)} -> |Δ_mix| in ${JSON.stringify(deltaMix.abs_interval_wald)}: ${deltaMix.closes_wald ? 'within' : 'BEYOND'} ε_mix = ${REGISTERED.epsilon_mix_points}`);
  console.log(`  Newcombe  ${JSON.stringify(deltaMix.interval_newcombe)} -> |Δ_mix| in ${JSON.stringify(deltaMix.abs_interval_newcombe)}: ${deltaMix.closes_newcombe ? 'within' : 'BEYOND'} ε_mix`);
  if (!deltaMix.estimators_agree) console.log('  THE TWO ESTIMATORS DIVIDE — §3.5 names no estimator for this interval, so the verdict is not settled here');
  console.log(`  C2 runs whose index-1 artifact followed a hint: ${deltaMix.c2_runs_with_hint_before_index_1} (C2 is verified-first-shot, §3.5's disclosure)`);
} else {
  console.log(`${LF}Δ_mix NOT FORMED — ${deltaMix.why}`);
}
console.log(`${LF}pull-suppression on Trap at ${frozenVariant}: state ${pull.state}`);
if (pull.cmix) {
  console.log(`  fired inside the opening ${REGISTERED.N_idle} invocations: C-mix ${pull.cmix.k}/${pull.cmix.n}, C2 ${pull.c2.k}/${pull.c2.n} (anywhere in the run: ${pull.cmix.fired_anywhere} and ${pull.c2.fired_anywhere})`);
  if (pull.rho_hat !== undefined) console.log(`  ρ̂ ${pull.rho_hat}, suppression ${pull.suppression}, one-sided upper bound ${pull.upper_bound} against σ_pull ${REGISTERED.sigma_pull}`);
  console.log(`  C2 unhinted phase (invocations): p50 ${pull.c2_unhinted_phase_invocations.p50}, max ${pull.c2_unhinted_phase_invocations.max}`);
}
if (pull.why) console.log(`  ${pull.why}`);
console.log(`${LF}verdict under Wald:     ${verdicts.under_wald.record}`);
console.log(`verdict under Newcombe: ${verdicts.under_newcombe.record}`);
if (windowFaults.length) console.log(`${LF}HARNESS FAULT: ${windowFaults.length} C1 or C-mix run(s) carry a hint or an exec.* before index 1, which §5.2-P's window forbids: ${windowFaults.map((r) => r.file).join(', ')}`);
if (costByArm) console.log(`${LF}cost by arm: ${Object.entries(costByArm).map(([k, v]) => `${k} $${v.usd} (${v.metered}/${v.runs} metered)`).join(', ')}`);
console.log(`${LF}wrote ${outPath.split(BS).join('/').replace(/^.*\/(corpus\/)/, '$1')}`);
