#!/usr/bin/env node
// Self-test for tools/validate-trace.mjs against the frozen trace schemas,
// aoi-trace/0.6 and aoi-trace/0.7, and 1.1's aoi-trace/0.8 (audit §300).
//
// The fixture must validate, and each mutation below must be rejected. Every
// mutation names the clause it violates, so a failure here says which rule the
// validator stopped enforcing.
//
//   node tools/test-validator.mjs

import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const VALIDATOR = join(HERE, 'validate-trace.mjs');
const FIXTURE = join(HERE, 'fixtures', 'trace-valid.json');
const work = mkdtempSync(join(tmpdir(), 'aoi-trace-test-'));

const run = (file) => spawnSync(process.execPath, [VALIDATOR, file], { encoding: 'utf8' });

const find = (doc, type) => doc.events.find((e) => e.type === type);

const mutations = [
  ['§2.2: type must be one of the table\'s names', (d) => { d.events[0].type = 'retrieval.fetch'; }],
  ['§2.2: no field the schema does not define', (d) => { d.events[0].ts = '2026-08-23T00:00:00Z'; }],
  ['§2.1: the run header carries no other field', (d) => { d.run.extra = 1; }],
  ['§2.1: components has all ten members', (d) => { delete d.run.components.tokenizer; }],
  ['§2.2: submission_index is 1-based', (d) => { find(d, 'artifact.snapshot').submission_index = 0; }],
  ['§2.2: run.end.status is green / not_green / aborted', (d) => { find(d, 'run.end').status = 'passed'; }],
  ['§2.2: checkpoint kinds are submission / hint / run_end', (d) => { find(d, 'run.end').checkpoints[0].kind = 'submit'; }],
  ['§2.2: a not-applicable verdict is the string not_applicable', (d) => { find(d, 'run.end').gates.boot = 'n/a'; }],
  ['§2.2: answer absent means absent, not null', (d) => { d.events.find((e) => 'answer' in e).answer = null; }],
  ['§2.3: hint.given.kind is stall or idle', (d) => { find(d, 'hint.given').kind = 'timeout'; }],
  ['§3.2: condition.pull is one of the four fidelities', (d) => { d.run.condition.pull = 'dirty'; }],
  ['§3.6: exec.diagnostic.mode is development or production', (d) => { find(d, 'exec.diagnostic').mode = 'debug'; }],
  ['§4.4: inject.seed.kind is one of the four classes', (d) => { find(d, 'inject.seed').kind = 'typo'; }],
  ['§9-1: task.variant is public or held-out', (d) => { d.run.task.variant = 'internal'; }],
  ['§2.1: the schema string names this version', (d) => { d.schema = 'aoi-trace/0.5'; }],
  ['§4.5-e: the structured answer has all three parts', (d) => { delete d.events.find((e) => 'answer' in e).answer.symbols; }],
];

// ONE FIXTURE, TWO VERSIONS. A second fixture file would be a second place to
// keep the run header right, and the two would drift the way §0.4 records of
// every doubled definition. 0.7 is 0.6 plus the knobs the run executed under
// (§2.1), so the 0.7 document is that transformation of the fixture and the
// mutations below are run against it.
const KNOBS = { n_sub: 6, N_stall: 2, N_idle: 10, run_limit: { wall_clock: 60, tokens: 2000000, tool_calls: 600 } };
const to07 = (d) => ({ ...d, schema: 'aoi-trace/0.7', run: { ...d.run, knobs: JSON.parse(JSON.stringify(KNOBS)) } });

const mutations07 = [
  ['§2.1: a 0.7 run header carries the knobs it executed under', (d) => { delete d.run.knobs; }],
  ['§2.1: knobs carries all four registered values', (d) => { delete d.run.knobs.N_idle; }],
  ['§2.1: run_limit carries each of its three ceilings', (d) => { delete d.run.knobs.run_limit.tokens; }],
  ['§2.1: knobs carries no field the schema does not define', (d) => { d.run.knobs.n_ladder = 3; }],
  ['§2.2: stop_reason is run_limit or harness_fault', (d) => { find(d, 'run.end').stop_reason = 'timeout'; }],
  ['§2.2: ceiling names one of run_limit\'s three', (d) => { find(d, 'run.end').stop_reason = 'run_limit'; find(d, 'run.end').ceiling = 'memory'; }],
  ['§2.1: the schema string names this version', (d) => { d.schema = 'aoi-trace/0.9'; }],
];

