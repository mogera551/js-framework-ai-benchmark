// §7.1's non-degeneracy test for one (view, cell, condition) pair, shared by
// the two read-outs of §12 Stage 4 part (b): tools/measure-slice.mjs (every
// view but D) and tools/measure-d.mjs (D, from the arm that keeps artifacts).
// It was written inside measure-slice first and moved here at audit §244 so the
// two read the same test rather than two copies of it.
//
// Per pair: each framework's value in view points, after the view's floor; n
// the frameworks left; under n = 2 the pair is under-powered. ŝ is the sample
// standard deviation, U = ŝ·√((n − 1)/χ²₀.₀₅,n−1) with the lower-tail quantile
// (2.37 ŝ at five frameworks, the figure the d_min / d_near row computes).
// Excluded where U < d_min and the cross-FW median is within d_near of the top
// of the scale. The states that do not exclude are decided dispersion first:
// ŝ ≥ d_min → found-dispersion; ŝ < d_min ≤ U → interval-straddles-d_min;
// U < d_min with the median below the band → not-near-top.

// One-sided 95% lower-tail χ² quantiles, df 1..4 — the panel has five
// frameworks, so an effective n of at most five.
export const CHI2_LO_05 = { 1: 0.00393214, 2: 0.102587, 3: 0.351846, 4: 0.710723 };

export const round = (x, d = 4) => (x === null || x === undefined || !Number.isFinite(x) ? x ?? null : Number(x.toFixed(d)));

export const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const h = Math.floor(s.length / 2);
  return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
};

export const sd = (xs) => {
  if (xs.length < 2) return null;
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
};

export function pairTest(values, { d_min, d_near }) {
  const n = values.length;
  if (n < 2) return { state: 'under-powered', n_eff: n };
  if (!CHI2_LO_05[n - 1]) throw new Error(`no χ² quantile tabled for ${n - 1} degrees of freedom`);
  const s = sd(values);
  const U = s * Math.sqrt((n - 1) / CHI2_LO_05[n - 1]);
  const med = median(values);
  const nearTop = med >= 100 - d_near;
  let state;
  if (U < d_min && nearTop) state = 'excluded';
  else if (s >= d_min) state = 'found-dispersion';
  else if (U >= d_min) state = 'interval-straddles-d_min';
  else state = 'not-near-top';
  return { state, n_eff: n, s_hat: round(s), U: round(U), median: round(med), distance_from_top: round(100 - med) };
}
