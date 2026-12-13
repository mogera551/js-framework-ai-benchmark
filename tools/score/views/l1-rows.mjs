// §7.3's L1 saturation and the C1 push bundle's gold coverage (§7.5, L836 and
// L841): the two rows §7.3's ordered branches read, and the P residual row's
// branch reads the outcome of them.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { state, isState, FRAMEWORKS, mean, sampleSd, round, pointsByFramework, share } from './common.mjs';
import { load, rank } from '../../retrieve.mjs';
import { take, promptFor } from '../../push-bundle.mjs';
import { countTokens } from '../../tokenizer.mjs';
import { lowerLimitExact } from '../../clopper-pearson.mjs';

const pass1 = (r) => r.first?.accept?.green === true && (r.first.accept.core ?? []).length > 0;

/**
 * The C1 bundle the harness assembled for (task, framework, variant) at τ: the
 * fixed retriever over the whole sealed corpus under the run's own prompt, the
 * top documents taken whole up to τ tokens (tools/harness.mjs, the same calls).
 */
export function bundleIds(corpus, task, framework, variant, tau, ranked = null) {
  const order = ranked ?? rank(promptFor(task, framework, variant), corpus);
  return take(order, corpus, tau, (d) => countTokens(d._text ?? '')).taken.map((t) => t.doc_id);
}

export function pushCoverage(runs, { root }) {
  const gold = JSON.parse(readFileSync(join(root, 'corpus', 'gold-sets.json'), 'utf8')).sets;
  const corpus = load();
  // The tasks C1 runs at Stage 5, with the push points and variants they ran at.
  const c1 = runs.filter((r) => r.cond.startsWith('c1-'));
  const tasks = [...new Set(c1.map((r) => r.task))].sort();
  const taus = [...new Set(c1.map((r) => r.tau))].sort((a, b) => a - b);
  const variants = [...new Set(c1.map((r) => r.variant))].sort();
  const out = {};
  for (const task of tasks) {
    out[task] = {};
    for (const fw of FRAMEWORKS) {
      const set = gold.find((s) => s.task === task && s.framework === fw);
      if (!set || !set.doc_ids?.length) {
        out[task][fw] = state('notDefined', 'the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover');
        continue;
      }
      const cov = {};
      // The ranking is a function of the prompt alone; τ only truncates it.
      const ranked = Object.fromEntries(variants.map((v) => [v, rank(promptFor(task, fw, v), corpus)]));
      for (const tau of taus) for (const v of variants) {
        const ids = new Set(bundleIds(corpus, task, fw, v, tau, ranked[v]));
        const hit = set.doc_ids.filter((d) => ids.has(d)).length;
        cov[`${tau}|${v}`] = { share: hit / set.doc_ids.length, present: hit, gold: set.doc_ids.length };
      }
      const tMax = taus.at(-1);
      out[task][fw] = { coverage: cov, complete_at_tau_max: variants.every((v) => cov[`${tMax}|${v}`].share === 1) };
    }
  }
  return {
    row: 'Push bundle gold coverage', line: 841,
    grain: 'per task and framework: the share of the task\'s gold document set present in the C1 bundle, at each push point and paraphrase variant Stage 5 ran',
    readings: [
      'the bundle is re-assembled with the harness\'s own calls (retrieve.mjs rank over the sealed corpus, push-bundle.mjs take at τ tokens under the run\'s prompt), the bundle being a function of (task, framework, variant, τ) and emitting no event (§3.1)',
      'coverage is complete for a (task, framework) where every gold document is in the bundle at τ_max in both variants, the two variants being what S_C1 is taken over',
      'a task with no gold document set has no coverage figure; it is never coverage-complete',
    ],
    note: 'the coverage is low by construction and not by failure (§7.5, L841): the bundle ranks over every framework\'s documentation',
    tasks: out,
  };
}

