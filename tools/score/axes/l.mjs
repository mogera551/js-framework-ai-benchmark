// L — documents' leverage (§5.2-L), read off the AOI(τ) curve.
//
// AOI(τ) is pass@1 on the generation task pool — Gen L1 to L3 — under C1 at push
// budget τ, with τ = 0 being C0. The readings decided at audit §256: AOI(0) is
// the pool's rate under C0 (Gen L1 to L3) and not P, which 0.9 reads without L1;
// the two differ at the version, and §5.2-L's equation of the two is a sentence
// from before P's exclusion. Each τ is one pass@1 rate per cell — Generation L1's
// two tasks pool — and the uniform mean over the three cells.
import { cellMeanRate, ratePoints, clamp, boundedLinearInverse } from '../lib/stats.mjs';
import { pass1 } from './p.mjs';

const TAUS = [['c0', 0], ['c1-8000', 8000], ['c1-32000', 32000]];

/** The AOI(τ) curve: [{ tau, value (points), cells }], for one model point. */
export function aoiCurve(runs) {
  const pool = runs.filter((r) => r.type === 'Generation');
  return TAUS.map(([cond, tau]) => {
    const { cells, mean } = cellMeanRate(pool.filter((r) => r.cond === cond), pass1);
    return { tau, cond, value: ratePoints(mean), cells };
  });
}

/** τ₅₀: the smallest τ where the curve reaches S₅₀, linear between grid points;
 *  Infinity where it never does, and 0 where it is already there at τ = 0. */
export function tau50(curve, S50) {
  if (curve[0].value === null) return null;
  if (curve[0].value >= S50) return 0;
  for (let i = 1; i < curve.length; i += 1) {
    const a = curve[i - 1];
    const b = curve[i];
    if (a.value === null || b.value === null) return null;
    if (b.value >= S50) {
      if (b.value === a.value) return b.tau; // unreachable: a is below S₅₀
      return a.tau + ((S50 - a.value) * (b.tau - a.tau)) / (b.value - a.value);
    }
  }
  return Infinity;
}

export function scoreL(runs, ctx) {
  const { S50, h_min, tau_cap } = ctx.rows;
  const curve = aoiCurve(runs);
  const at = (tau) => curve.find((c) => c.tau === tau)?.value ?? null;
  const a0 = at(0);
  const aMax = at(tau_cap);
  if (a0 === null || aMax === null) return { axis: 'L', value: null, state: 'unmeasured', curve };
  const headroom = 100 - a0;
  const hIdentifiable = headroom >= h_min;
  const hRaw = hIdentifiable ? ((aMax - a0) / headroom) * 100 : null; // signed, in points
  const ttauIdentifiable = a0 < S50;
  const t50 = ttauIdentifiable ? tau50(curve, S50) : null;
  const ttau = ttauIdentifiable ? boundedLinearInverse(Math.min(t50 === Infinity ? tau_cap : t50, tau_cap), 0, tau_cap) : null;
  const H = hRaw === null ? null : clamp(hRaw, 0, 100);
  const wH = ctx.viewWeights.L.H;
  const wT = ctx.viewWeights.L.Ttau;
  const result = {
    axis: 'L',
    curve,
    aoi0: a0,
    aoi_max: aMax,
    headroom,
    H_raw: hRaw,
    H,
    tau50: t50 === null ? null : t50,
    Ttau: ttau,
    identifiable: { H: hIdentifiable, Ttau: ttauIdentifiable },
  };
  // §5.2-L's three states. Demotion is not a zero: the axis joins X.
  if (!hIdentifiable && !ttauIdentifiable) return { ...result, value: null, state: 'demoted', X: true };
  if (!ttauIdentifiable) return { ...result, value: H, state: 'H alone (S₅₀ already cleared at τ = 0)', X: false };
  if (!hIdentifiable) return { ...result, value: ttau, state: 'Tτ alone (H not identifiable)', X: false };
  return { ...result, value: wH * H + wT * ttau, state: 'both', X: false };
}
