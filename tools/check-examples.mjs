#!/usr/bin/env node
// Count what catalog/examples actually holds against what §5.2-I requires, and
// say what is missing.
//
// §5.2-I: the CONFORMANCE SAMPLE is exactly N_ex violation examples per (norm,
// framework) pair - exact and not a floor, because the all-flag rule certifies
// sensitivity through sens_min^N_ex. N_ex is 14 (§6.4). Admission needs one;
// the catalog needs all of them, per pair, because that is the grain §5.2-I
// classifies at.
//
// EXACTLY N_EX IS A PROPERTY OF THE SAMPLE AND NOT OF WHAT A PAIR MAY HOLD, and
// this tool had it the other way round from the day it was written. §5.2-I:
// "the sample is the first N_ex valid examples in the order the catalog
// publishes them, frozen with the catalog (§9-4), and the surplus is what the
// repair branch below draws on". A pair may hold more than N_ex; the first
// N_ex in the published order are the sample and the rest are the surplus that
// §12's Stage 2 row requires and §5.2-I's repair route promotes from. Refusing
// a pair for holding a surplus refused the thing the roadmap asks for.
//
// The order is read from the catalog rather than assumed here, because §5.2-I
// makes the sample turn on it: left unstated, "which N_ex are the sample" is
// exactly the authorial discretion that sentence exists to remove.
//
//   node tools/check-examples.mjs [--n-ex 14]
//
// Exit status: 0 when every pair that has any examples carries a full sample -
// N_ex or more - or is declared excluded with evidence; 1 when any is SHORT of
// N_ex or declares an exclusion it cannot back; 2 on usage error, which now
// includes a catalog that publishes no example order. A surplus is not a
// failure and never was one in §5.2-I.
//
// This tool was wrong until a second framework arrived, in two ways that both
// only showed up then: it matched only .tsx/.jsx/.ts/.js, so every Vue example
// counted as zero; and it compared the total against admitted x N_ex, a figure
// that silently assumed one framework and read "outstanding: 0" while eight
// pairs held nothing at all. The panel decides how many frameworks there are,
// so the requirement is read from catalog/panel.proposed.json rather than
// assumed here.

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--examples', '--admission', '--panel', '--classification', '--n-ex'] });

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');

const argv = process.argv.slice(2);
// The inputs are overridable so tools/test-examples.mjs can run the whole tool
// against a fixture. This checker was the only one here with no self-test, and
// it is the one that carried a wrong reading of §5.2-I from the day it was
// written: it refused a pair for holding the surplus §12 Stage 2 requires.
const flag = (name, fallback) => {
  const i = argv.indexOf(name);
  return i === -1 ? fallback : argv[i + 1];
};
const EXAMPLES = flag('--examples', join(ROOT, 'catalog', 'examples'));
const ADMISSION = flag('--admission', join(ROOT, 'catalog', 'admission.json'));
const PANEL = flag('--panel', join(ROOT, 'catalog', 'panel.proposed.json'));
const CLASSIFICATION = flag('--classification', join(ROOT, 'catalog', 'classification.json'));
const nIdx = argv.indexOf('--n-ex');
const N_EX = nIdx === -1 ? 14 : Number(argv[nIdx + 1]);
if (!Number.isInteger(N_EX) || N_EX < 1) {
  console.error('--n-ex must be a positive integer (§6.4 registers it as 14)');
  process.exit(2);
}

const admission = JSON.parse(readFileSync(ADMISSION, 'utf8'));
const admitted = admission.candidates.filter((c) => c.status === 'admitted');

