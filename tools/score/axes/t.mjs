// T — temporal stability (§5.2-T). At 0.9 the code version-mixing view is unscored
// (its classifier is below κ_R and not carried), so s_T is the migration success
// rate alone: the share of Migration runs whose run.end.status is green, over every
// run of the unit — submitted or not, aborted included — as points.
import { cellMeanOverConditions } from '../lib/cells.mjs';
import { mean, ratePoints } from '../lib/stats.mjs';

export function scoreT(runs, ctx) {
  const { value, cells } = cellMeanOverConditions(
    runs, [['Migration', 'L2'], ['Migration', 'L3']], ['c2', 'c3'],
    (xs) => ({ value: mean(xs.map((r) => (r.green ? 1 : 0))) }),
  );
  return { axis: 'T', value: ratePoints(value), cells: cells.map((c) => ({ ...c, points: ratePoints(c.value) })) };
}