// 0.8 IS 0.7 PLUS FOUR FIELDS AND THREE EVENT TYPES (audit §300). The 0.8 document
// is the 0.7 one with the required knob and hint field added and one event of each
// new type; a continuous-change stage carries run.series, which is optional.
const to08 = (d) => {
  const x = to07(d);
  x.schema = 'aoi-trace/0.8';
  x.run.knobs.idle_counts = 'unchanging_steps';
  x.events = x.events.map((e) => (e.type === 'hint.given' ? { ...e, wording: 'ladder' } : e));
  const at = x.events.findIndex((e) => e.type === 'artifact.snapshot');
  x.events.splice(at + 1, 0, { type: 'harness.build', submission_index: x.events[at].submission_index, ok: true, diagnostics: [] });
  x.events.unshift({ type: 'model.call', input_tokens: 1200, output_tokens: 300, cache_read_tokens: 0, cache_write_tokens: 900, stop_reason: 'tool_use', attempts: 1 });
  x.events.splice(1, 0, { type: 'agent.rejected', tool: 'run_shell', reason: 'unknown_tool' });
  return x;
};
const SERIES = { id: 's-1', stage: 2, stages: 5, start: 'own', from_tree_hash: 'abc' };

const mutations08 = [
  ['§2.3: a 0.8 knobs names which steps N_idle counts', (d) => { delete d.run.knobs.idle_counts; }],
  ['§2.3: idle_counts is every_step or unchanging_steps', (d) => { d.run.knobs.idle_counts = 'reads'; }],
  ['§2.3: a 0.8 hint.given says whether its text is the ladder\'s or neutral', (d) => { delete find(d, 'hint.given').wording; }],
  ['§2.3: wording is ladder or neutral', (d) => { find(d, 'hint.given').wording = 'gentle'; }],
  ['§2.2: harness.build names the submission it built', (d) => { delete find(d, 'harness.build').submission_index; }],
  ['§2.2: model.call carries the input tokens', (d) => { delete find(d, 'model.call').input_tokens; }],
  ['§2.2: model.call takes at least one attempt', (d) => { find(d, 'model.call').attempts = 0; }],
  ['§2.2: agent.rejected says why', (d) => { find(d, 'agent.rejected').reason = 'slow'; }],
  ['§2.2: stop_reason is run_limit, harness_fault or external', (d) => { find(d, 'run.end').stop_reason = 'timeout'; }],
  ['§2.2: stopped_by names credential, budget or host', (d) => { find(d, 'run.end').stop_reason = 'external'; find(d, 'run.end').stopped_by = 'weather'; }],
  ['§2.1: a series stage is 1-based', (d) => { d.run.series = { ...SERIES, stage: 0 }; }],
  ['§2.1: a series starts from its own tree or the reference', (d) => { d.run.series = { ...SERIES, start: 'previous' }; }],
  ['§2.1: a series carries every field', (d) => { const { from_tree_hash, ...rest } = SERIES; d.run.series = rest; }],
  ['§2.1: the schema string names this version', (d) => { d.schema = 'aoi-trace/0.9'; }],
];

// The 0.7 artifact must refuse what 0.8 adds, as the 0.6 one refuses 0.7's.
const mutations07refuse = [
  ['§12: the 0.7 artifact refuses 0.8\'s harness.build', (d) => { d.events.push({ type: 'harness.build', submission_index: 1, ok: true, diagnostics: [] }); }],
  ['§12: the 0.7 artifact refuses 0.8\'s idle_counts', (d) => { d.run.knobs.idle_counts = 'every_step'; }],
  ['§12: the 0.7 artifact refuses 0.8\'s stop_reason external', (d) => { find(d, 'run.end').stop_reason = 'external'; }],
];

