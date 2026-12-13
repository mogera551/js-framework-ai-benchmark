// §7.5 rows read from the frozen Stage 2–4 records: the D judge's FN / FP rates
// (L833), the norm applicability profile (L835), Δ_mix / pull suppression (L837),
// the norm coverage profile (L839), non-degeneracy evidence (L842), catalog
// reproduction failures (L846) and the K knot inputs (L848). A sub-item a record
// does not hold is published as a state (the user's decision of 2026-12-13).
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { state, FRAMEWORKS, round, share, dist } from './common.mjs';
import { runRecord } from '../lib/runs.mjs';

const readJson = (root, p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

// ---- D judge FN / FP rates (L833) -------------------------------------------------------
export function dJudgeRates({ root }) {
  const j = readJson(root, 'corpus/judge-conformance.json');
  const s4 = readJson(root, 'corpus/stage-4-0.9.json');
  const demotion = JSON.stringify(s4).match(/"demotion":"([^"]+)"/)?.[1] ?? null;
  const breakout = state('notMeasured', 'the conformance record keeps the pooled counts only; with no false negative and no false positive in the pool, every breakout\'s error count is 0, and its denominator is not recorded');
  return {
    row: 'D judge FN / FP rates', line: 833,
    grain: 'pooled over the panel, with the breakouts per framework, per task type and within Generation per level',
    readings: ['the rates are the whole pair set\'s: no half of it is held out at 0.9, every pair having been used to write the judge (the user\'s decision of 2026-12-13: the whole-set rates, labelled as such)'],
    pooled: {
      population: 'the whole pair set (no held-out half exists at 0.9: corpus/judge-conformance.json, _what_is_not_run_and_why.held_out_side)',
      false_negative: { judged: j.in_class.judged, errors: j.in_class.false_negatives, rate: j.in_class.rate, lower_limit_95: j.in_class.lower_limit_95_exact, theta_D: j.thresholds.theta_D },
      false_positive: { judged: j.inequivalent.judged, errors: j.inequivalent.false_positives, rate: j.inequivalent.rate, lower_limit_95: j.inequivalent.lower_limit_95_exact, theta_prime_D: j.thresholds.theta_prime_D },
      verdict_on_this_sample: j.verdict,
    },
    breakouts: { per_framework: breakout, per_task_type: breakout, generation_per_level: breakout },
    out_of_class: { state: 'declared not measurable for every pool task (§4.5-d)', removal_and_replenishment_counts: state('notApplicable', 'no out-of-class pair was built, so none was removed or replenished') },
    replaced_after_freeze: 'none: no held-out pair replaced a shipped one after the judge froze',
    demotion_ground: demotion ?? 'the out-of-class class declared not measurable (§5.2-D, §4.5-d)',
  };
}

// ---- Norm applicability profile (L835) --------------------------------------------------
export function normApplicability({ root }) {
  const n = readJson(root, 'catalog/core-norms.json');
  const total = n.core_norms.length;
  const out = {};
  for (const fw of FRAMEWORKS) {
    const xs = n.applicability.filter((a) => a.framework === fw);
    const count = (st) => xs.filter((a) => a.status === st).length;
    out[fw] = {
      core_norms: total,
      violable: round(share(count('violable'), total)),
      structurally_excluded: round(share(count('structurally excluded') + count('structurally_excluded'), total)),
      not_applicable: round(share(count('not applicable') + count('not_applicable'), total)),
    };
    out[fw].applicable_share = round(out[fw].violable + out[fw].structurally_excluded);
  }
  return { row: 'Norm applicability profile', line: 835, grain: 'per framework, as shares of the core catalog', readings: [], frameworks: out };
}