export function l1Saturation(runs, coverageRow, ctx) {
  const thetaSat = ctx.settled?.theta_sat?.value;
  if (typeof thetaSat !== 'number') throw new Error('registry@ settles no θ_sat');
  const byFw = pointsByFramework(runs);
  const l1Tasks = [...new Set(runs.filter((r) => r.type === 'Generation' && r.level === 'L1').map((r) => r.task))].sort();
  const tauMax = Math.max(...runs.filter((r) => r.cond.startsWith('c1-')).map((r) => r.tau));
  const tasks = {};
  const failing = new Map();
  for (const task of l1Tasks) {
    tasks[task] = {};
    for (const fw of FRAMEWORKS) {
      const pts = byFw.get(fw);
      if (!pts) continue;
      const perPoint = [...pts.values()].map((rs) => {
        const c1 = rs.filter((r) => r.task === task && r.cond === `c1-${tauMax}`);
        const c0 = rs.filter((r) => r.task === task && r.cond === 'c0');
        const byV = Object.fromEntries(['v1', 'v2'].map((v) => { const xs = c1.filter((r) => r.variant === v); return [v, { k: xs.filter(pass1).length, n: xs.length }]; }));
        const worse = ['v1', 'v2'].map((v) => byV[v]).sort((a, b) => share(a.k, a.n) - share(b.k, b.n))[0];
        const lb = lowerLimitExact(worse.k, worse.n) * 100;
        return { S: share(c1.filter(pass1).length, c1.length), v1: share(byV.v1.k, byV.v1.n), v2: share(byV.v2.k, byV.v2.n), worse: share(worse.k, worse.n), lb, S0: share(c0.filter(pass1).length, c0.length), n: worse.n };
      });
      const mOf = (f) => ({ value: round(mean(perPoint.map(f)) * 100, 2), between_model_sd: round(sampleSd(perPoint.map(f)) * 100, 2) });
      const passes = perPoint.every((p) => p.lb >= thetaSat);
      if (!passes) failing.set(`${task}|${fw}`, true);
      const cov = coverageRow.tasks[task]?.[fw];
      tasks[task][fw] = {
        S_C1: mOf((p) => p.S), S_C1_v1: mOf((p) => p.v1), S_C1_v2: mOf((p) => p.v2), S_C1_minus: mOf((p) => p.worse), S_C0: mOf((p) => p.S0),
        lower_bound_95_one_sided: { lowest_over_points: round(Math.min(...perPoint.map((p) => p.lb)), 2), runs_per_variant_per_point: perPoint[0].n },
        verdict: passes ? `clears θ_sat = ${thetaSat} at every point` : `below θ_sat = ${thetaSat} at a point`,
        retrievability_limited: isState(cov) ? state('notDefined', cov.reason) : !cov.complete_at_tau_max,
      };
    }
  }
  // §7.3's exclusion: a cross-FW majority of the coverage-complete frameworks.
  const excluded = [];
  const decidedOnNoEvidence = [];
  const completeSets = {};
  for (const task of l1Tasks) {
    const complete = FRAMEWORKS.filter((fw) => { const c = coverageRow.tasks[task]?.[fw]; return c && !isState(c) && c.complete_at_tau_max; });
    completeSets[task] = complete;
    if (!complete.length) { decidedOnNoEvidence.push(task); continue; }
    const fail = complete.filter((fw) => failing.has(`${task}|${fw}`)).length;
    if (fail * 2 > complete.length) excluded.push(task);
  }
  const kept = l1Tasks.filter((t) => !excluded.includes(t));
  const unidentifiable = FRAMEWORKS.filter((fw) => kept.length && kept.every((t) => failing.has(`${t}|${fw}`)));
  return {
    row: 'L1 saturation rate', line: 836,
    grain: 'per L1 generation task and framework: S_C1 at τ_max with both variants\' rates, S_C1⁻ and S_C0 (means over the framework\'s points), the one-sided 95% Clopper-Pearson bound on S_C1⁻ taken per point; the version-level items marked as such',
    readings: [
      'the verdict is taken per point (each point holds 20 runs per variant at τ_max, the count §7.3 states the bound at), and a (task, framework) clears where every one of its points clears; the lowest of the points\' bounds is published',
      'the majority is taken over the frameworks whose coverage is complete; with all ten points clearing on both tasks, no grain of the majority could exclude a task',
    ],
    tasks,
    version_level: {
      coverage_complete_frameworks: completeSets,
      tasks_with_an_empty_coverage_complete_set: decidedOnNoEvidence,
      excluded_from_the_pool: excluded,
      selected: kept.length >= 2 ? 'P_L1' : state('notMeasured', 'fewer than two tasks remain, so §7.3\'s second branch (P_L1*) applies; it is not built here'),
      p_l1_unidentifiable: unidentifiable,
      note: 'a task whose coverage-complete set is empty stays in the P_L1 pool and is annotated as decided on no evidence (§7.3)',
    },
    ctx_rows: { theta_sat: thetaSat, tau_max: tauMax, s50: ctx.rows.S50 },
  };
}
