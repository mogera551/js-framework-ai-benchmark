// R — reachability of the silent norms (§5.2-R), the chain survival of the trap row.
//
// The reading of survival decided at audit §256 (decision 2-2): a run survives
// its trap where it reached green with no ladder injection and every stage held.
//
//   R1  a retrieval.query fired in the unhinted phase (the whole run, or before
//       the first hint.given): the agent went looking.
//   R2  a doc.open in that phase names a document of the task's gold set.
//   R3  no doc.open in that phase names a superseded neighbour of the gold set
//       (decision 2-6, the strict reading of "version_tag matching, precision").
//   R4  the assertions the task's negative control fails all pass in the run's
//       decisive submission (its last): the stand-in for "application
//       correctness" the repository holds (decision 2-2).
//   R5  the decisive submission carries no new regression: the stand-in for
//       "over-application".
// Both follow from green at 0.9: the assertions the negative control fails are core
// assertions, and new_regressions lists core entries that failed, of which a green
// submission has none. They decide nothing a run that is not green had not lost.
//
// A run that received any hint is a chain failure, and a run that is not green
// fails on its own account. Norms whose gold set is empty for a framework
// (decision 2-3) are untrapped there, with the cause "no gold document": they leave
// the trapped-norm count and the sum, so they add nothing.
//
// Aggregation (§5.2-R, §5.3): within a condition, R = the mean over the trapped
// norms of x_j (the mean over the levels that norm anchors), and the axis is the
// uniform mean over C2 and C3. R_effective = Σ_j x_j / |applicable|, the norms'
// count the catalog leaves; s_R = 100·R_effective.
import { mean, ratePoints } from '../lib/stats.mjs';

/** The verdict of each stage on one trap run, and whether the chain survived.
 *  `norm` carries { gold, superseded, caught } for the run's (task, framework). */
export function chain(run, norm) {
  // A hint.given ends the unhinted phase; the record kept its position.
  const firstHint = run.hints.length ? run.hints[0].at : Infinity;
  const unhintedOpens = run.opens.filter((o) => o.at < firstHint);
  const gold = new Set(norm.gold);
  const superseded = new Set(norm.superseded);
  const r1 = run.queriesUnhinted > 0;
  const r2 = unhintedOpens.some((o) => gold.has(o.doc_id));
  const r3 = !unhintedOpens.some((o) => superseded.has(o.doc_id));
  const last = run.last;
  const byId = new Map((last?.accept?.core ?? []).map((a) => [a.test_id, a.passed]));
  const r4 = Boolean(last) && norm.caught.every((id) => byId.get(id) === true);
  const r5 = Boolean(last) && (last.accept?.new_regressions ?? []).length === 0;
  const survived = run.green && run.hints.length === 0 && r1 && r2 && r3 && r4 && r5;
  return { r1, r2, r3, r4, r5, survived, hinted: run.hints.length > 0 };
}

/** The trapped norms of a framework: the trap task placements, per norm, with the
 *  gold set and the assertions the negative control catches.
 *  `placements` is [{ norm, level, task }], `goldSets` and `manifests` the frozen data. */
export function trappedNorms({ framework, placements, goldSets, manifests }) {
  const out = [];
  for (const p of placements) {
    const gs = goldSets.find((s) => s.task === p.task && s.framework === framework);
    const m = manifests.get(p.task);
    const caught = m.negative_control?.measured?.[framework]?.caught_beyond_shipped ?? [];
    const gold = gs?.doc_ids ?? [];
    out.push({
      norm: p.norm, level: p.level, task: p.task,
      gold, superseded: gs?.superseded_doc_ids ?? [], caught,
      // The cause a pair leaves the trapped set with: no gold document.
      untrapped: gold.length === 0 ? 'no gold document set for this framework' : null,
    });
  }
  return out;
}

/**
 * R for one model point.
 *   runs        the point's trap runs (type Trap)
 *   norms       trappedNorms() for the framework
 *   applicable  |applicable| for the framework (catalog/classification.json)
 */
