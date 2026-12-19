#!/usr/bin/env node
// Freeze what §12 Stage 4(b) settles: the exclusion set and the weights.
//
//   node tools/freeze-4b.mjs [--version 0.9]
//
// §9-4 lists "the (view, cell) pairs excluded by §7.1's non-degeneracy test" and
// "weights and intra-axis view weights" among the frozen members, and §6.4's
// intra-axis view weights row freezes those weights "with `excluded@v`" at the
// multi-FW slice. This writes the two objects — catalog/excluded-<v>.json and
// catalog/weights-<v>.json — from the read-outs that settled them:
//
//   corpus/slice-<v>.json    the exclusion set and the knots (tools/measure-slice.mjs,
//                            read with --d so D's pair is in it)
//   corpus/d-slice-<v>.json  D's pair (tools/measure-d.mjs)
//   corpus/weights-<v>.json  §7.5's effective-weight norm at that set
//                            (tools/measure-weights.mjs)
//
// IT FREEZES ONLY WHAT IS SETTLED. It refuses a slice whose D pair was not read,
// a weights read-out taken at another exclusion set than the slice's, and a
// norm that does not hold on the weights alone: §7.5 has the view weights
// revised before `excluded@v` freezes in that case, and a revision is a decision
// to make, not one this tool takes.
//
// A FROZEN OBJECT IS NOT REWRITTEN. Where the file exists, the identity is
// recomputed from the read-outs: the same identity leaves the file as it is,
// and a different one is refused — re-reading a read-out is not a licence to
// move a frozen object (tools/lib/frozen-digest.mjs says what the identity is).

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { frozenDigest, excludedIdentity, weightsIdentity } from './lib/frozen-digest.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--version'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};
const refuse = (why) => { console.error(`NOT FROZEN: ${why}`); process.exit(2); };
const VERSION = flag('--version', '0.9');

const rel = (p) => p;
const load = (p) => {
  const abs = join(ROOT, p);
  if (!existsSync(abs)) refuse(`${p} does not exist`);
  const text = readFileSync(abs, 'utf8');
  return { json: JSON.parse(text), source: { path: rel(p), sha256: createHash('sha256').update(text).digest('hex') } };
};
const slice = load(`corpus/slice-${VERSION}.json`);
const dRead = load(`corpus/d-slice-${VERSION}.json`);
const weights = load(`corpus/weights-${VERSION}.json`);

const s = slice.json;
if (s.measured_by !== 'tools/measure-slice.mjs' || s.version !== VERSION) refuse(`corpus/slice-${VERSION}.json is not a measure-slice read-out for ${VERSION}`);
if (s.not_computed?.D) refuse(`corpus/slice-${VERSION}.json has D not computed — read it with --d corpus/d-slice-${VERSION}.json first`);
if (dRead.json.measured_by !== 'tools/measure-d.mjs' || dRead.json.version !== VERSION) refuse(`corpus/d-slice-${VERSION}.json is not a measure-d read-out for ${VERSION}`);
const wj = weights.json;
if (wj.measured_by !== 'tools/measure-weights.mjs' || wj.version !== VERSION) refuse(`corpus/weights-${VERSION}.json is not a measure-weights read-out for ${VERSION}`);
const settled = s.exclusion_set?.settled ?? [];
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
if (!same(wj.exclusion_set?.pairs ?? [], settled)) refuse('the weights read-out was taken at another exclusion set than the slice\'s settled one — re-run tools/measure-weights.mjs');
if (wj.verdict?.state !== 'holds') refuse(`§7.5's norm does not hold on the weights alone (${wj.verdict?.state}: ${wj.verdict?.why}) — the view weights are revised before excluded@v freezes, and that is a decision`);

// ---- the exclusion set ---------------------------------------------------------------
const labelOf = (p) => `${p.view} × ${p.cell} (${(p.conditions ?? [p.condition]).join('+')})`;
const statisticOf = (p) => {
  if (p.view === 'D') return { state: p.state, per_condition: Object.fromEntries(Object.entries(p.per_condition ?? {}).map(([c, v]) => [c, v.test])), reading_whole_tree: p.reading_whole_tree ?? null, from: p.from ?? null };
  if (p.settled_reading) {
    const r = p.settled_reading === 'provisional' ? p.at_provisional_knots : p.at_rederived_knots;
    return { reading: p.settled_reading, knots: r?.knots ?? null, ...(r?.test ?? { state: r?.state ?? null }), values: r?.values ?? null };
  }
  return { ...p.test, values: p.values ?? null };
};
const pairs = (s.pairs ?? []).map((p) => ({ view: p.view, cell: p.cell, conditions: p.conditions ?? [p.condition], label: labelOf(p), statistic: statisticOf(p) }));
const missing = settled.filter((l) => !pairs.some((p) => p.label === l));
if (missing.length) refuse(`the settled set names pair(s) the slice did not run: ${missing.join('; ')}`);
const excludedPairs = pairs.filter((p) => settled.includes(p.label));
const keptPairs = pairs.filter((p) => !settled.includes(p.label));

