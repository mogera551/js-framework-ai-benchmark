// Which condition a trace ran under, read off run.condition — the one place the
// readers take it from.
//
// §3.2's grid is told apart by the push budget τ and the pull fidelity ρ: C0 is
// τ = 0 with ρ = none, C1 opens push and closes pull, C2 opens pull with no
// push, C3 is C2 over the adversarial corpus. §3.5's C-mix is the one condition
// that opens both channels at once — the standing push at τ_mix and clean pull —
// so it is the only one with τ > 0 and ρ ≠ none. Six readers wrote the test
// inline as "τ > 0 is C1", which was true until the harness gained C-mix (audit
// §223) and would then have counted every C-mix run, the trap arm's included,
// as a C1 run.
export function conditionOf(c) {
  if (c.tau > 0) return c.pull === 'none' ? 'c1' : 'cmix';
  if (c.pull === 'none') return 'c0';
  if (c.pull === 'adversarial') return 'c3';
  return 'c2';
}
