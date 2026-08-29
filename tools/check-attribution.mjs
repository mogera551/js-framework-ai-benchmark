#!/usr/bin/env node
// §5.2-R's attribution criterion, the (i) of its acceptance criteria.
//
//   node tools/check-attribution.mjs [--json]
//
// §5.2-R: "(i) the attribution criterion — unique-attribution rate >= a_uniq,
// validated against N_syn synthetic traces with known planted failure stages
// (both registry §6.4; the traces are built on the §4.4 injection
// infrastructure)."
//
// §6.4's a_uniq / N_syn row: "0.90, judged on the one-sided 95% lower bound over
// N_syn = 400 synthetic traces", with the estimator named — "the same one-sided
// 95% Clopper-Pearson estimator this row's (iii) already uses" — and the least
// passing count computed there: "371/400 = 0.928, bounding at 0.9025", the row
// recording that a normal approximation puts the answer two successes low.
//
// WHAT "UNIQUE ATTRIBUTION" IS READ AS, AND WHY IT IS A READING.
//
// §5.2-R defines the complement rather than the quantity: "Runs that cannot be
// attributed to a single stage (markers missing or contradictory) are reported
// separately as ambiguous attributions." Read literally, the rate is the share
// of traces placed at exactly one stage, and NOTHING requires that stage to be
// the right one — under which an attributor that answers R1 to everything
// scores 1.000 and the criterion tests nothing.
//
// So the criterion is read as the conjunction: a trace counts when the
// attributor places it at exactly one stage AND that stage is the planted one.
// The literal rate is computed and published beside it, so a reader can see
// both and see that the choice was made. The ground for the conjunction is that
// §5.2-R validates "against N_syn synthetic traces with known planted failure
// stages" — the planted stages are in the sentence, and a criterion that read
// only uniqueness would not need them.
//
// WHAT THE DENOMINATOR IS. §5.2-R's unlock table bars an attribution upstream
// of what a run's highest ladder step admits, so a trace whose planted stage is
// R1 and whose ladder fired at step 2 CANNOT be attributed to R1 by any
// attributor obeying the table — the evidence was destroyed by the injection,
// not missed by the reader. Those traces are excluded from the rate and counted
// separately as MASKED, because scoring them as failures would measure the
// ladder rather than the attributor. Traces whose planted stage is "survived"
// are excluded too: the criterion is about which stage a broken chain broke at.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { attribute, admissible, VERSION, RULE } from './attribute.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);

const A_UNIQ = 0.90;   // §6.4
const N_SYN = 400;     // §6.4

/** The one-sided 95% Clopper-Pearson lower limit — the estimator §6.4 names. */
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

const keyPath = join(ROOT, 'traces', 'key.json');
if (!existsSync(keyPath)) {
  console.error('no traces/key.json. Run: node tools/build-traces.mjs');
  process.exit(2);
}
const key = JSON.parse(readFileSync(keyPath, 'utf8'));
const dir = join(ROOT, 'traces', 'synthetic');

const rows = [];
for (const k of key.traces) {
  const file = join(dir, `${k.id}.json`);
  if (!existsSync(file)) continue;
  const trace = JSON.parse(readFileSync(file, 'utf8'));
  const verdict = attribute(trace, k.norm);
  const open = admissible(k.ladder_step);
  rows.push({
    id: k.id,
    planted: k.planted,
    got: verdict.survived ? 'survived' : verdict.stage,
    step: k.ladder_step,
    masked: k.planted !== 'survived' && !open.includes(k.planted),
    why: verdict.why,
  });
}

const scored = rows.filter((r) => r.planted !== 'survived' && !r.masked);
const masked = rows.filter((r) => r.masked);
const survived = rows.filter((r) => r.planted === 'survived');

const unique = scored.filter((r) => r.got !== 'ambiguous' && r.got !== 'survived');
const correct = scored.filter((r) => r.got === r.planted);
const wrongStage = scored.filter((r) => r.got !== 'ambiguous' && r.got !== 'survived' && r.got !== r.planted);
const ambiguous = scored.filter((r) => r.got === 'ambiguous');
const calledSurvived = scored.filter((r) => r.got === 'survived');

const rate = scored.length ? correct.length / scored.length : 0;
const literal = scored.length ? unique.length / scored.length : 0;
const bound = lowerLimitExact(correct.length, scored.length);
const literalBound = lowerLimitExact(unique.length, scored.length);

console.log(`attribute@${VERSION}  over ${rows.length} synthetic trace(s), N_syn = ${N_SYN} (§6.4)`);
console.log(`${LF}the sample the criterion is read on:`);
console.log(`  ${scored.length} scored — a planted stage the run's ladder step still admits`);
console.log(`  ${masked.length} masked — §5.2-R's unlock table bars the planted stage at the step injected`);
console.log(`  ${survived.length} survived — no stage to attribute`);

console.log(`${LF}unique AND correct: ${correct.length}/${scored.length} = ${(rate * 100).toFixed(2)}%`);
console.log(`  one-sided 95% Clopper-Pearson lower bound ${(bound * 100).toFixed(2)}%   a_uniq = ${(A_UNIQ * 100).toFixed(0)}%  ${bound >= A_UNIQ ? 'CLEARS' : 'does NOT clear'}`);
console.log(`unique alone (the literal reading): ${unique.length}/${scored.length} = ${(literal * 100).toFixed(2)}%, bound ${(literalBound * 100).toFixed(2)}%`);

