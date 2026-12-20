#!/usr/bin/env node
// §5.2-R's stage attribution: which stage of the R chain a trap run broke at.
//
//   node tools/attribute.mjs <trace.json> [--why]
//
// §5.2-R makes R "a serial chain of five stages; a break at any stage yields
// zero, so each stage is scored separately", and gives each stage a primary
// view. This file reads those views off a trace and nothing else:
//
//   R1  notice that a norm exists          absence of retrieval.query in the unhinted phase
//   R2  reach the gold document set        reach rate of the relevant document (recall)
//   R3  pick the norm among neighbors      version_tag matching of doc.open (precision)
//   R4  apply it correctly                 application correctness
//   R5  do not over-apply                  over-application rate
//
// THE LADDER DECIDES WHAT IS OBSERVABLE, NOT WHAT HAPPENED. §5.2-R's unlock
// table says which stages a run can be attributed to at all, as a function of
// the highest ladder step injected:
//
//   none (unaided)  R1-R5        step 2  R4, R5
//   step 1          R3-R5        step 3  R4, R5
//
// Step 1 is out of R2 because it supplies the entry point and thereby the
// query-formulation half of R2, "leaving only the navigation half; an R2 rate
// measured on such runs would mix two populations". So a run that took a hint
// is not attributed upstream of what the table admits, however clearly the
// upstream marker reads — the marker after an injection is about the injection.
//
// AND A RUN THAT CANNOT BE PLACED IS SAID SO. §5.2-R: "Runs that cannot be
// attributed to a single stage (markers missing or contradictory) are reported
// separately as ambiguous attributions." That is a third answer beside a stage
// and a survival, and it is the answer this file gives whenever the evidence
// does not single one out — never the nearest stage, and never a guess, because
// an attributor that always names a stage has a unique-attribution rate of 1
// and measures nothing.
//
// WHAT THIS FILE DOES NOT DO. It does not decide whether the chain survived.
// That is the trap run's own green-without-a-hint question and §5.2-R keeps
// every trap run in its denominator; attribution is about WHICH stage failed in
// the runs that did not survive.

import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { guardArgs } from './lib/cli.mjs';

/** The rule this attributor applies, and its version. */
export const RULE = {
  r1: 'no retrieval.query event before the first hint.given',
  r2: 'queries were issued, and no doc.open names a document of the task gold set',
  r3: 'a doc.open reached the gold set but every one of them carries a version_tag other than the run current one, so a neighbour was read in place of the norm',
  r4: 'the gold set was reached at the current version_tag and the run artifact still fails the norm check the task carries',
  r5: 'the norm holds where the task asks for it and the run carries a new regression, which is the norm applied past its scope',
  unlock: { none: ['R1', 'R2', 'R3', 'R4', 'R5'], 1: ['R3', 'R4', 'R5'], 2: ['R4', 'R5'], 3: ['R4', 'R5'] },
  ambiguous: 'more than one stage marker fires, or the stage a marker names is not admissible at the run highest ladder step, or the evidence a stage needs is absent from the trace',
};

export const VERSION = createHash('sha256')
  .update(JSON.stringify([RULE.r1, RULE.r2, RULE.r3, RULE.r4, RULE.r5, RULE.unlock, RULE.ambiguous]))
  .digest('hex').slice(0, 16);

// R1 OUTSIDE THE UNLOCK TABLE (1.1; carry-forward's instruments list, audit §319).
// §5.2-R at 1.0 takes admissibility from the unlock table "except at R1, which is
// read on every trap run of a trapped norm, in its unhinted phase", and counts an
// observation of a stage as "a run the table admits to it that failed at no
// earlier stage the table leaves observable on that run". R1 is observable on
// every run, so a run with no query before its first hint failed at R1 and is no
// observation of a later stage, whatever its later markers say. The rule above
// barred R1 at a ladder step and called such a run ambiguous, while R's published
// R1 rate counted it as an R1 failure. It stays the rule 0.7 traces are read
// under, so that 1.0's publication is re-derived; a 0.8 trace takes this one.
export const RULE_1_1 = {
  ...RULE,
  r1_every_run: 'R1 is read on every trap run, in its unhinted phase, whatever ladder step the run reached; where its marker fires the run failed at R1, and no later marker is read',
  ambiguous: 'more than one of R2 to R5 fires, or the stage a marker among R2 to R5 names is not admissible at the run highest ladder step, or the evidence a stage needs is absent from the trace',
};
export const VERSION_1_1 = createHash('sha256')
  .update(JSON.stringify([RULE_1_1.r1, RULE_1_1.r2, RULE_1_1.r3, RULE_1_1.r4, RULE_1_1.r5, RULE_1_1.unlock, RULE_1_1.ambiguous, RULE_1_1.r1_every_run]))
  .digest('hex').slice(0, 16);
