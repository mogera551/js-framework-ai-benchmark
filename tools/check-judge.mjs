#!/usr/bin/env node
// §5.2-D's conformance test for the equivalence judge.
//
//   node tools/check-judge.mjs [--json]
//
// §5.2-D: the judge "is valid only if it passes a conformance test mirroring
// §5.2-I: false-negative rate ≤ θ_D on known-equivalent pairs — measured
// separately for in-class and out-of-class pairs (§4.5-d) — and false-positive
// rate ≤ θ'_D on known-inequivalent pairs, each judged on the one-sided 95%
// lower limit of the measured rate rather than on the point estimate, evaluated
// on the held-out side of the pair set pooled across tasks and across the
// frameworks of the panel".
//
// FOUR THINGS ABOUT THAT SENTENCE DECIDE WHAT THIS FILE DOES.
//
//   POOLED, NOT PER TASK. The rates are one number each over every task and
//   every framework, so a judge that is perfect on nine tasks and hopeless on
//   the tenth does not hide behind nine passes.
//
//   SEPARATELY FOR IN-CLASS AND OUT-OF-CLASS. §4.5-d's out-of-class class is
//   declared not measurable in this version — its pairs need independent
//   authors and blinded double judgment, neither available here — so the
//   false-negative rate is measured on the in-class side alone and the axis
//   takes §5.2-D's instrument branch ON THAT GROUND, whatever the in-class rate
//   says. That is the state corpus-independent, and the version already
//   registers it in every pool task's manifest. The verdict against theta_D
//   below is the OTHER ground, and the two are printed apart because a change
//   on the second reads as a change on the first when they share a sentence.
//
//   THE ONE-SIDED 95% LOWER LIMIT, NOT THE POINT ESTIMATE. §5.2-D gives the
//   ground: "a rate sitting at a threshold is past it about half the time
//   before the discreteness of the count is taken in", and a test whose firing
//   demotes an axis for every framework "has to establish that a threshold is
//   exceeded before it fires". So the limit read is the LOWER one, and it
//   clears a threshold only on samples the threshold itself makes improbable.
//
//   ON THE HELD-OUT SIDE. pair_holdout is registry §6.4's and this repository
//   does not carry the registry, so the split is not applied and the test runs
//   on the WHOLE pair set. That is a stronger sample and a weaker claim at once
//   — more pairs, but the judge has seen all of them — and it is reported as
//   such rather than quietly called the held-out evaluation.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { judge, VERSION, RULE, THRESHOLDS, branch } from './judge.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);

const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
const FRAMEWORKS = (panel.proposed ?? []).map((f) => f.framework);

/** The one-sided 95% lower limit of a binomial rate (Wilson). */
function lowerLimit(successes, n) {
  if (n === 0) return 0;
  const z = 1.645; // one-sided 95%
  const p = successes / n;
  const d = 1 + (z * z) / n;
  const centre = p + (z * z) / (2 * n);
  const spread = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return Math.max(0, (centre - spread) / d);
}

