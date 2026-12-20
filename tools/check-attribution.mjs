#!/usr/bin/env node
// §5.2-R's attribution criterion, the (i) of its acceptance criteria.
//
//   node tools/check-attribution.mjs [--rule 1.1|0.9] [--json]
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
// WHAT "UNIQUE ATTRIBUTION" IS READ AS. §5.2-R states it at 0.7: the rate is
// agreement with what the sample planted, over the traces the unlock table
// leaves attributable. A trace whose markers are present counts when the
// attributor returns its planted stage; a trace planted with a missing or a
// contradictory marker — the causes §5.2-R names for an ambiguous attribution,
// which §6.4's floors guarantee the sample carries — counts when it returns
// `ambiguous`; a stage for the latter, or `ambiguous` for the former, is a
// misattribution. What each trace expects is the shared rule of
// tools/a-uniq-sample.mjs, written into the key by the generator and
// recomputed here, and a key that disagrees with the rule is refused.
//
// TWO READINGS THIS FILE HELD BEFORE, AND WHY NEITHER STANDS. The literal one —
// the share of traces placed at exactly one stage — is satisfied by an
// attributor that answers R1 to everything; it is still computed and published
// as a diagnostic. The one this file took until 0.7's Stage 3 — placed at the
// planted stage, over every scored trace — counted a correct `ambiguous` as a
// failure, so once §6.4 floored the ambiguous share at a tenth of N_syn the
// rate was capped at nine in ten by registration alone, and 0.6's own sample
// showed it: a perfect attributor, zero traces at a wrong stage, and a bound
// of 89.23% against 0.90 (audit §194).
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
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { attribute, admissible, VERSION, VERSION_1_1, RULE, RULE_1_1 } from './attribute.mjs';
import { A_UNIQ, N_SYN, floorCounts, shortfalls, expectedAttribution } from './a-uniq-sample.mjs';
// The estimator §6.4 names, from its one definition site (§0.4).
import { lowerLimitExact } from './clopper-pearson.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--version', '--key', '--dir', '--rule'], boolean: ['--json'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);

// A_UNIQ and N_SYN are §6.4's and live in tools/a-uniq-sample.mjs, beside the
// floors 0.7 registered with them, so this file and the generator that builds
// the sample read one definition and neither carries a digit (§0.4).


const flag = (name, fallback) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback; };
// The sample is the version's (tools/build-traces.mjs): 0.6's under
// traces/synthetic with traces/key.json, later versions under their own paths.
const SAMPLE_VERSION = String(flag('--version', '0.7'));
const keyPath = resolve(ROOT, flag('--key', SAMPLE_VERSION === '0.6' ? 'traces/key.json' : `traces/key-${SAMPLE_VERSION}.json`));
const dir = resolve(ROOT, flag('--dir', SAMPLE_VERSION === '0.6' ? 'traces/synthetic' : `traces/synthetic-${SAMPLE_VERSION}`));
if (!existsSync(keyPath)) {
  console.error(`no ${keyPath.slice(ROOT.length + 1)}. Run: node tools/build-traces.mjs --version ${SAMPLE_VERSION}`);
  process.exit(2);
}
const key = JSON.parse(readFileSync(keyPath, 'utf8'));
// THE RULE THE ATTRIBUTOR IS HELD TO (audit §319). 0.9's bars R1 at a ladder step;
// 1.1's reads R1 on every run (§5.2-R at 1.0), so a planted R1 is never masked.
// The key's expected answers are the same under both: the generator plants no
// R1 trace with markers of a later stage, and the key is still checked against
// the rule it was written under.
const RULE_NAME = String(flag('--rule', '1.1'));
if (!['0.9', '1.1'].includes(RULE_NAME)) { console.error(`--rule is 0.9 or 1.1, not ${RULE_NAME}`); process.exit(2); }
const r1EveryRun = RULE_NAME === '1.1';
const ATTRIBUTOR = r1EveryRun ? VERSION_1_1 : VERSION;
// THE SAMPLE IS CHECKED AGAINST THE FLOORS BEFORE THE CRITERION IS TAKEN ON IT
// (§6.4's a_uniq row, (iv), 0.7). The counts are recounted from the key rather
// than read off the field the generator wrote, so a key edited by hand is
// caught — and a 0.6 sample, built before the floors were registered, is
// measured against them too and says where it stands.
const confounded = {};
for (const k of key.traces) for (const [c, on] of Object.entries(k.confounders ?? {})) if (on) confounded[c] = (confounded[c] ?? 0) + 1;
const floorShort = shortfalls(confounded, key.traces.length);

