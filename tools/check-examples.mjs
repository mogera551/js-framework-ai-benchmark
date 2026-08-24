#!/usr/bin/env node
// Count what catalog/examples actually holds against what §5.2-I requires, and
// say what is missing.
//
// §5.2-I: both layers ship exactly N_ex violation examples per norm - exact and
// not a floor, because the all-flag rule certifies sensitivity through
// sens_min^N_ex. N_ex is 14 (§6.4). Admission needs one; the catalog needs all
// of them, and it needs them per (norm, framework) pair, because that is the
// grain §5.2-I classifies at.
//
//   node tools/check-examples.mjs [--n-ex 14]
//
// Exit status: 0 when every pair that has any examples has exactly N_ex or is
// declared excluded with evidence, 1 when any is short, over, or declares an
// exclusion it cannot back, 2 on usage error.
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

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const EXAMPLES = join(ROOT, 'catalog', 'examples');
const ADMISSION = join(ROOT, 'catalog', 'admission.json');
const PANEL = join(ROOT, 'catalog', 'panel.proposed.json');
const CLASSIFICATION = join(ROOT, 'catalog', 'classification.json');

const argv = process.argv.slice(2);
const nIdx = argv.indexOf('--n-ex');
const N_EX = nIdx === -1 ? 14 : Number(argv[nIdx + 1]);
if (!Number.isInteger(N_EX) || N_EX < 1) {
  console.error('--n-ex must be a positive integer (§6.4 registers it as 14)');
  process.exit(2);
}

const admission = JSON.parse(readFileSync(ADMISSION, 'utf8'));
const admitted = admission.candidates.filter((c) => c.status === 'admitted');

// §5.2-I's defective-core-example branch: a norm left with fewer than N_ex
// valid examples, and with no authored surplus to repair it, is held out of the
// scored catalog for the version and removed from |applicable| for every
// framework uniformly. Such a norm is not short — it is out — and reporting it
// as a debt would send a reader to author examples the specification has
// already decided not to score. The hold-out is recorded in the classification,
// which is where the removal takes effect, and read from there rather than
// listed here.
let heldOut = new Set();
try {
  const classification = JSON.parse(readFileSync(CLASSIFICATION, 'utf8'));
  heldOut = new Set((classification.held_out?.norms ?? []).map((n) => n.norm_id));
} catch { /* no classification yet: nothing is held out */ }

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

let short = 0, over = 0, exact = 0, examples = 0, excludedPairs = 0;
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
    const count = readdirSync(fwDir).filter((f) => IS_VIOLATION.test(f)).length;
    examples += count;
    built.add(`${c.id}|${fw}`);
    const decl = count === 0 ? readExclusion(fwDir, c.id, fw) : null;
    if (decl) {
      excludedPairs++;
      exclusions.push([c.id, fw, decl]);
      rows.push([c.id, fw, count, `${decl.classification}, ${decl.candidates_diverging ?? 0} of ${decl.candidates_tried ?? '?'} candidates diverged`]);
      continue;
    }
    const state = count === N_EX ? 'exact' : count < N_EX ? `short by ${N_EX - count}` : `over by ${count - N_EX}`;
    if (count === N_EX) exact++; else if (count < N_EX) short++; else over++;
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
console.log(`example sets exact: ${exact}, short: ${short}, over: ${over}, excluded by declaration: ${excludedPairs}`);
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
// would otherwise be authoring there". The N_ex set is exact and the surplus is
// a reserve beside it, so it is counted from a _surplus/ directory per pair and
// never from the set itself.
//
// This does not fail the run: the surplus is authoring that has not happened,
// which is the same kind of thing as a pair not started. It is printed because
// the consequence is precise and was already met once — §127.3 found the
// repair route had nothing to promote from for the norm it held out, and that
// was read there as a fact about one norm when it is the state of every pair.
{
  let withSurplus = 0, surplusFiles = 0;
  for (const key of built) {
    const [id, fw] = key.split('|');
    const dir = join(EXAMPLES, id, fw, '_surplus');
    if (!existsSync(dir)) continue;
    const n = readdirSync(dir).filter((f) => IS_VIOLATION.test(f)).length;
    if (n > 0) { withSurplus++; surplusFiles += n; }
  }
  console.log(
    `authored surplus for §5.2-I's repair route: ${surplusFiles} example(s) across ${withSurplus} / ${built.size} pair(s)` +
    (withSurplus === 0 ? '  — the repair route has nothing to promote from, for any pair (§12 Stage 2)' : ''),
  );
}
if (missingPairs.length) {
  console.log(`pairs not started: ${missingPairs.length}`);
  const byFw = new Map();
  for (const p of missingPairs) {
    const fw = p.split('/')[1];
    byFw.set(fw, (byFw.get(fw) || 0) + 1);
  }
  for (const [fw, n] of byFw) console.log(`  ${fw}: ${n} norm(s)`);
}

process.exit(short || over || unbacked.length ? 1 : 0);
