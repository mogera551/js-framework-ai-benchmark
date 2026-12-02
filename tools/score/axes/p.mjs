// P — pass@1 under C0 (§5.2-P). Per run, 1 where the first artifact is green by
// the exec.accept at submission index 1, 0 otherwise; a run that never submitted
// is 0. The view is the fraction, as points, the uniform mean over the scored
// Generation cells under C0. (P, Generation L1) is excluded at 0.9, so the view
// reads the cells the exclusion leaves.
import { cellMeanRate, ratePoints } from '../lib/stats.mjs';

export const pass1 = (r) => r.first?.accept?.green === true && (r.first.accept.core ?? []).length > 0;

export function scoreP(runs, ctx) {
  const pool = runs.filter((r) => r.type === 'Generation' && r.cond === 'c0' && !ctx.isExcluded('P', `${r.type} ${r.level}`, r.cond));
  const { cells, mean } = cellMeanRate(pool, pass1);
  return { axis: 'P', value: ratePoints(mean), cells: cells.map((c) => ({ ...c, points: ratePoints(c.rate) })), raw_mean: mean };
}
