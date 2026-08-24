#!/usr/bin/env node
// Self-test for tools/check-injections.mjs and schema/aoi-injections-0.6.schema.json.
//
//   node tools/test-injections.mjs

import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const SCHEMA = join(HERE, '..', 'schema', 'aoi-injections-0.6.schema.json');
const STRUCT = join(HERE, 'validate-trace.mjs');
const CROSS = join(HERE, 'check-injections.mjs');
const FIXTURE = join(HERE, 'fixtures', 'injections-minimal.json');
const work = mkdtempSync(join(tmpdir(), 'aoi-inject-test-'));

const structure = (f) => spawnSync(process.execPath, [STRUCT, '--schema', SCHEMA, f], { encoding: 'utf8' });
const cross = (f) => spawnSync(process.execPath, [CROSS, f], { encoding: 'utf8' });
const at = (d, id) => d.injections.find((i) => i.inject_id === id);

const mutations = [
  ['§4.4: kind is one of the four classes', (d) => { at(d, 'i-01').kind = 'typo'; }],
  ['§4.4: the record fixes a file', (d) => { delete at(d, 'i-02').file; }],
  ['§4.4: the record fixes a span', (d) => { delete at(d, 'i-03').line_end; }],
  ['§4.4: line numbers are 1-based', (d) => { at(d, 'i-02').line_start = 0; }],
  ['§4.4: the span runs forward', (d) => { at(d, 'i-01').line_end = 40; }],
  ['§2.2: one verdict per injected error', (d) => { at(d, 'i-04').inject_id = 'i-01'; }],
  ['§4.4: spans in one file are disjoint', (d) => { at(d, 'i-02').line_start = 43; at(d, 'i-02').line_end = 43; }],
  ['the record set names its task', (d) => { delete d.task; }],
  ['the schema string names this version', (d) => { d.schema = 'aoi-injections/0.5'; }],
  ['no field the schema does not define', (d) => { at(d, 'i-01').severity = 'high'; }],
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


{
  const s = structure(FIXTURE), c = cross(FIXTURE);
  if (s.status === 0 && c.status === 0) console.log('ok    the fixture passes both checks');
  else { failures++; console.log('FAIL  the fixture does not pass\n' + s.stdout + s.stderr + c.stdout + c.stderr); }
}

for (const [why, mutate] of mutations) {
  const doc = JSON.parse(readFileSync(FIXTURE, 'utf8'));
  mutate(doc);
  const file = join(work, 'case.json');
  writeFileSync(file, JSON.stringify(doc));
  const s = structure(file), c = cross(file);
  const caught = s.status === 1 || c.status === 1;
  if (caught) console.log(`ok    caught by ${s.status === 1 ? 'structure' : 'cross'} — ${why}`);
  else { failures++; console.log(`FAIL  not caught — ${why}`); }
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