// §5.2-I: the sample is "the first N_ex valid examples in the order the catalog
// publishes them, frozen with the catalog (§9-4)". The catalog has to publish
// that order, and this tool refuses to guess one: without it the sample is
// whichever examples someone happened to put first, which is the discretion
// §5.2-I registers the rule to remove. It does not bite while every pair holds
// exactly N_ex - every ordering picks the same set - and it bites the moment a
// surplus exists, which is the state §12 asks for.
const ORDERS = {
  'byte-wise ascending over the violation file name': (a, b) =>
    Buffer.compare(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8')),
};

// §5.2-I's defective-core-example branch: a norm left with fewer than N_ex
// valid examples, and with no authored surplus to repair it, is held out of the
// scored catalog for the version and removed from |applicable| for every
// framework uniformly. Such a norm is not short — it is out — and reporting it
// as a debt would send a reader to author examples the specification has
// already decided not to score. The hold-out is recorded in the classification,
// which is where the removal takes effect, and read from there rather than
// listed here.
let heldOut = new Set();
let orderName = null;
let order = null;
try {
  const classification = JSON.parse(readFileSync(CLASSIFICATION, 'utf8'));
  heldOut = new Set((classification.held_out?.norms ?? []).map((n) => n.norm_id));
  orderName = classification.example_order?.rule ?? null;
  order = orderName === null ? null : ORDERS[orderName] ?? null;
} catch { /* no classification yet: nothing is held out */ }

if (orderName === null) {
  console.error(
    `no example_order.rule in ${CLASSIFICATION} — §5.2-I makes the conformance sample \"the first N_ex valid` +
    ` examples in the order the catalog publishes them\", and a catalog that publishes no order leaves the sample` +
    ` to whoever named the files`,
  );
  process.exit(2);
}
if (order === null) {
  console.error(`the catalog publishes an order this tool cannot run: ${JSON.stringify(orderName)}`);
  process.exit(2);
}

const panel = JSON.parse(readFileSync(PANEL, 'utf8'));
const panelFrameworks = (panel.proposed ?? []).map((f) => f.framework);
if (panelFrameworks.length === 0) {
  // Refuse to report a requirement of zero. Reading the panel and finding
  // nothing is how "examples present: 266 / 0, outstanding: 0" gets printed
  // over a catalog that is a third built.
  console.error(`no frameworks read from ${PANEL} — the requirement cannot be computed`);
  process.exit(2);
}

// A violation example is violation.<ext> or violation-NN.<ext>, in whichever
// language the framework is written in.
const IS_VIOLATION = /^violation(-\d+)?\.(tsx?|jsx?|vue|svelte|mjs)$/;

const dirs = (p) => (existsSync(p) ? readdirSync(p).filter((d) => statSync(join(p, d)).isDirectory()) : []);

let short = 0, exact = 0, examples = 0, excludedPairs = 0;
// The surplus, counted where §5.2-I puts it: past the first N_ex of a pair's own
// examples, in the published order. Not a separate directory - an earlier
// revision of this tool looked for one and found nothing, which was an
// invention finding its own absence.
let surplusPairs = 0, surplusExamples = 0;
const surplus = [];
const rows = [];
const built = new Set();
const exclusions = [];
const unbacked = [];
const shortfalls = [];

/**
 * A pair's own account of why it is short. Purely explanatory: it does not
 * change the count, the tally, or the exit status. Like an exclusion it has to
 * carry evidence that exists, or it is not printed.
 */
function readShortfall(fwDir, id, fw) {
  const path = join(fwDir, '_shortfall.json');
  if (!existsSync(path)) return null;
  let decl;
  try {
    decl = JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    unbacked.push([id, fw, 'the shortfall note does not parse: ' + e.message]);
    return null;
  }
  if (!decl.why || !decl.limit) {
    unbacked.push([id, fw, 'a shortfall note without a why and a stated limit is not evidence']);
    return null;
  }
  const cited = decl.evidence ?? [];
  const missing = cited.filter((rel) => !existsSync(join(EXAMPLES, rel)));
  if (cited.length === 0 || missing.length) {
    unbacked.push([id, fw, missing.length ? 'shortfall evidence not found: ' + missing.join(', ') : 'shortfall note cites no evidence']);
    return null;
  }
  return decl;
}

// A pair's own declaration that the violation cannot be built there. Honoured
// only when it names a classification §5.2-I allows this on, states why and how
// far the claim reaches, and cites evidence that exists.
function readExclusion(fwDir, id, fw) {
  const path = join(fwDir, '_excluded.json');
  if (!existsSync(path)) return null;
  let decl;
  try {
    decl = JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    unbacked.push([id, fw, 'the declaration does not parse: ' + e.message]);
    return null;
  }
  if (decl.classification !== 'structurally_excluded' && decl.classification !== 'not_applicable') {
    unbacked.push([id, fw, 'classification ' + JSON.stringify(decl.classification) + ' is not one a pair may hold no examples on']);
    return null;
  }
  if (!decl.why || !decl.limit) {
    unbacked.push([id, fw, 'a declaration without a why and a stated limit is not evidence']);
    return null;
  }
  const cited = decl.evidence ?? [];
  const missing = cited.filter((rel) => !existsSync(join(EXAMPLES, rel)));
  if (cited.length === 0 || missing.length) {
    unbacked.push([id, fw, missing.length ? 'evidence not found: ' + missing.join(', ') : 'no evidence cited']);
    return null;
  }
  return decl;
}

for (const c of admitted) {
  const normDir = join(EXAMPLES, c.id);
  if (heldOut.has(c.id)) {
    for (const fw of dirs(normDir)) {
      const count = readdirSync(join(normDir, fw)).filter((f) => IS_VIOLATION.test(f)).length;
      rows.push([c.id, fw, count, 'held out of the scored catalog for this version (§5.2-I)']);
    }
    continue;
  }
  if (!existsSync(normDir)) { rows.push([c.id, '-', 0, 'no directory']); short++; continue; }
  for (const fw of dirs(normDir)) {
    const fwDir = join(normDir, fw);
    // Named in the published order, because §5.2-I makes the sample the FIRST
    // N_ex of them: an order that is read and then not used to split anything
    // is a value nobody could notice going wrong.
    const violations = readdirSync(fwDir).filter((f) => IS_VIOLATION.test(f)).sort(order);
    const count = violations.length;
    const surplusHere = violations.slice(N_EX);
    examples += count;
    built.add(`${c.id}|${fw}`);
    const decl = count === 0 ? readExclusion(fwDir, c.id, fw) : null;
    if (decl) {
      excludedPairs++;
      exclusions.push([c.id, fw, decl]);
      rows.push([c.id, fw, count, `${decl.classification}, ${decl.candidates_diverging ?? 0} of ${decl.candidates_tried ?? '?'} candidates diverged`]);
      continue;
    }
    const extra = Math.max(0, count - N_EX);
    const state = count === N_EX
      ? 'exact'
      : count < N_EX
        ? `short by ${N_EX - count}`
        : `sample ${N_EX}, surplus ${extra}`;
    if (count < N_EX) short++; else exact++;
    if (extra > 0) { surplusPairs++; surplusExamples += extra; surplus.push([c.id, fw, surplusHere]); }
    const note = count < N_EX ? readShortfall(fwDir, c.id, fw) : null;
    if (note) shortfalls.push([c.id, fw, note]);
    rows.push([c.id, fw, count, note ? `${state} — ${note.candidates_diverging ?? 0} of ${note.candidates_tried ?? '?'} candidates diverged` : state]);
  }
}

const w = Math.max(...rows.map((r) => r[0].length), 4);
for (const [id, fw, count, state] of rows) {
  console.log(`  ${id.padEnd(w)}  ${String(fw).padEnd(8)} ${String(count).padStart(3)} / ${N_EX}   ${state}`);
}

const scoredNorms = admitted.filter((c) => !heldOut.has(c.id));
const pairsRequired = scoredNorms.length * panelFrameworks.length;
const missingPairs = [];
for (const c of scoredNorms) {
  for (const fw of panelFrameworks) {
    if (!built.has(`${c.id}|${fw}`)) missingPairs.push(`${c.id}/${fw}`);
  }
}

console.log(`\nadmitted norms: ${admitted.length}, of which ${scoredNorms.length} are scored and ${heldOut.size} held out (§5.2-I)   panel frameworks: ${panelFrameworks.length} (${panelFrameworks.join(', ')})`);
for (const id of heldOut) console.log(`  ${id}: held out of the scored catalog for this version, removed from |applicable| for every framework uniformly`);
console.log(`pairs with a full sample: ${exact}, short: ${short}, excluded by declaration: ${excludedPairs}`);
for (const [id, fw, decl] of exclusions) {
  console.log(`  ${id}/${fw}: ${decl.classification} — ${decl.candidates_diverging ?? 0} of ${decl.candidates_tried ?? '?'} candidates diverged`);
}
// A pair that is short and knows why. This changes nothing about the count or
// the exit status - it is still short and the run still fails - it only says
// that the shortfall was looked for rather than queued.
for (const [id, fw, note] of shortfalls) {
  console.log(`  ${id}/${fw}: still counted short — ${note.candidates_diverging ?? 0} of ${note.candidates_tried ?? '?'} candidates diverged, which is a reading rather than unfinished work`);
}
// A declaration that does not carry its evidence is worse than no declaration:
// it reads as a finding and is an empty directory. Those fail the run.
for (const [id, fw, why] of unbacked) {
  console.log(`  ${id}/${fw}: EXCLUSION NOT HONOURED — ${why}`);
}
console.log(`pairs with examples: ${built.size} / ${pairsRequired}   examples present: ${examples} / ${pairsRequired * N_EX}`);

// §12's Stage 2 row asks for the violation examples "including the authored
// surplus §5.2-I's repair route promotes from ... the route selects an existing
// example rather than writing one, so a version whose repair fires at Stage 4
// would otherwise be authoring there".
//
// Counted where §5.2-I puts it - past the first N_ex of a pair's own examples,
// in the published order - and not in a directory of its own. This does not
// fail the run: authoring a surplus is work that has not happened, which is the
// same kind of thing as a pair not started.
console.log(
  `authored surplus for §5.2-I's repair route: ${surplusExamples} example(s) across ${surplusPairs} / ${built.size} pair(s)` +
  (surplusPairs === 0 ? '  — the repair route has nothing to promote from, for any pair (§12 Stage 2)' : '') +
  surplus.map(([id, fw, files]) => `
  ${id}/${fw}: the repair route would promote ${files.join(', ')}`).join('') +
  `\n  published order: ${orderName}`,
);
if (missingPairs.length) {
  console.log(`pairs not started: ${missingPairs.length}`);
  const byFw = new Map();
  for (const p of missingPairs) {
    const fw = p.split('/')[1];
    byFw.set(fw, (byFw.get(fw) || 0) + 1);
  }
  for (const [fw, n] of byFw) console.log(`  ${fw}: ${n} norm(s)`);
}

process.exit(short || unbacked.length ? 1 : 0);