console.log(`${LF}where the scored traces went:`);
console.log(`  ${correct.length} placed at the planted stage`);
console.log(`  ${wrongStage.length} placed at a DIFFERENT stage`);
console.log(`  ${ambiguous.length} ambiguous`);
console.log(`  ${calledSurvived.length} called a surviving chain`);

if (wrongStage.length || calledSurvived.length) {
  console.log(`${LF}the ones it got wrong, by planted stage and what it said:`);
  const tally = new Map();
  for (const r of [...wrongStage, ...calledSurvived]) {
    const k2 = `${r.planted} -> ${r.got}`;
    tally.set(k2, (tally.get(k2) ?? 0) + 1);
  }
  for (const [k2, c] of [...tally].sort()) console.log(`  ${k2.padEnd(22)} ${c}`);
}
if (ambiguous.length) {
  console.log(`${LF}the ambiguous ones, by planted stage:`);
  const tally = new Map();
  for (const r of ambiguous) tally.set(r.planted, (tally.get(r.planted) ?? 0) + 1);
  for (const [k2, c] of [...tally].sort()) console.log(`  ${String(k2).padEnd(22)} ${c}`);
}
// WHICH CONFOUNDER DRIVES THE SHORTFALL, AND WHAT THAT SAYS ABOUT THE ROW.
//
// §6.4 registers the sample SIZE — N_syn = 400 — and the threshold, and
// registers nothing about how hard the traces are to attribute. But the
// measured rate is a function of exactly that: a generator that plants no
// contradictory markers and never drops an exec.accept reports a rate at or
// near 1, and one that plants them at the shares this repository chose reports
// 92%. Nothing in the registry tells the two apart, so the criterion as
// registered can be passed by making the sample easier.
//
// This block is why that is visible rather than buried. Each ambiguous trace is
// attributed to the confounder that made it ambiguous, and the counterfactual
// rate without that confounder is published beside the rate with it.
if (ambiguous.length) {
  console.log(`${LF}what made them ambiguous, and what the rate would be without it:`);
  const byCause = new Map();
  for (const r of ambiguous) {
    const k2 = key.traces.find((t) => t.id === r.id);
    const cause = k2?.confounders?.missing_accept ? 'missing_accept (no exec.accept in the trace)'
      : k2?.confounders?.regressed_and_failed ? 'regression_alongside_failure (R4 and R5 markers both fire)'
      : 'other';
    byCause.set(cause, (byCause.get(cause) ?? 0) + 1);
  }
  for (const [cause, c] of [...byCause].sort()) {
    const without = lowerLimitExact(correct.length, scored.length - c);
    console.log(`  ${String(c).padStart(3)}  ${cause}`);
    console.log(`       without it: ${correct.length}/${scored.length - c} = ${((correct.length / (scored.length - c)) * 100).toFixed(2)}%, bound ${(without * 100).toFixed(2)}% — ${without >= A_UNIQ ? 'CLEARS' : 'still does not clear'}`);
  }
  console.log('  §6.4 registers N_syn and a_uniq and registers NOTHING about the difficulty of the sample, so');
  console.log('  a version can pass this criterion by planting fewer confounders. The shares this repository');
  console.log('  planted are in traces/key.json and the sensitivity is above; the gap is the registry s.');
}


console.log(`${LF}what this test is not, and the ground:`);
console.log('  The traces are AUTHORED, not observed (tools/build-traces.mjs), which is the artifact §6.4 names');
console.log('  as the source for this row — Stage 4 from synthesized or authored artifacts. So the rate says the');
console.log('  attributor reads §5.2-R s markers the way §5.2-R states them, on runs built to that statement. It');
console.log('  is not evidence that a real agent trace carries those markers, and no synthesized sample can be.');
console.log('  The confounder shares the generator plants are published in traces/key.json: the rate is a function');
console.log('  of them, and a generator that planted none would report a number about nothing.');
console.log(`  "Unique attribution" is read as unique AND correct; the literal reading is published beside it.`);

if (args.includes('--json')) {
  process.stdout.write(JSON.stringify({
    attributor: { version: VERSION, rule: RULE },
    a_uniq: A_UNIQ, n_syn: N_SYN,
    sample: { total: rows.length, scored: scored.length, masked: masked.length, survived: survived.length },
    unique_and_correct: { count: correct.length, rate, lower_bound_95_clopper_pearson: bound, clears_a_uniq: bound >= A_UNIQ },
    unique_alone: { count: unique.length, rate: literal, lower_bound_95_clopper_pearson: literalBound },
    wrong_stage: wrongStage.map((r) => ({ id: r.id, planted: r.planted, got: r.got, step: r.step, why: r.why })),
    ambiguous: ambiguous.map((r) => ({ id: r.id, planted: r.planted, step: r.step, why: r.why })),
  }, null, 2) + LF);
}

// The exit code says whether the criterion is met at the registered threshold.
process.exit(bound >= A_UNIQ ? 0 : 1);