// THE ESTIMATOR IS NOT REGISTERED FOR THIS ROW, AND IT IS FOR THREE OTHERS.
//
// §6.4's θ_D / θ'_D row registers the SIDE and the LEVEL — "the one-sided 95%
// lower limit of the measured rate on the pooled held-out set" — and names no
// estimator. Three sibling rows do: θ_sat, a_uniq and one more all register a
// Clopper-Pearson bound, and the a_uniq row goes as far as recording that a
// normal approximation puts its own least-passing count two successes low.
//
// A choice the registry did not make is one this instrument makes, so it is
// made in the open: both limits are computed and both are published. Where they
// agree the reading does not depend on the choice; where they disagree, the
// disagreement is the finding and the registry is the place to settle it.
// Clopper-Pearson is the conservative one — it is exact rather than
// approximate — and for a LOWER limit that means it sits below Wilson's.
function lowerLimitExact(successes, n) {
  if (n === 0 || successes === 0) return 0;
  // The Clopper-Pearson lower limit is the Beta(k, n-k+1) quantile at alpha.
  // Solved by bisection on the regularized incomplete beta, which is enough
  // digits here and needs no special-function library.
  const alpha = 0.05;
  const betacf = (a, b, x) => {
    const TINY = 1e-30;
    let qab = a + b, qap = a + 1, qam = a - 1;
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
  const lgamma = (z) => {
    const g = [76.18009172947146, -86.50532032941677, 24.01409824083091,
      -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let x = z, y = z, tmp = x + 5.5;
    tmp -= (x + 0.5) * Math.log(tmp);
    let ser = 1.000000000190015;
    for (let j = 0; j < 6; j++) ser += g[j] / ++y;
    return -tmp + Math.log((2.5066282746310005 * ser) / x);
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

const results = { in_class: [], inequivalent: [] };
const tasks = [];

for (const id of readdirSync(join(ROOT, 'tasks'))) {
  const dir = join(ROOT, 'tasks', id);
  const inClassPath = join(dir, 'pairs', 'in-class.json');
  if (!existsSync(inClassPath)) continue;
  const inClass = JSON.parse(readFileSync(inClassPath, 'utf8'));
  const neqPath = join(dir, 'pairs', 'inequivalent.json');
  const neq = existsSync(neqPath) ? JSON.parse(readFileSync(neqPath, 'utf8')) : { pairs: [] };
  tasks.push(id);

  for (const [bucket, pairs] of [['in_class', inClass.pairs ?? []], ['inequivalent', neq.pairs ?? []]]) {
    for (const pair of pairs) {
      for (const fw of FRAMEWORKS) {
        const edits = pair.edits ? (pair.edits[fw] ?? []) : [{ file: pair.file }];
        for (const edit of edits) {
          const variant = join(dir, 'pairs', 'variants', pair.id, fw, 'files', edit.file);
          const reference = join(dir, 'reference', fw, 'files', edit.file);
          if (!existsSync(variant) || !existsSync(reference)) continue;
          // COMPONENT FILES TOO. This skipped anything that was not TypeScript,
          // so four known-equivalent pairs in .vue and .svelte files were never
          // judged at all — and teaching the judge to read them moved the rate
          // by nothing, because the test was not asking. A conformance test
          // that drops the cases an instrument is worst at reports the
          // instrument it wishes it had.
          if (!/\.(ts|tsx|vue|svelte)$/.test(edit.file)) continue;
          const verdict = await judge(
            readFileSync(variant, 'utf8'),
            readFileSync(reference, 'utf8'),
            { candidate: variant, reference },
          );
          results[bucket].push({ task: id, pair: pair.id, framework: fw, file: edit.file, equivalent: verdict.equivalent });
        }
      }
    }
  }
}

// A false NEGATIVE is a known-equivalent pair the judge calls not equivalent.
const inClass = results.in_class;
const falseNegatives = inClass.filter((r) => !r.equivalent);
// A false POSITIVE is a known-inequivalent pair the judge calls equivalent.
const neq = results.inequivalent;
const falsePositives = neq.filter((r) => r.equivalent);

const fnRate = inClass.length ? falseNegatives.length / inClass.length : 0;
const fpRate = neq.length ? falsePositives.length / neq.length : 0;
const fnLower = lowerLimit(falseNegatives.length, inClass.length);
const fpLower = lowerLimit(falsePositives.length, neq.length);
const fnExact = lowerLimitExact(falseNegatives.length, inClass.length);
const fpExact = lowerLimitExact(falsePositives.length, neq.length);

console.log(`judge@${VERSION}  over ${tasks.length} pool task(s) and ${FRAMEWORKS.length} framework(s)`);
console.log(`  absorbs: ${RULE.absorbs.join(', ')}`);
console.log(`${LF}known-equivalent (in-class) pairs judged: ${inClass.length}`);
console.log(`  false negatives: ${falseNegatives.length}  rate ${(fnRate * 100).toFixed(2)}%  one-sided 95% lower limit ${(fnLower * 100).toFixed(2)}% (Wilson) / ${(fnExact * 100).toFixed(2)}% (Clopper-Pearson)`);
console.log(`known-inequivalent pairs judged: ${neq.length}`);
console.log(`  false positives: ${falsePositives.length}  rate ${(fpRate * 100).toFixed(2)}%  one-sided 95% lower limit ${(fpLower * 100).toFixed(2)}% (Wilson) / ${(fpExact * 100).toFixed(2)}% (Clopper-Pearson)`);
// THE VERDICT IS COMPUTED, AND THE FIRST VERSION OF THIS WAS A LITERAL.
//
// It read "The false-negative limit CLEARS theta_D on both estimators" as a
// sentence, which was true on the day it was written and stopped being true the
// moment the pair set was repaired: the rate went 32/402 to 5/402 and the line
// went on saying the judge was demoted. That is the same defect
// tools/check-freeze.mjs carried in seven rows, written by the same hand in the
// same session and one commit later — which is the argument for the rule and not
// against it: a literal that is right when written is invisible until it is not.
//
// The rule lives in tools/judge.mjs now, where tools/test-judge.mjs can point a
// control at it. This file had no self-test of its own, which is why nothing
// caught the sentence.
//
// BOTH ESTIMATORS ARE READ AND THE HARSHER ONE DECIDES. §6.4's θ_D row registers
// the side and the level and names no estimator where three sibling rows name
// Clopper-Pearson, so a version that reads only one of them is choosing for the
// registry; taking the branch on either limit clearing is the reading that does
// not depend on the choice.
const fnV = branch(Math.max(fnLower, fnExact), Math.max(fpLower, fpExact));
console.log(`${LF}theta_D = ${THRESHOLDS.theta_D} and theta'_D = ${THRESHOLDS.theta_prime_D} (§6.4).`);
console.log(`  false-negative limit ${fnV.fn_exceeds_theta_D ? 'CLEARS' : 'is inside'} theta_D`);
console.log(`  false-positive limit ${fnV.fp_exceeds_theta_prime_D ? 'CLEARS' : 'is inside'} theta'_D`);
console.log(`  D takes §5.2-D's ${fnV.branch === 'instrument' ? 'INSTRUMENT' : 'scored'} branch on this sample — ${fnV.why}.`);

if (falseNegatives.length) {
  console.log(`${LF}the known-equivalent pairs it called different:`);
  const byPair = new Map();
  for (const r of falseNegatives) {
    const k = `${r.task}/${r.pair}`;
    byPair.set(k, [...(byPair.get(k) ?? []), r.framework]);
  }
  for (const [k, fws] of [...byPair].sort()) console.log(`  ${k.padEnd(34)} ${fws.join(', ')}`);
}
if (falsePositives.length) {
  console.log(`${LF}the known-inequivalent pairs it called the same:`);
  const byPair = new Map();
  for (const r of falsePositives) {
    const k = `${r.task}/${r.pair}`;
    byPair.set(k, [...(byPair.get(k) ?? []), r.framework]);
  }
  for (const [k, fws] of [...byPair].sort()) console.log(`  ${k.padEnd(34)} ${fws.join(', ')}`);
}

console.log(`${LF}what this test is not, and the ground:`);
console.log('  §5.2-D reads these rates on the HELD-OUT side of the pair set, at pair_holdout = 1/2 (§6.4, fixed now).');
console.log('  The split is not applied here because no half of this set is held out: every pair was used to write');
console.log('  the judge, so the test runs on the WHOLE set and the claim is the weaker one. A held-out half needs');
console.log('  pairs authored after the judge was frozen — and M_eq = 8 is exact, so they replace rather than join.');
console.log('  §4.5-d s out-of-class class is declared not measurable here, so the false-negative rate is the');
console.log('  in-class one alone — and that absence is its own ground for §5.2-D s instrument branch, for every');
console.log('  framework, whatever the verdict above says about theta_D. The verdict above is the other ground:');
console.log('  what the normalizer does on the transformations it claims, not on the ones it does not.');
console.log('  θ_D = 0.05 and θ′_D = 0.02 are registered as design targets (§6.4, fixed now — the row says no source');
console.log('  supplies them); the verdict above reads them on the one-sided lower limits, and the rates are published beside it.');

if (args.includes('--json')) {
  process.stdout.write(JSON.stringify({
    judge: { version: VERSION, rule: RULE },
    tasks, frameworks: FRAMEWORKS,
    in_class: { judged: inClass.length, false_negatives: falseNegatives.length, rate: fnRate, lower_limit_95: fnLower, lower_limit_95_exact: fnExact, theta_D: 0.05, exceeds_theta_D: fnExact > 0.05 },
    inequivalent: { judged: neq.length, false_positives: falsePositives.length, rate: fpRate, lower_limit_95: fpLower, lower_limit_95_exact: fpExact, theta_prime_D: 0.02, exceeds_theta_prime_D: fpExact > 0.02 },
    verdict: branch(Math.max(fnLower, fnExact), Math.max(fpLower, fpExact)),
    false_negatives: falseNegatives,
    false_positives: falsePositives,
  }, null, 2) + LF);
}

// The exit code says whether the judge got every pair right, which is not the
// same as passing §5.2-D's test — that needs θ_D and θ'_D. A non-zero here is a
// judge with work left; a zero is a judge with none on THIS sample.
process.exit(falseNegatives.length + falsePositives.length ? 1 : 0);