// The 0.6 artifact must refuse what 0.7 adds: a 0.6 trace carrying knobs is
// not a 0.6 trace, which is what "cuts a successor artifact rather than
// editing this one" (§12) has to mean for the older one to keep its meaning.
const mutations06 = [
  ['§12: the 0.6 artifact refuses 0.7\'s knobs', (d) => { d.run.knobs = JSON.parse(JSON.stringify(KNOBS)); }],
  ['§12: the 0.6 artifact refuses 0.7\'s stop_reason', (d) => { find(d, 'run.end').stop_reason = 'run_limit'; }],
];

let failures = 0;
// Counted rather than computed. The total here was an arithmetic expression
// over the mutation list, which is right until a check is added outside the
// loop and then is quietly wrong — tools/test-tasks.mjs printed 36 through a
// run of 37 that way. Every check below prints one line beginning "ok" or
// "FAIL", so the wrapper counts checks by counting those.
let ran = 0;
{
  const printed = console.log;
  console.log = (...a) => {
    if (/^(ok|FAIL)\b/.test(String(a[0]))) ran++;
    printed(...a);
  };
}


const base = run(FIXTURE);
if (base.status === 0) {
  console.log('ok    the fixture validates');
} else {
  failures++;
  console.log('FAIL  the fixture does not validate\n' + base.stdout + base.stderr);
}

const base07 = join(work, 'fixture-0.7.json');
writeFileSync(base07, JSON.stringify(to07(JSON.parse(readFileSync(FIXTURE, 'utf8')))));
const base7 = run(base07);
if (base7.status === 0) {
  console.log('ok    the same fixture, carried to 0.7 with its knobs, validates against the 0.7 artifact');
} else {
  failures++;
  console.log('FAIL  the 0.7 document does not validate\n' + base7.stdout + base7.stderr);
}

const base08 = join(work, 'fixture-0.8.json');
writeFileSync(base08, JSON.stringify(to08(JSON.parse(readFileSync(FIXTURE, 'utf8')))));
const base8 = run(base08);
if (base8.status === 0) {
  console.log('ok    the fixture carried to 0.8, with one event of each new type, validates against the 0.8 artifact');
} else {
  failures++;
  console.log('FAIL  the 0.8 document does not validate\n' + base8.stdout + base8.stderr);
}
{
  const d = to08(JSON.parse(readFileSync(FIXTURE, 'utf8')));
  d.run.series = { ...SERIES };
  const end = find(d, 'run.end');
  end.stop_reason = 'external';
  end.stopped_by = 'budget';
  const file = join(work, 'fixture-0.8-series.json');
  writeFileSync(file, JSON.stringify(d));
  const r = run(file);
  if (r.status === 0) console.log('ok    a 0.8 series stage stopped from outside validates');
  else { failures++; console.log('FAIL  a 0.8 series stage does not validate\n' + r.stdout + r.stderr); }
}

const cases = [
  ...mutations.map(([why, mutate]) => [why, mutate, (d) => d]),
  ...mutations06.map(([why, mutate]) => [why, mutate, (d) => d]),
  ...mutations07.map(([why, mutate]) => [why, mutate, to07]),
  ...mutations07refuse.map(([why, mutate]) => [why, mutate, to07]),
  ...mutations08.map(([why, mutate]) => [why, mutate, to08]),
];
for (const [why, mutate, carry] of cases) {
  const doc = carry(JSON.parse(readFileSync(FIXTURE, 'utf8')));
  mutate(doc);
  const file = join(work, 'case.json');
  writeFileSync(file, JSON.stringify(doc));
  const r = run(file);
  if (r.status === 1) {
    console.log(`ok    rejected — ${why}`);
  } else {
    failures++;
    console.log(`FAIL  accepted (status ${r.status}) — ${why}`);
  }
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
