// A — automation aptitude (§5.2-A): the rate of reaching green with zero
// interventions, over every scored run of the population, including the runs that
// received a ladder injection (those count as non-completions). The population is
// C2 and C3 only, and the Comprehension cells are out of it by construction; at
// 0.9 the (A, Modification L3 / L4) pairs are excluded (the non-degeneracy
// exclusion set), which leaves eleven cells. Each cell is the mean over the
// conditions A reads that the cell runs — Migration and Trap run C2 and C3, the
// others C2 alone — and the cells are uniform.
import { cellMeanOverConditions } from '../lib/cells.mjs';
import { mean, ratePoints } from '../lib/stats.mjs';

export const CELLS = [
  ['Generation', 'L1'], ['Generation', 'L2'], ['Generation', 'L3'],
  ['Repair', 'L2'], ['Repair', 'L3'],
  ['Migration', 'L2'], ['Migration', 'L3'],
  ['Trap', 'L1'], ['Trap', 'L2'], ['Trap', 'L3'], ['Trap', 'L4'],
];

/** Reached green with no hint.given: the zero-intervention completion (§5.2-A). */
export const unaided = (r) => r.green && r.hints.length === 0;

export function scoreA(runs, ctx) {
  const { value, cells } = cellMeanOverConditions(
    runs, CELLS.filter(([t, l]) => !ctx.isExcluded('A', `${t} ${l}`, 'c2')), ['c2', 'c3'],
    (xs) => ({ value: mean(xs.map((r) => (unaided(r) ? 1 : 0))) }),
  );
  return { axis: 'A', value: ratePoints(value), cells: cells.map((c) => ({ ...c, points: ratePoints(c.value) })) };
}