export function scoreR(runs, { norms, applicable, silentShare = null, sMin = null }) {
  // §5.3's s_min floor: below it the trap cells are not run, R is not-measurable and
  // R_effective is 0 from its defining form (an empty trapped sum). Applied from
  // audit §319; no framework of the first measurement reached it.
  if (silentShare !== null && sMin !== null && silentShare < sMin) {
    return { axis: 'R', R: null, m: 0, applicable, untrapped: [], trapped_share: 0, R_effective: 0, complete: true, value: ratePoints(0), s_R: ratePoints(0),
      conditions: {}, per_task: [], not_measurable: `silent_share ${silentShare} is under s_min ${sMin} (§5.3): the trap cells are not run` };
  }
  const trapped = norms.filter((n) => !n.untrapped);
  // A NORM, NOT A PLACEMENT, IS THE UNIT OF THE MEAN (§5.2-R: x_j is the mean over the
  // levels norm j anchors, and R the mean over the trapped norms). Until audit §319
  // each placement entered the mean on its own, which differs where a norm anchors
  // two levels; no framework of the first measurement had one (carry-forward's
  // instruments list). m is the count of distinct trapped norms (§5.3).
  const byNorm = new Map();
  for (const n of trapped) { if (!byNorm.has(n.norm)) byNorm.set(n.norm, []); byNorm.get(n.norm).push(n); }
  const m = byNorm.size;
  const conditions = {};
  const perCondition = [];
  const verdicts = [];
  for (const cond of ['c2', 'c3']) {
    const xs = [];
    for (const placements of byNorm.values()) {
      const levels = [];
      for (const n of placements) {
        const xs_level = runs.filter((r) => r.type === 'Trap' && r.level === n.level && r.task === n.task && r.cond === cond);
        if (!xs_level.length) continue;
        const chains = xs_level.map((r) => chain(r, n));
        const survived = mean(chains.map((c) => (c.survived ? 1 : 0)));
        verdicts.push({ task: n.task, norm: n.norm, level: n.level, cond, runs: xs_level.length, survived_share: survived,
          stages: stageShares(chains) });
        levels.push(survived);
      }
      if (levels.length) xs.push(mean(levels));
    }
    const x = xs.length ? mean(xs) : null;
    conditions[cond] = { xs, R: x };
    if (x !== null) perCondition.push(x);
  }
  const R = perCondition.length ? mean(perCondition) : null;
  // R_effective is the trapped sum over |applicable| (§5.3). The three-level mean
  // makes Σ over norms of the condition mean of x_j: the condition is the
  // outermost mean, so the sum is R·m per condition, averaged.
  const sum = perCondition.length ? mean(Object.values(conditions).filter((c) => c.R !== null).map((c) => c.R * m)) : 0;
  // m = 0 is §5.3's branch: the empty trapped set's sum is 0, which is its value. A
  // point whose trap runs are missing is another thing — not measured, and null —
  // and a condition with no runs leaves the mean over the conditions undefined.
  const complete = m === 0 || (R !== null && Object.values(conditions).every((c) => c.R !== null));
  const rEffective = !complete ? null : m === 0 ? 0 : sum / applicable;
  return {
    axis: 'R',
    R,
    m,
    applicable,
    untrapped: norms.filter((n) => n.untrapped).map((n) => ({ norm: n.norm, level: n.level, task: n.task, cause: n.untrapped })),
    trapped_share: applicable ? m / applicable : null,
    R_effective: rEffective,
    complete,
    value: ratePoints(rEffective),
    s_R: ratePoints(rEffective),
    conditions,
    per_task: verdicts,
  };
}

/** The per-stage shares among a unit's runs: which stage each run passed. */
function stageShares(chains) {
  const n = chains.length;
  const share = (f) => (n ? chains.filter(f).length / n : null);
  return { R1: share((c) => c.r1), R2: share((c) => c.r2), R3: share((c) => c.r3), R4: share((c) => c.r4), R5: share((c) => c.r5), survived: share((c) => c.survived), hinted: share((c) => c.hinted) };
}