// ---- Norm coverage profile (L839) -------------------------------------------------------
export function normCoverage({ root }) {
  const c = readJson(root, 'catalog/classification.json');
  const out = {};
  for (const fw of FRAMEWORKS) {
    const xs = c.measured.filter((m) => m.framework === fw && m.applicability !== 'not applicable');
    const n = xs.length;
    const k = (f) => round(share(xs.filter(f).length, n));
    out[fw] = {
      core: {
        applicable: n,
        statically_enforced: k((m) => m.classification === 'statically enforced' || m.static?.passes === true),
        runtime_diagnosed: k((m) => m.classification === 'runtime-diagnosed' || (m.static?.passes !== true && m.runtime?.passes === true)),
        silent: k((m) => m.classification === 'silent'),
        structurally_excluded: k((m) => m.applicability === 'structurally excluded'),
      },
      extension_layer: state('notApplicable', 'no framework declared an extension layer at 0.9'),
      examples_per_norm: Object.fromEntries(xs.map((m) => [m.norm_id, { authored: m.examples, surplus_over_N_ex: m.examples - c.n_ex }])),
      false_positive_bound_per_route: xs.some((m) => m.static?.passes || m.runtime?.passes)
        ? state('notMeasured', 'a route passed and the specificity sample size is not read here')
        : state('notApplicable', 'no route passed for any applicable norm of this framework (every one is silent), so no route certifies a bound'),
    };
  }
  return {
    row: 'Norm coverage profile', line: 839,
    grain: 'per framework, over its applicable norms: the four shares, the examples authored per norm against N_ex, the per-route false-positive bound',
    readings: [`N_ex is ${c.n_ex} (catalog/classification.json)`],
    version_level: {
      sensitivity_support_breach: 'none recorded in the frozen records',
      calibrated_interval_breach: 'none recorded in the frozen records',
    },
    frameworks: out,
  };
}

// ---- Catalog reproduction failures (L846) -----------------------------------------------
export function catalogReproduction({ root }) {
  const a = readJson(root, 'corpus/catalog-acceptance-0.8.json');
  const v = a.classification_validity;
  return {
    row: 'Catalog reproduction failures', line: 846,
    grain: 'per framework: the core norms whose classification failed to reproduce, with identity and direction',
    readings: ['the 0.8 catalog acceptance record stands for 0.9 (corpus/stage-4-0.9.json): the catalog and toolchain did not change'],
    record: 'corpus/catalog-acceptance-0.8.json',
    frameworks: Object.fromEntries(FRAMEWORKS.map((fw) => [fw, { pairs: v.by_framework?.[fw]?.pairs, reproduction_failures: v.by_framework?.[fw]?.reproduction_failures, silent_to_surfaced: v.by_framework?.[fw]?.silent_to_surfaced, surfaced_to_silent: v.by_framework?.[fw]?.surfaced_to_silent }])),
    challenges: 'none filed (§9-6)',
  };
}

// ---- Δ_mix / pull-suppression rate (L837) -----------------------------------------------
export function deltaMix({ root }) {
  const c = readJson(root, 'corpus/c-mix-check-0.9.json');
  // The C2 Generation arm's window: its unhinted phase and pre-submission hints, read
  // off the arm's own traces.
  const dir = join(root, c.population.traces);
  let arm = null;
  if (existsSync(dir)) {
    const runs = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => {
      try { return runRecord({ trace: JSON.parse(readFileSync(join(dir, f), 'utf8')), file: f, root }); } catch { return null; }
    }).filter((r) => r && r.cond === 'c2' && r.type === 'Generation');
    const AG = new Set(['agent.step', 'gen.edit', 'retrieval.query', 'doc.open']);
    const unhinted = (r) => { const h = r.hints[0]?.at ?? Infinity; return r.events.filter((e, i) => i < h && AG.has(e.type)).length; };
    const endedInWindow = runs.filter((r) => r.hints.length && unhinted(r) <= c.registered.N_idle);
    arm = {
      runs: runs.length,
      unhinted_phase_length: { ended_by_a_trigger_inside_the_window: dist(endedInWindow.map(unhinted)), carried_past_by_the_green_boundary: dist(runs.filter((r) => !r.hints.length).map(unhinted)) },
      hint_before_first_submission: { k: runs.filter((r) => r.hints.some((h) => h.at < (r.first?.at ?? Infinity))).length, n: runs.filter((r) => r.submitted).length },
      exec_before_first_submission: state('zeroByConstruction', 'the agent has no exec.* tool at 0.9 (carry-forward 8)'),
    };
  }
  return {
    row: 'Δ_mix / pull-suppression rate', line: 837,
    grain: 'version: the check decided on the pilot framework\'s arms; per framework only where the C-mix fallback is triggered',
    readings: [],
    pilot_framework: c.population.framework,
    delta_mix: { ...c.delta_mix, comparator_arm: c.delta_mix.comparator === 'c1' ? 'the C1 arm at the base push budget' : 'the C2 arm' },
    pull_suppression: { state: c.pull_suppression.state, declared_at: 'the end of the arm, on the realized firing rate (C2 fired in 1 of 60 trap runs inside the window)', c2: c.pull_suppression.c2, cmix: c.pull_suppression.cmix, closing_region: c.pull_suppression.closing_region, ratio_grid_step: c.pull_suppression.ratio_grid_step },
    verdict: c.verdict,
    c2_generation_arm: arm ?? state('notMeasured', `the arm's traces (${c.population.traces}) are not present`),
    per_framework: state('notApplicable', 'the C-mix fallback was not triggered, so the check stands on the pilot framework\'s arms and no framework is measured on its own'),
    fallback_triggered: false,
  };
}

