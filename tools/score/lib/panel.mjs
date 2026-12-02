// The panel's step: B's deduction knots are taken over the panel at Stage 5 (§6.3,
// §6.4), one count per framework — the mean of its model points' counts (audit
// §256, decision 2-1 and 2-4) — as the ⌈n/2⌉-th order statistic for the lower knot
// and twice that for the upper (the two order statistics of §6.4's B transfer row).
// A zero-median panel or an artifact-free one has no knots, and B is not measurable
// at the version (the deduction contributes no term).
import { mean } from './stats.mjs';
import { ROWS } from './constants.mjs';

/** The B knots over the per-framework counts ([{ framework, count }]). */
export function bKnots(counts) {
  const vals = counts.map((c) => c.count).filter((x) => x !== null && x !== undefined).sort((a, b) => a - b);
  if (!vals.length) return { lower: null, upper: null, reason: 'artifact-free panel' };
  const lower = vals[Math.ceil(vals.length / 2) - 1];
  if (!(lower > 0)) return { lower, upper: 2 * lower, reason: 'zero-median panel' };
  return { lower, upper: 2 * lower, reason: null, counts: vals };
}

/** B's deduction for a count, in points: 0 at or under the lower knot, B_max at or
 *  above the upper, linear between; null where the panel has no knots. */
export function bDeduction(count, knots, bMax = ROWS.B_max) {
  if (knots.reason) return null;
  if (count === null || count === undefined) return null;
  if (count <= knots.lower) return 0;
  if (count >= knots.upper) return bMax;
  return (bMax * (count - knots.lower)) / (knots.upper - knots.lower);
}

/** Per framework: the mean of its points' counts (null where none has one). */
export function frameworkCounts(points) {
  const by = new Map();
  for (const p of points) {
    if (!by.has(p.framework)) by.set(p.framework, []);
    by.get(p.framework).push(p.bCount);
  }
  return [...by.entries()].map(([framework, xs]) => {
    const v = xs.filter((x) => x !== null);
    return { framework, count: v.length ? mean(v) : null };
  });
}