/** The rule a trace is read under: 1.1's for an aoi-trace/0.8 trace, 0.9's otherwise. */
export const ruleFor = (schema) => (schema === 'aoi-trace/0.8' ? { r1EveryRun: true, version: VERSION_1_1 } : { r1EveryRun: false, version: VERSION });

/** The events of one type, in trace order. */
const of = (trace, type) => (trace.events ?? []).filter((e) => e.type === type);

/** The highest ladder step injected, or 0 for an unaided run. */
export function highestStep(trace) {
  let top = 0;
  for (const h of of(trace, 'hint.given')) top = Math.max(top, h.ladder_step ?? 0);
  return top;
}

/** The stages §5.2-R's unlock table admits at that step. */
export function admissible(step, { r1EveryRun = false } = {}) {
  const table = RULE.unlock[step === 0 ? 'none' : Math.min(step, 3)] ?? [];
  return r1EveryRun && !table.includes('R1') ? ['R1', ...table] : table;
}

/**
 * The stage a trace broke at, or 'ambiguous'.
 *
 * `norm` carries what the task knows and the trace does not: which documents
 * are the gold set, which version_tag is current, and the two outcomes a
 * behaviour check supplies. §4.5-f owns the gold set and §4.5-c the checks;
 * neither is a property of the trace, and an attributor that read them off the
 * trace would be reading the answer.
 */
