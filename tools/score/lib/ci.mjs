// The confidence intervals (decision 2-8, audit §256): percentile bootstraps over the
// runs of each unit, and a t-interval over the trapped norms for R.
//
// A point's resample draws, from each unit — (type × level, condition), variants
// pooled, which is where the between-run variance of seeds and paraphrases sits —
// as many runs as the unit holds, with replacement, and the whole point is scored
// again from the drawn runs. A framework's resample draws each of its points'
// independently and averages the composites. A value that a floor imposed as 0,
// and a demoted axis, get no interval (§7.4): noInterval names those axes and the
// caller publishes null for them.
import { mean } from './stats.mjs';

/** The registered number of resamples (decision 2-8). */
export const RESAMPLES = 2000;

/** A small seeded generator (mulberry32), so a run of the scorer is repeatable. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The runs of a unit, with their unit key. */
const unitOf = (r) => `${r.type} ${r.level}|${r.cond}`;

/** One resample of the runs: each unit's runs drawn with replacement. */
export function resample(runs, random) {
  const by = new Map();
  for (const r of runs) {
    const k = unitOf(r);
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(r);
  }
  const out = [];
  for (const [, xs] of by) for (let i = 0; i < xs.length; i += 1) out.push(xs[Math.floor(random() * xs.length)]);
  return out;
}

/** The p-th percentile of a list of numbers, linear interpolation between ranks. */
export function percentile(xs, p) {
  const a = [...xs].sort((x, y) => x - y);
  if (!a.length) return null;
  const pos = (a.length - 1) * p;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return a[lo] + (a[hi] - a[lo]) * (pos - lo);
}

/** The percentile bootstrap bounds of every scalar `score` returns. */
export function bootstrapPoint({ point, score, resamples, seed, lo = 0.025, hi = 0.975 }) {
  const random = rng(seed);
  const draws = new Map();
  for (let i = 0; i < resamples; i += 1) {
    const values = score(resample(point.runs, random));
    for (const [k, v] of Object.entries(values)) {
      if (v === null || v === undefined || Number.isNaN(v)) continue;
      if (!draws.has(k)) draws.set(k, []);
      draws.get(k).push(v);
    }
  }
  return Object.fromEntries([...draws.entries()].map(([k, xs]) => [k, {
    lo: percentile(xs, lo), hi: percentile(xs, hi), n: xs.length,
  }]));
}

/** A framework's interval: each of its points resampled and scored on its own, the
 *  scalar averaged over the points, the bounds over the resamples. */
export function bootstrapFramework({ points, score, resamples, seed, keys, lo = 0.025, hi = 0.975 }) {
  const random = rng(seed);
  const draws = Object.fromEntries(keys.map((k) => [k, []]));
  for (let i = 0; i < resamples; i += 1) {
    const values = points.map((x) => score(x, resample(x.point.runs, random)));
    for (const k of keys) {
      const xs = values.map((v) => v[k]).filter((v) => v !== null && v !== undefined);
      if (xs.length === points.length) draws[k].push(mean(xs));
    }
  }
  return Object.fromEntries(keys.map((k) => [k, draws[k].length ? { lo: percentile(draws[k], lo), hi: percentile(draws[k], hi), n: draws[k].length } : null]));
}

/**
 * The axes of a scored point whose value no interval may carry (§7.4): a demoted L,
 * and a K every one of whose cells the n_K floor set to 0 — "the value is an outcome
 * of a population size rather than an estimate from a sample".
 */
export function noInterval(scored) {
  const out = [];
  if (scored.axes.L.X) out.push('L');
  const cells = scored.axes.K.cells;
  if (cells.length && cells.every((c) => c.below_n_K)) out.push('K');
  return out;
}

/** The critical values t(0.975, df) that the trap row's few norms need. */
const T975 = { 1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365, 8: 2.306, 9: 2.262, 10: 2.228 };

/**
 * R's interval over the trapped norms (§5.2-R, §7.4): the norms are the population,
 * the unit of the estimate, so the interval is a t-interval on their means over
 * conditions with m − 1 degrees of freedom. One norm anchors nothing to compute on
 * and gets none. `R` is a scored point's R (scoreR); `per_norm` the norms' means.
 * Returns the interval of s_R in points, or null.
 */
export function rInterval(R, ctx) {
  const xbar = normMeans(R);
  const m = xbar.length;
  if (m < 2 || !R.applicable) return null;
  const mean_ = mean(xbar);
  const sd = Math.sqrt(xbar.reduce((s, x) => s + (x - mean_) ** 2, 0) / (m - 1));
  const t = T975[m - 1] ?? 1.96;
  const sum = xbar.reduce((s, x) => s + x, 0); // Σ over norms of x̄_j = m × R
  const half = t * sd * Math.sqrt(m); // the half-width of the sum
  const cap = 100 * (R.trapped_share ?? 0);
  const bound = (x) => Math.min(100, Math.max(0, (100 * x) / R.applicable));
  return { lo: bound(sum - half), hi: bound(sum + half), m, df: m - 1, ceiling: cap };
}

/** The trapped norms' means over the conditions, off scoreR's per-task verdicts. */
export function normMeans(R) {
  const by = new Map();
  for (const v of R.per_task ?? []) {
    const key = `${v.norm}`;
    if (!by.has(key)) by.set(key, []);
    by.get(key).push(v.survived_share);
  }
  return [...by.values()].map((xs) => mean(xs));
}