const rows = [];
const keyDisagrees = [];
for (const k of key.traces) {
  const file = join(dir, `${k.id}.json`);
  if (!existsSync(file)) continue;
  const trace = JSON.parse(readFileSync(file, 'utf8'));
  const verdict = attribute(trace, k.norm, { r1EveryRun });
  const open = admissible(k.ladder_step, { r1EveryRun });
  const expect = expectedAttribution(k.planted, k.confounders ?? {});
  if ('expected' in k && k.expected !== expect.expected) keyDisagrees.push(`${k.id}: key says ${k.expected}, the rule says ${expect.expected}`);
  rows.push({
    id: k.id,
    planted: k.planted,
    expected: expect.expected,
    expected_why: expect.why,
    got: verdict.survived ? 'survived' : verdict.stage,
    step: k.ladder_step,
    masked: k.planted !== 'survived' && !open.includes(k.planted),
    why: verdict.why,
  });
}
// A KEY THAT DISAGREES WITH THE RULE IS NOT MEASURED AGAINST. The generator
// writes the expected answer and this file recomputes it; a key edited by hand
// to expect what the attributor happens to return would pass any attributor.
if (keyDisagrees.length) {
  console.error(`REFUSED: ${keyDisagrees.length} key entr${keyDisagrees.length === 1 ? 'y' : 'ies'} expect an answer the shared rule (tools/a-uniq-sample.mjs) does not give:`);
  for (const d of keyDisagrees.slice(0, 5)) console.error(`  ${d}`);
  process.exit(2);
}

const scored = rows.filter((r) => r.planted !== 'survived' && !r.masked);
const masked = rows.filter((r) => r.masked);
const survived = rows.filter((r) => r.planted === 'survived');

// THE READING §5.2-R STATES AT 0.7, applied per trace: correct is `got ===
// expected`, and a miss is one of four kinds, kept apart because they say
// different things about the attributor.
const plantedAmbiguous = scored.filter((r) => r.expected === 'ambiguous');
const plantedStage = scored.filter((r) => r.expected !== 'ambiguous');
const correct = scored.filter((r) => r.got === r.expected);
const correctStage = correct.filter((r) => r.expected !== 'ambiguous');
const correctAmbiguous = correct.filter((r) => r.expected === 'ambiguous');
const wrongStage = plantedStage.filter((r) => r.got !== 'ambiguous' && r.got !== 'survived' && r.got !== r.expected);
const ambiguousOnAttributable = plantedStage.filter((r) => r.got === 'ambiguous');
const stageOnAmbiguous = plantedAmbiguous.filter((r) => r.got !== 'ambiguous' && r.got !== 'survived');
const calledSurvived = scored.filter((r) => r.got === 'survived');
const unique = scored.filter((r) => r.got !== 'ambiguous' && r.got !== 'survived');

const rate = scored.length ? correct.length / scored.length : 0;
const literal = scored.length ? unique.length / scored.length : 0;
const bound = lowerLimitExact(correct.length, scored.length);
const literalBound = lowerLimitExact(unique.length, scored.length);

console.log(`attribute@${ATTRIBUTOR} (rule ${RULE_NAME})  over ${rows.length} synthetic trace(s), N_syn = ${N_SYN} (§6.4)`);
console.log(`${LF}the sample against §6.4's floors (0.7): ` + Object.entries(floorCounts(key.traces.length)).map(([c, min]) => `${c} ${confounded[c] ?? 0} (floor ${min})`).join(', '));
if (floorShort.length) {
  console.log('  UNDER A FLOOR — not the sample the row registers, and the criterion is not taken on it:');
  for (const s of floorShort) console.log(`    ${s}`);
}
console.log(`${LF}the sample the criterion is read on:`);
console.log(`  ${scored.length} scored — a planted stage the run's ladder step still admits`);
console.log(`  ${masked.length} masked — §5.2-R's unlock table bars the planted stage at the step injected`);
console.log(`  ${survived.length} survived — no stage to attribute`);

console.log(`${LF}agreement with what the sample planted (§5.2-R at 0.7): ${correct.length}/${scored.length} = ${(rate * 100).toFixed(2)}%`);
console.log(`  of which ${correctStage.length} at the planted stage and ${correctAmbiguous.length} ambiguous where the sample planted ambiguity`);
console.log(`  one-sided 95% Clopper-Pearson lower bound ${(bound * 100).toFixed(2)}%   a_uniq = ${(A_UNIQ * 100).toFixed(0)}%  ${bound >= A_UNIQ ? 'CLEARS' : 'does NOT clear'}`);
console.log(`unique alone (the literal reading): ${unique.length}/${scored.length} = ${(literal * 100).toFixed(2)}%, bound ${(literalBound * 100).toFixed(2)}%`);

