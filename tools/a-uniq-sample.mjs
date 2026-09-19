// THE REGISTERED TERMS OF §6.4's a_uniq / N_syn ROW, IN ONE PLACE.
//
// The threshold, the sample size and — since 0.7 — the two floors on the
// sample's composition are read by two instruments: tools/build-traces.mjs,
// which must refuse to write a sample under either floor, and
// tools/check-attribution.mjs, which measures the rate and checks the sample it
// read against the same floors. Two copies of a registered value are two
// definition sites (§0.4), so both import this file and neither carries a digit.
//
// §6.4 (0.7): "0.90, judged on the one-sided 95% lower bound over N_syn = 400
// synthetic traces, of which at least 7% carry no `exec.accept` and at least 3%
// carry markers of both R4 and R5 — the planted forms of the two causes §5.2-R
// names for an ambiguous attribution". The row's (iv): "The floors come to the
// products of N_syn and the registered shares, rounded up, and a synthesized
// sample is checked against those counts before the criterion is taken on it."
//
// THE SHARES ARE HELD AS WHOLE PERCENTS AND THE PRODUCT IS TAKEN IN INTEGERS.
// 400 × 0.07 is 28.000000000000004 in binary floating point, and "rounded up"
// applied to that is 29 — one above the floor the row registers, and one above
// the 28 traces 0.6's own sample planted, which the floor was set from. The
// first form of this file did exactly that; its own exercise caught it.

export const A_UNIQ = 0.90;
export const N_SYN = 400;

// Keyed by the confounder names traces/key*.json publishes per trace, so a
// reader of the key can recount them without this file.
export const FLOOR_PERCENT = {
  missing_accept: 7,          // no exec.accept in the trace
  regressed_and_failed: 3,    // R4 and R5 markers both fire
};
export const FLOORS = Object.fromEntries(Object.entries(FLOOR_PERCENT).map(([k, p]) => [k, p / 100]));

/** The floor as a count: ceil(n × share), per §6.4's (iv), taken as ceil(n × percent / 100). */
export const floorCounts = (n = N_SYN) =>
  Object.fromEntries(Object.entries(FLOOR_PERCENT).map(([k, p]) => [k, Math.ceil((n * p) / 100)]));

/**
 * Which floors a sample falls under. `counts` holds the realised count per
 * confounder; the return is empty exactly when the sample is one this row
 * registers, and otherwise names each shortfall in words a refusal can print.
 */
export function shortfalls(counts, n = N_SYN) {
  const need = floorCounts(n);
  return Object.entries(need)
    .filter(([k, min]) => (counts[k] ?? 0) < min)
    .map(([k, min]) => `${k}: ${counts[k] ?? 0} of ${n} is under the floor of ${min} (${FLOOR_PERCENT[k]}% of N_syn)`);
}

// WHAT THE SAMPLE EXPECTS OF THE ATTRIBUTOR, PER TRACE (§5.2-R at 0.7).
//
// §5.2-R names two causes for an ambiguous attribution — markers missing, and
// markers contradictory — and the floors above plant both. A trace planted with
// one of them is answered correctly by "ambiguous" and wrongly by any stage; a
// trace whose markers are present is answered correctly by its planted stage
// and wrongly by "ambiguous". The rate is taken over both kinds together, so
// the criterion tests both halves of the rule: placing the stage, and refusing
// to place one where the evidence does not decide it.
//
// Which markers decide which stage is §5.2-R's: R4 (misapplied) and R5
// (over-applied) are read off the acceptance verdict — whether the norm holds
// and whether the run regressed — so a trace with no exec.accept cannot be
// placed at either, while R1 to R3 are read off the search and the documents
// opened and need no verdict. A run that both fails to apply and regresses
// carries R4's and R5's markers at once.
//
// This rule is the generator's and the checker's at once, which is why it lives
// here: a generator that wrote the expected answer under one rule and a checker
// that recomputed it under another would be two definition sites of §5.2-R.
export function expectedAttribution(planted, confounders = {}) {
  if (planted === 'survived') return { expected: 'survived', why: null };
  if (confounders.regressed_and_failed) return { expected: 'ambiguous', why: 'markers for R4 and R5 both fire' };
  if (confounders.missing_accept && (planted === 'R4' || planted === 'R5')) return { expected: 'ambiguous', why: 'no exec.accept, so no verdict to read R4 or R5 off' };
  return { expected: planted, why: null };
}