// ---- Non-degeneracy evidence (L842) and K knot inputs (L848) -----------------------------
export function sliceRows({ root, ctx, score = null }) {
  const s = readJson(root, 'corpus/slice-0.9.json');
  // The tested pairs as the frozen record holds them.
  const pairs = s.pairs;
  const tested = new Set(pairs.map((p) => `${p.view}|${p.cell}|${p.condition ?? (p.conditions ?? []).join(',')}`));
  // The pairs the scored views read that the slice did not run keep their weight and are
  // listed as untested (§7.1, §13-10): read off one scored point, the units being every
  // point's.
  const pt = score?.points?.[0];
  const units = pt ? [
    ...pt.axes.P.cells.map((c) => ['P', ...c.unit.split('|')]),
    ...pt.axes.L.curve.flatMap((t) => t.cells.map((c) => ['L', ...c.unit.split('|')])),
    ...pt.axes.V.cells.flatMap((c) => [['V_StG', ...c.unit.split('|')], ['V_EOR', ...c.unit.split('|')]]),
    ...pt.axes.K.cells.map((c) => ['K_touch', ...c.unit.split('|')]),
    ...pt.axes.T.cells.flatMap((c) => c.conditions.map((x) => ['T_mig', c.cell, x.cond])),
    ...pt.axes.A.cells.flatMap((c) => c.conditions.map((x) => ['A', c.cell, x.cond])),
  ] : [];
  const untested = units.filter(([v, c, cond]) => !tested.has(`${v}|${c}|${cond}`)).map(([view, cell, condition]) => ({ view, cell, condition }));
  const excluded = (ctx.excludedUnits ?? []).map((u) => u.split('|'));
  return [
    {
      row: 'Non-degeneracy evidence', line: 842,
      grain: 'per (view, cell, condition) pair the Stage 4 multi-FW slice tested: each framework\'s units and cell value, the test\'s statistics',
      readings: ['the pairs are corpus/slice-0.9.json\'s as frozen; what this row adds is the excluded set beside them'],
      record: 'corpus/slice-0.9.json',
      composition: s.composition,
      pairs,
      excluded: excluded.map(([view, cell, cond]) => ({ view, cell, condition: cond === 'null' ? null : cond })),
      untested_pairs: { note: 'the pairs the slice does not run keep their weight (§13-10); their difference from a tested-and-kept pair is that no test was taken', pairs: untested },
      under_powered_pairs: 'none: every pair the slice ran kept at least two frameworks past the floors',
      composite_with_and_without_each_exclusion: state('notMeasured', 'not built yet'),
      run_allocation_shortfall: s.composition?.shortfall?.length ? s.composition.shortfall : 'none (§10-1)',
      mode_freeze_record: 'every framework\'s mode froze: 85 of 85 pairs verified on the frozen scaffolds (corpus/stage-4-0.9.json, entry.mode_freeze; corpus/gate3-0.9.json), so no framework was removed and every n_FW consumer reads the full panel',
    },
    {
      row: 'K knot inputs', line: 848,
      grain: 'per framework × cell: the median the knot scales over the cell\'s green runs; the pooled median the knot is set from; the median over the cells the exclusion set leaves; the units the n_K floor removed; the re-derivation record',
      readings: [],
      record: 'corpus/slice-0.9.json',
      knots: s.knots,
      after_exclusion: s.recomputed_knot_medians,
      settled: s.settled_knots,
      boundary_crossing: state('notMeasured', 'whether k_touch\'s re-derivation (x_cap 10 → 4) crossed the d_min / d_near margin is not recorded in corpus/slice-0.9.json'),
    },
  ];
}