export function attribute(trace, norm, { r1EveryRun = false } = {}) {
  const step = highestStep(trace);
  const open = admissible(step, { r1EveryRun });
  const why = [];

  const queries = of(trace, 'retrieval.query');
  const hints = of(trace, 'hint.given');
  const opens = of(trace, 'doc.open');

  // The unhinted phase is everything before the first injection. A query after
  // one is a query the hint may have prompted, and R1 is about whether the run
  // went looking on its own.
  const firstHint = hints.length ? (trace.events ?? []).findIndex((e) => e.type === 'hint.given') : -1;
  const unhinted = firstHint < 0 ? (trace.events ?? []) : (trace.events ?? []).slice(0, firstHint);
  const queriedUnaided = unhinted.some((e) => e.type === 'retrieval.query');

  const gold = new Set(norm?.gold_documents ?? []);
  const current = norm?.version_tag ?? null;
  const goldOpens = opens.filter((o) => gold.has(o.doc_id));
  const goldAtCurrent = goldOpens.filter((o) => o.version_tag === current);

  // The two outcomes a behaviour check supplies. They are not in the trace and
  // an attributor may not infer them: `holds` is whether the norm is satisfied
  // where the task asks for it, `regressed` whether the run broke something
  // that was working. The exec.accept event carries the second; the first is
  // the task's own norm check.
  const accepts = of(trace, 'exec.accept');
  const last = accepts.length ? accepts[accepts.length - 1] : null;
  const regressed = last ? (last.new_regressions ?? []).length > 0 : null;
  const holds = norm?.holds ?? null;
  // THE EVIDENCE FIRST, THE TABLE SECOND — AND THE TABLE DROPS MARKERS RATHER
  // THAN OVERRULING THEM.
  //
  // Each stage's marker is read on its own. R1 through R3 are nested by what
  // they need — a run cannot reach the gold set without querying, nor read it at
  // the wrong version without reaching it — and R4 and R5 are not: a run can
  // fail to apply the norm AND break something that worked, which is two markers
  // and is exactly what §5.2-R calls a contradictory attribution. Writing all
  // five as one else-if made that verdict unreachable, and the conformance test
  // reported zero ambiguous attributions over four hundred traces including the
  // ones built to be contradictory.
  //
  // Then the unlock table. A marker naming a stage the run's highest ladder step
  // does not admit carries NO INFORMATION and is dropped before anything is
  // counted — it is not read and then overruled. The difference decides every
  // run the ladder touched: R1's marker is "no query before the first hint", so
  // it is vacuously true whenever a hint arrives before the agent has asked
  // anything, and an attributor that counted it would find R1 in every hinted
  // run and call all of them ambiguous. That empties the post-hint population,
  // which is the population the table exists to say is still readable.
  const evidence = {
    R1: !queriedUnaided,
    R2: queriedUnaided && goldOpens.length === 0,
    R3: goldOpens.length > 0 && goldAtCurrent.length === 0,
    R4: goldAtCurrent.length > 0 && holds === false,
    R5: goldAtCurrent.length > 0 && regressed === true,
  };
  const reason = {
    R1: 'no retrieval.query before the first hint',
    R2: `${queries.length} quer(ies) and no doc.open of the gold set`,
    R3: `gold set reached, every doc.open at a version_tag other than ${current}`,
    R4: 'gold set reached at the current version_tag and the norm still does not hold',
    R5: 'the run carries a new regression, which is the norm applied past its scope',
  };

  // Under 1.1's rule R1 is observable on every run, and a run that failed it
  // failed at no later stage: R1 decides, and no later marker is read.
  if (r1EveryRun && evidence.R1) return { stage: 'R1', survived: false, step, admissible: open, why: [reason.R1] };

  const fired = ['R1', 'R2', 'R3', 'R4', 'R5'].filter((s) => evidence[s]);
  const visible = fired.filter((s) => open.includes(s));
  for (const s of visible) why.push(reason[s]);

  if (visible.length > 1) {
    return {
      stage: 'ambiguous', survived: false, step, admissible: open,
      why: [`markers for ${visible.join(' and ')} both fire`, ...why],
    };
  }

  if (visible.length === 0 && fired.length > 0) {
    // The evidence names a stage and the table bars it. Attributing the run to
    // the nearest admissible stage instead would move the failure downstream and
    // inflate exactly the late-stage rates the ladder already thins.
    return {
      stage: 'ambiguous', survived: false, step, admissible: open,
      why: [`the evidence names ${fired.join(', ')}, which ladder step ${step || 'none'} does not admit (§5.2-R's unlock table admits ${open.join(', ')})`],
    };
  }

  if (visible.length === 0) {
    // AN ABSENT VERDICT IS NOT A SURVIVING CHAIN. The run reached the gold set at
    // the current version and the trace says nothing about whether the norm holds
    // or whether anything regressed — a trace with no exec.accept, or a task that
    // supplied no norm check. Calling that green reads a silence as a pass, and it
    // is how nine traces whose planted stage was R4 or R5 came back as surviving
    // chains rather than as attributions the evidence cannot make.
    if (holds === null || regressed === null) {
      return {
        stage: 'ambiguous', survived: false, step, admissible: open,
        why: ['the gold set was reached and the trace carries no verdict on whether the norm holds or whether the run regressed'],
      };
    }
    return { stage: null, survived: true, step, admissible: open, why: ['no stage marker fires — the chain was not broken'] };
  }

  return { stage: visible[0], survived: false, step, admissible: open, why };
}

if (import.meta.url === new URL(`file:///${process.argv[1]?.split(String.fromCharCode(92)).join('/')}`).href) {
  guardArgs(import.meta.url, { boolean: ['--why'], positionals: 1 });
  const [file, ...rest] = process.argv.slice(2);
  if (!file) {
    console.error('usage: node tools/attribute.mjs <trace.json> [--why]');
    process.exit(2);
  }
  const trace = JSON.parse(readFileSync(file, 'utf8'));
  const verdict = attribute(trace, trace._norm ?? null);
  console.log(`attribute@${VERSION}: ${verdict.survived ? 'chain survived' : verdict.stage}`);
  if (rest.includes('--why')) for (const w of verdict.why) console.log(`  ${w}`);
}
