// The registered constants the scored views read, each with its §6.4 row (or the
// section that owns it). Where the version's frozen objects settle a value, the
// object is read and the constant here is only the row it names; the test
// (tools/test-score.mjs) checks the settled values against the registry object.
//
// A value is a recall of the row that registers it, not a second registration:
// the row owns the number, and this file says where it lives.

export const ROWS = {
  // §5.2-L. The absolute τ₅₀ threshold and the identifiability guard.
  S50: 50, // §6.4 "S₅₀" row: 50 points on the AOI(τ) scale
  h_min: 5, // §6.4 "h_min" row
  tau_cap: 32000, // §6.4 "τ_max / τ_cap" row: the top of the measured push band
  // §7.1 maps.
  stg_floor: 1, // §6.4 "Steps-to-Green knots" row: x_floor 1, x_cap n_sub + 1
  // Gates and deductions (§6.1–§6.3).
  cap_boot: 20, // "cap_boot / cap_core" row
  cap_core: 50,
  g_fire: 0.5, // "g_fire" row, strict
  F_max: 5, // "F_max" row
  B_max: 5, // "B_max" row: F_max's registered value
  // Floors.
  n_K: 5, // "n_K" row
  n_T: 5, // "n_T" row (T's version-mixing view is unscored at 0.9; V_reg is excluded)
  // n_app: ⌈2(w_I + w_R) / the narrowest band §8.1 registers for AOI-total⌉, the
  // bands' boundaries being 90 / 80 / 70 / 60 / 40 (§6.4's rank band boundaries row),
  // so ⌈2(13 + 12) / 10⌉ = 5. s_min is the silent-share floor (§5.3). The scorer
  // applied neither until audit §319; no framework of the first measurement reached
  // either (carry-forward's instruments list).
  n_app: 5,
  s_min: 0.05,
};
