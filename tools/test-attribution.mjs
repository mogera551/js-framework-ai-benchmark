#!/usr/bin/env node
// The self-test of tools/attribute.mjs and tools/build-traces.mjs.
//
//   node tools/test-attribution.mjs
//
// tools/check-attribution.mjs measures the attribution criterion over the
// synthetic set, which is the §5.2-R quantity. This file is the other half: it
// asks whether each marker the attributor claims to read actually decides, and
// — the part that matters more — whether the answers it can give are all
// reachable.
//
// THE CONTROL THAT FOUND SOMETHING. The first version of the attributor wrote
// all five stages as one else-if chain, so exactly one marker could ever fire
// and the AMBIGUOUS answer was unreachable. The conformance test reported zero
// ambiguous attributions over four hundred traces, including the ones built to
// be contradictory, and read as a clean pass. Two of the checks below are that
// case: a run whose R4 and R5 markers both fire, and a run whose evidence is
// missing. A verdict an instrument cannot return is not a verdict it withheld.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { attribute, admissible, highestStep, VERSION, RULE, VERSION_1_1, ruleFor } from './attribute.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran++;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures++; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

const NORM = { gold_documents: ['g/one.md'], version_tag: 'v20.3', holds: true };
const trace = (events) => ({ schema: 'aoi-trace/0.6', run: {}, events });
const q = { type: 'retrieval.query', query: 'how' };
const goldNow = { type: 'doc.open', doc_id: 'g/one.md', version_tag: 'v20.3', tokens: 100, scaffold: false };
const goldOld = { type: 'doc.open', doc_id: 'g/one.md', version_tag: 'v16.8', tokens: 100, scaffold: false };
const other = { type: 'doc.open', doc_id: 'x/two.md', version_tag: 'v20.3', tokens: 100, scaffold: false };
const accept = (regs) => ({ type: 'exec.accept', submission_index: 1, core: [{ test_id: 'c-01', passed: false }], new_regressions: regs, green: false });
const hint = (step) => ({ type: 'hint.given', ladder_step: step, kind: 'stall' });

const says = (events, norm, want, why) => {
  const v = attribute(trace(events), norm);
  const got = v.survived ? 'survived' : v.stage;
  check(got === want, `${why} -> ${want}`, `${why} -> expected ${want}, got ${got} (${v.why.join('; ')})`);
};

console.log(`attribute@${VERSION}`);
console.log(`  unlock: none ${RULE.unlock.none.join('')}, 1 ${RULE.unlock[1].join('')}, 2 ${RULE.unlock[2].join('')}, 3 ${RULE.unlock[3].join('')}\n`);

// ---- the five markers, each deciding on its own ----------------------------------
says([accept([])], NORM, 'R1', 'no query at all');
says([q, other, accept([])], NORM, 'R2', 'queried, opened something that is not the gold set');
says([q, goldOld, accept([])], NORM, 'R3', 'reached the gold set at a stale version_tag only');
says([q, goldNow, accept([])], { ...NORM, holds: false }, 'R4', 'read the gold set at the current tag and the norm does not hold');
says([q, goldNow, accept(['r-01'])], NORM, 'R5', 'the norm holds and the run regressed');
says([q, goldNow, accept([])], NORM, 'survived', 'the norm holds and nothing regressed');

// ---- the ambiguous answer, which must be REACHABLE --------------------------------
//
// §5.2-R: "Runs that cannot be attributed to a single stage (markers missing or
// contradictory) are reported separately as ambiguous attributions." Both halves
// of that parenthesis get a check, because the first version of the attributor
// could return the answer for neither.
says([q, goldNow, accept(['r-01'])], { ...NORM, holds: false }, 'ambiguous',
  'CONTRADICTORY: the norm does not hold AND the run regressed, so R4 and R5 both fire');
says([q, goldNow], NORM, 'ambiguous',
  'MISSING: the gold set was read and no exec.accept says what happened');
says([q, goldNow, accept([])], { ...NORM, holds: null }, 'ambiguous',
  'MISSING: no norm check, so R4 cannot be decided either way');

// ---- the unlock table is a bar, not a hint ----------------------------------------
//
// A hint at step 2 leaves only R4 and R5 observable. A run that took one and
// shows an R1 marker is NOT an R1 attribution: the marker after an injection is
// about the injection. Attributing it anyway would move failures downstream and
// inflate the late-stage rates the ladder already thins.
says([hint(2), q, goldNow, accept([])], NORM, 'ambiguous',
  'an R1 marker at ladder step 2, which the unlock table does not admit');
says([hint(1), q, other, accept([])], NORM, 'ambiguous',
  'an R2 marker at ladder step 1 — step 1 supplies the entry point, so R2 would mix two populations');
says([hint(1), q, goldOld, accept([])], NORM, 'R3',
  'an R3 marker at ladder step 1, which the table DOES admit');
says([hint(3), q, goldNow, accept([])], { ...NORM, holds: false }, 'R4',
  'an R4 marker at ladder step 3, which the table admits');

