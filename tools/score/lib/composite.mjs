// The composites of §7.2: AOI-total and AOI-core, from the axis scores of one
// framework × model point, with demotion, the deductions and the gate caps.
//
//   N_raw = w_I·s_I/100 + w_R·s_R/100           (norm handling, ∈ [0, w_I])
//   N     = (w_I + w_R)·N_raw / w_I
//   W_dem = Σ over X of wᵢ   (X the axes demoted for this point)
//   π      = 100/(100 − W_dem),  π_core = (100 − w_P)/(100 − w_P − W_dem)
//   total = clamp( (N + Σ over i ∉ {I,R} ∪ X of wᵢ·sᵢ/100)·π − (F + B)·π )
//   core  = clamp( (N + Σ over i ∉ {I,R,P} ∪ X of wᵢ·sᵢ/100)·100/(100 − w_P − W_dem) − (F + B)·π_core )
//
// clamp applies the fired gate cap(s) from above — the smaller where both fire —
// a ceiling of 100 and a floor of 0. A deduction that is not measurable contributes
// no term (§7.2); the caller passes null for it.
import { clamp } from './stats.mjs';

export const AXES = ['V', 'K', 'I', 'R', 'L', 'D', 'T', 'A', 'P'];

/** A floor-imposed or a state that a framework has at a point. */
const req = (scores, axis) => {
  const s = scores[axis];
  if (s === null || s === undefined || Number.isNaN(s)) throw new Error(`no ${axis} score for a point that does not demote it`);
  return s;
};

/**
 * One point's composites. `scores` maps the axes to points (0–100) or null for an
 * axis in `demoted`; `weights` are the axis weights (sum 100); `F` and `B` are
 * deductions in points (null where not measurable); `caps` are the fired ones,
 * { boot: cap_boot | null, core: cap_core | null }.
 */
export function composites({ scores, weights, demoted = new Set(), F = 0, B = 0, caps = {} }) {
  const X = demoted;
  const w = weights;
  const W_dem = [...X].reduce((s, a) => s + w[a], 0);
  const piTotal = 100 / (100 - W_dem);
  const piCore = (100 - w.P) / (100 - w.P - W_dem);
  const N_raw = w.I * (req(scores, 'I') / 100) + w.R * (req(scores, 'R') / 100);
  const N = ((w.I + w.R) * N_raw) / w.I;
  const others = (drop) => AXES.filter((a) => !['I', 'R', ...drop].includes(a) && !X.has(a)).reduce((s, a) => s + w[a] * (req(scores, a) / 100), 0);
  const deduction = (F ?? 0) + (B ?? 0);
  const capsOf = [caps.boot, caps.core].filter((c) => c !== null && c !== undefined);
  const cap = capsOf.length ? Math.min(...capsOf) : 100;
  const fit = (x) => clamp(x, 0, Math.min(100, cap));
  const total = fit((N + others([])) * piTotal - deduction * piTotal);
  const core = fit((N + others(['P'])) * (100 / (100 - w.P - W_dem)) - deduction * piCore);
  return { total, core, N, N_raw, W_dem, pi: piTotal, pi_core: piCore, cap: capsOf.length ? cap : null, deduction };
}