const excludedFile = {
  _what: `§9-4's member "the (view, cell) pairs excluded by §7.1's non-degeneracy test", frozen for ${VERSION} at §12 Stage 4(b)'s settlement. excluded@v is the digest of its identity (version, the excluded pairs, the knots the set was settled at; tools/lib/frozen-digest.mjs). Every (view, cell) pair not listed under excluded keeps its weight: those the slice ran and kept are listed under kept, with the state that kept them, and those the slice does not run keep theirs by §12 ("a pair the slice does not run having no ŝ at this stage at all, and those pairs keep their weight").`,
  version: VERSION,
  excluded: excludedPairs.map(({ view, cell, conditions, statistic }) => ({ view, cell, conditions, statistic })),
  kept: keptPairs.map(({ view, cell, conditions, statistic }) => ({ view, cell, conditions, statistic })),
  knots: s.settled_knots,
  registered: s.registered ?? null,
  settled_by: ['audit §243 (the set at the version\'s reading of the knots)', 'audit §245–§246 (D\'s pair, from the arm that keeps artifacts, read with the judge in force)', 'audit §247 (§7.5\'s norm at this set)'],
  sources: { slice: slice.source, d: dRead.source, judge: dRead.json.judge ?? null },
};
excludedFile.digest = frozenDigest(excludedIdentity(excludedFile));

// ---- the weights ---------------------------------------------------------------------
const reg = wj.registered;
const version = wj.readings?.version;
const weightsFile = {
  _what: `§9-4's member "weights and intra-axis view weights", frozen for ${VERSION} with excluded@v (§6.4's intra-axis view weights row). weights@v is the digest of its identity (version, §7.1's axis weights, §6.4's view weights; tools/lib/frozen-digest.mjs). The view weights are the registered fractions, re-registered unchanged at the slice: §7.5's effective-weight norm holds at the settled exclusion set on them, so no revision was made. The weights a view carries once the exclusions are applied follow from §7.1's rules and are recorded under after_exclusions as a reading, not as registered values.`,
  version: VERSION,
  axis: reg.axis,
  views: reg.views,
  constraint: 'w_I > w_R (§7.1)',
  re_registration: { state: 'unchanged', why: wj.verdict.why },
  checked_at: { excluded: excludedFile.digest, e_cap: reg.e_cap, reading: { X: version?.X ?? [], highest: version?.weights_alone?.highest ?? null } },
  after_exclusions: version?.per_framework?.[0]?.views ?? null,
  sources: { weights: weights.source },
};
weightsFile.digest = frozenDigest(weightsIdentity(weightsFile));

// ---- write, or leave, or refuse ---------------------------------------------------------
const outcomes = [];
for (const [path, file, identity] of [
  [`catalog/excluded-${VERSION}.json`, excludedFile, excludedIdentity],
  [`catalog/weights-${VERSION}.json`, weightsFile, weightsIdentity],
]) {
  const abs = join(ROOT, path);
  if (existsSync(abs)) {
    const held = JSON.parse(readFileSync(abs, 'utf8'));
    const heldDigest = frozenDigest(identity(held));
    if (heldDigest !== file.digest) refuse(`${path} is frozen at ${heldDigest} and the read-outs now give ${file.digest} — a frozen object is not rewritten`);
    outcomes.push(`${path} already frozen at ${heldDigest}; left as it is`);
    continue;
  }
  file.frozen_at_utc = new Date().toISOString();
  writeFileSync(abs, JSON.stringify(file, null, 2) + LF);
  outcomes.push(`${path} frozen at ${file.digest}`);
}

console.log(`§12 Stage 4(b) settlement for ${VERSION}`);
console.log(`  excluded@${excludedFile.digest}: ${excludedPairs.length} pair(s) excluded, ${keptPairs.length} kept of the ${pairs.length} the slice ran; knots ${Object.entries(excludedFile.knots).map(([k, v]) => `${k} ${v.x_floor}/${v.x_cap} (${v.reading})`).join(', ')}`);
console.log(`  weights@${weightsFile.digest}: view weights unchanged — ${wj.verdict.why}`);
for (const o of outcomes) console.log(`  ${o}`);