// ---- the unhinted phase is before the FIRST hint ----------------------------------
//
// R1 asks whether the run went looking on its own. A query that arrives after an
// injection is a query the hint may have prompted, so it does not clear R1 —
// and reading the whole trace instead of the unhinted phase would clear it for
// every run the ladder touched.
check(highestStep(trace([hint(1), hint(3), hint(2)])) === 3,
  'the highest step is the maximum over the hints, not the last one');
check(admissible(0).length === 5 && admissible(2).join() === 'R4,R5',
  "the unlock table is read as §5.2-R's table states it");
{
  const v = attribute(trace([hint(1), q, other, accept([])]), NORM);
  check(v.why.join(' ').includes('not observable') || v.stage === 'ambiguous',
    'a query AFTER a hint does not clear R1 by itself');
}

// ---- what it must NOT do ---------------------------------------------------------
//
// An attributor that always names a stage has a unique-attribution rate of 1 and
// measures nothing, so the two answers that are not stages have to be reachable
// on their own evidence — checked above — and a stage must not be named on
// evidence that does not distinguish it.
says([q, goldNow, goldOld, accept([])], { ...NORM, holds: false }, 'R4',
  'a stale open BESIDE a current one is not R3 — the run did read the right page');
says([q, { ...other, doc_id: 'g/one.md', version_tag: 'v20.3' }, accept([])], NORM, 'survived',
  'the gold document under any other spelling is still the gold document');

// ---- the synthetic set is what it says it is --------------------------------------
const keyPath = join(ROOT, 'traces', 'key.json');
if (existsSync(keyPath)) {
  const key = JSON.parse(readFileSync(keyPath, 'utf8'));
  check(key.traces.length === key.n, `the key holds ${key.n} traces, as it declares`);
  check(key.traces.every((k) => !JSON.stringify(k).includes('"stage"')),
    'the key is beside the traces, not inside them');
  const planted = new Set(key.traces.map((k) => k.planted));
  check(['R1', 'R2', 'R3', 'R4', 'R5'].every((s) => planted.has(s)),
    'every stage is planted somewhere in the set');
  const withHints = key.traces.filter((k) => k.ladder_step > 0).length;
  check(withHints > 0, `${withHints} trace(s) took a ladder step, so the unlock bar is exercised`);
  const contradictory = key.traces.filter((k) => k.confounders?.regressed_and_failed).length;
  check(contradictory > 0, `${contradictory} trace(s) carry contradictory markers, so the ambiguous answer is exercised`);
  // THE TRACE ITSELF MUST NOT CARRY THE ANSWER. A generator that wrote the
  // planted stage into the trace would be handing the attributor the key.
  const one = JSON.parse(readFileSync(join(ROOT, 'traces', 'synthetic', `${key.traces[0].id}.json`), 'utf8'));
  const text = JSON.stringify(one);
  check(!/planted|"R[1-5]"/.test(text), 'no trace carries its own planted stage');
} else {
  check(false, 'traces/key.json exists', 'traces/key.json is missing — run node tools/build-traces.mjs');
}

// ---- 1.1's rule: R1 is read on every trap run (§5.2-R at 1.0; audit §319) ----------
{
  const r11 = { r1EveryRun: true };
  const noQueryThenHint = [hint(1), q, other];
  const old = attribute(trace(noQueryThenHint), NORM);
  const now = attribute(trace(noQueryThenHint), NORM, r11);
  check(old.stage === 'ambiguous' && now.stage === 'R1',
    'a run hinted before it searched is an R1 failure under 1.1\'s rule, where 0.9\'s called it ambiguous',
    `0.9: ${old.stage}, 1.1: ${now.stage}`);
  const laterMarker = [hint(2), q, goldNow, accept([])];
  const failsNorm = { ...NORM, holds: false };
  check(attribute(trace(laterMarker), failsNorm).stage === 'R4' && attribute(trace(laterMarker), failsNorm, r11).stage === 'R1',
    'R1 decides under 1.1\'s rule: a run that failed it is no observation of a later stage, whatever R4\'s marker says',
    `0.9: ${attribute(trace(laterMarker), failsNorm).stage}, 1.1: ${attribute(trace(laterMarker), failsNorm, r11).stage}`);
  check(attribute(trace([q, other]), NORM, r11).stage === 'R2' && attribute(trace([q, goldNow, accept(['c-02'])]), { ...NORM, holds: false }, r11).stage === 'ambiguous',
    'control: a run that searched unaided is attributed as before, and R4 with R5 is still ambiguous');
  check(admissible(2, r11).join() === 'R1,R4,R5' && admissible(2).join() === 'R4,R5' && admissible(0, r11).join() === admissible(0).join(),
    'R1 is admissible at every ladder step under 1.1\'s rule, and the table is unchanged otherwise');
  check(VERSION_1_1 !== VERSION && ruleFor('aoi-trace/0.8').r1EveryRun && !ruleFor('aoi-trace/0.7').r1EveryRun,
    'the two rules carry different versions, and a trace takes 1.1\'s rule only at aoi-trace/0.8');
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
