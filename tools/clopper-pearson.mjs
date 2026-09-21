// THE ONE-SIDED 95% CLOPPER-PEARSON LOWER LIMIT — one definition site.
//
// §6.4 names this estimator on four rows (θ_D / θ'_D, a_uniq, θ_sat and the
// κ_R row names a different one), and §0.4 gives a quantity one normative
// definition site. Until this file there were two implementations of it in
// tools/, byte-identical and free to drift: a fix to one would have left the
// other returning a different bound on the same counts, and nothing would
// have compared them. tools/a-uniq-sample.mjs is the same move for the
// sample constants the generator and the checker share.
//
// The bound is the exact (Clopper-Pearson) one: the p solving I_p(k, n-k+1)
// = alpha, found by bisection on the regularized incomplete beta function.
// A one-sided 95% limit takes alpha = 0.05. Zero successes returns 0, which
// is the limit and not a failure to compute one.
export function lowerLimitExact(successes, n) {
  if (n === 0 || successes === 0) return 0;
  const alpha = 0.05;
  const lgamma = (z) => {
    const g = [76.18009172947146, -86.50532032941677, 24.01409824083091,
      -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let x = z, y = z, tmp = x + 5.5;
    tmp -= (x + 0.5) * Math.log(tmp);
    let ser = 1.000000000190015;
    for (let j = 0; j < 6; j++) ser += g[j] / ++y;
    return -tmp + Math.log((2.5066282746310005 * ser) / x);
  };
  const betacf = (a, b, x) => {
    const TINY = 1e-30;
    const qab = a + b, qap = a + 1, qam = a - 1;
    let c = 1, d = 1 - (qab * x) / qap;
    if (Math.abs(d) < TINY) d = TINY;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= 300; m++) {
      const m2 = 2 * m;
      let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
      c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
      d = 1 / d; h *= d * c;
      aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
      c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
      d = 1 / d;
      const del = d * c; h *= del;
      if (Math.abs(del - 1) < 3e-16) break;
    }
    return h;
  };
  const ibeta = (a, b, x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b;
  };
  const a = successes, b = n - successes + 1;
  let lo = 0, hi = 1;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (ibeta(a, b, mid) < alpha) lo = mid; else hi = mid;
  }
  return lo;
}