console.log(`${LF}what the sample planted, and how the attributor answered:`);
console.log(`  ${plantedStage.length} attributable — ${correctStage.length} at the planted stage, ${wrongStage.length} at a DIFFERENT stage, ${ambiguousOnAttributable.length} called ambiguous, ${calledSurvived.filter((r) => r.expected !== 'ambiguous').length} called a surviving chain`);
console.log(`  ${plantedAmbiguous.length} planted ambiguous — ${correctAmbiguous.length} called ambiguous, ${stageOnAmbiguous.length} placed at a stage, ${calledSurvived.filter((r) => r.expected === 'ambiguous').length} called a surviving chain`);
{
  const byCause = new Map();
  for (const r of plantedAmbiguous) byCause.set(r.expected_why, (byCause.get(r.expected_why) ?? 0) + 1);
  for (const [cause, c] of [...byCause].sort()) console.log(`    ${String(c).padStart(3)}  planted ambiguous because ${cause}`);
}

const misses = scored.filter((r) => r.got !== r.expected);
if (misses.length) {
  console.log(`${LF}the ones it got wrong, by what was expected and what it said:`);
  const tally = new Map();
  for (const r of misses) {
    const k2 = `${r.expected} -> ${r.got}`;
    tally.set(k2, (tally.get(k2) ?? 0) + 1);
  }
  for (const [k2, c] of [...tally].sort()) console.log(`  ${k2.padEnd(26)} ${c}`);
}
// THE TWO HALVES OF THE RULE, READ APART. The rate is one number over both,
// and a version could clear it by being perfect on the attributable traces
// and blind on the ambiguous ones, or the reverse, while the floors only
// guarantee that both kinds are in the sample. So each half's own rate is
// published beside the pooled one — a diagnostic, not a second criterion.
{
  const half = (name, xs, ok) => console.log(`  ${name}: ${ok}/${xs.length} = ${xs.length ? ((ok / xs.length) * 100).toFixed(2) : '—'}%`);
  console.log(`${LF}each half of §5.2-R's rule on its own:`);
  half('placing the stage where the markers are present', plantedStage, correctStage.length);
  half('refusing to place one where the sample planted ambiguity', plantedAmbiguous, correctAmbiguous.length);
  console.log('  the floors §6.4 registers (0.7) guarantee the second half is exercised; before them a generator could');
  console.log('  plant no ambiguity at all and the criterion would not have noticed.');
}


console.log(`${LF}what this test is not, and the ground:`);
console.log('  The traces are AUTHORED, not observed (tools/build-traces.mjs), which is the artifact §6.4 names');
console.log('  as the source for this row — Stage 4 from synthesized or authored artifacts. So the rate says the');
console.log('  attributor reads §5.2-R s markers the way §5.2-R states them, on runs built to that statement. It');
console.log('  is not evidence that a real agent trace carries those markers, and no synthesized sample can be.');
console.log('  The confounder shares the generator plants are published in traces/key.json: the rate is a function');
console.log('  of them, and a generator that planted none would report a number about nothing.');
console.log(`  "Unique attribution" is read as §5.2-R states it at 0.7 — agreement with what the sample planted; the literal reading is published beside it.`);

if (args.includes('--json')) {
  process.stdout.write(JSON.stringify({
    attributor: { version: ATTRIBUTOR, rule_version: RULE_NAME, rule: r1EveryRun ? RULE_1_1 : RULE },
    a_uniq: A_UNIQ, n_syn: N_SYN,
    sample: { total: rows.length, scored: scored.length, masked: masked.length, survived: survived.length },
    sample_floors: { counts: confounded, floors: floorCounts(key.traces.length), shortfalls: floorShort, version: SAMPLE_VERSION, draw: key.draw ?? null },
    reading: '§5.2-R at 0.7: agreement with what the sample planted, over the scored traces, the traces planted ambiguous included',
    agreement: { count: correct.length, rate, lower_bound_95_clopper_pearson: bound, clears_a_uniq: bound >= A_UNIQ },
    by_kind: {
      planted_stage: plantedStage.length, correct_stage: correctStage.length, wrong_stage: wrongStage.length, ambiguous_on_attributable: ambiguousOnAttributable.length,
      planted_ambiguous: plantedAmbiguous.length, correct_ambiguous: correctAmbiguous.length, stage_on_ambiguous: stageOnAmbiguous.length,
      called_survived: calledSurvived.length,
    },
    unique_alone: { count: unique.length, rate: literal, lower_bound_95_clopper_pearson: literalBound },
    misses: misses.map((r) => ({ id: r.id, planted: r.planted, expected: r.expected, got: r.got, step: r.step, why: r.why })),
  }, null, 2) + LF);
}

// The exit code says whether the criterion is met at the registered threshold.
// 2 says no verdict was taken — the sample is under a floor. 0 and 1 are the
// criterion's verdict on a sample the row registers.
process.exit(floorShort.length ? 2 : bound >= A_UNIQ ? 0 : 1);
