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
//   takes §5.2-D's instrument branch. That is the state corpus-independent, and
//   the version already registers it in every pool task's manifest.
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
import { judge, VERSION, RULE } from './judge.mjs';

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

console.log(`judge@${VERSION}  over ${tasks.length} pool task(s) and ${FRAMEWORKS.length} framework(s)`);
console.log(`  absorbs: ${RULE.absorbs.join(', ')}`);
console.log(`${LF}known-equivalent (in-class) pairs judged: ${inClass.length}`);
console.log(`  false negatives: ${falseNegatives.length}  rate ${(fnRate * 100).toFixed(2)}%  one-sided 95% lower limit ${(fnLower * 100).toFixed(2)}%`);
console.log(`known-inequivalent pairs judged: ${neq.length}`);
console.log(`  false positives: ${falsePositives.length}  rate ${(fpRate * 100).toFixed(2)}%  one-sided 95% lower limit ${(fpLower * 100).toFixed(2)}%`);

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
console.log('  §5.2-D reads these rates on the HELD-OUT side of the pair set, at pair_holdout (registry §6.4).');
console.log('  This repository carries no registry, so the split is not applied and the test runs on the WHOLE');
console.log('  set: more pairs than the held-out evaluation would have, and a weaker claim, because the judge');
console.log('  was written against these. A version with a registry runs it again on the half it did not see.');
console.log('  §4.5-d s out-of-class class is declared not measurable here, so the false-negative rate is the');
console.log('  in-class one alone and D takes §5.2-D s instrument branch for every framework.');
console.log('  θ_D and θ′_D are registry values this repository does not carry, so no pass or fail is declared');
console.log('  against them: what is published is the pair of rates and their lower limits.');

if (args.includes('--json')) {
  process.stdout.write(JSON.stringify({
    judge: { version: VERSION, rule: RULE },
    tasks, frameworks: FRAMEWORKS,
    in_class: { judged: inClass.length, false_negatives: falseNegatives.length, rate: fnRate, lower_limit_95: fnLower },
    inequivalent: { judged: neq.length, false_positives: falsePositives.length, rate: fpRate, lower_limit_95: fpLower },
    false_negatives: falseNegatives,
    false_positives: falsePositives,
  }, null, 2) + LF);
}

// The exit code says whether the judge got every pair right, which is not the
// same as passing §5.2-D's test — that needs θ_D and θ'_D. A non-zero here is a
// judge with work left; a zero is a judge with none on THIS sample.
process.exit(falseNegatives.length + falsePositives.length ? 1 : 0);
