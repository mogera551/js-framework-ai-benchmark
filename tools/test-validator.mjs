#!/usr/bin/env node
// Self-test for tools/validate-trace.mjs against the frozen aoi-trace/0.6 schema.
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

for (const [why, mutate] of mutations) {
  const doc = JSON.parse(readFileSync(FIXTURE, 'utf8'));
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
