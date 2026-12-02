// Statistics the scored views share (§7.1). Pure functions, no I/O.

/** The median; an even count takes the mean of the two central values (the
 *  convention measure-slice publishes; ties in a single value are that value). */
export function median(xs) {
  if (!xs.length) return null;
  const a = [...xs].sort((p, q) => p - q);
  const n = a.length;
  return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2;
}

export const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);

/** The sample standard deviation, n − 1 in the denominator; null under two values. */
export function sampleSd(xs) {
  if (xs.length < 2) return null;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
}

export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

/** The rate map: a proportion in [0, 1] becomes points 0–100, clamped (§7.1). */
export const ratePoints = (p) => (p === null ? null : clamp(100 * p, 0, 100));

/** Bounded-linear inversion (§7.1): 100 at or under x_floor, 0 at or above
 *  x_cap, linear between. "Less is better" — a larger x is fewer points. */
export function boundedLinearInverse(x, xFloor, xCap) {
  if (x === null || x === undefined) return null;
  const t = clamp(x, xFloor, xCap);
  return (100 * (xCap - t)) / (xCap - xFloor);
}

/** The uniform mean over cells, each cell the pooled rate over its runs. */
export function cellMeanRate(runs, hit) {
  const cells = new Map();
  for (const r of runs) {
    const k = `${r.type} ${r.level}|${r.cond}`;
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(hit(r) ? 1 : 0);
  }
  const rates = [...cells.entries()].map(([unit, xs]) => ({ unit, n: xs.length, rate: mean(xs) })).sort((a, b) => a.unit.localeCompare(b.unit));
  return { cells: rates, mean: mean(rates.map((c) => c.rate)) };
}

/** The mean over cells of a per-cell statistic the caller supplies (a median,
 *  a rate). A cell with no value takes `missing` (the axis says what a floor
 *  does; by default the cell is left out and the count says so). */
export function cellMean(values) {
  const present = values.filter((v) => v.value !== null && v.value !== undefined);
  return { mean: mean(present.map((v) => v.value)), cells: values };
}
