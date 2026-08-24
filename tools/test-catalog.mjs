#!/usr/bin/env node
// Self-test for tools/check-catalog.mjs. The fixture must pass both the
// structural check and the cross-condition check, and each mutation must be
// caught by one of them. Every mutation names the clause it violates.
//
//   node tools/test-catalog.mjs

import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const SCHEMA = join(HERE, '..', 'schema', 'aoi-catalog-0.6.schema.json');
const STRUCT = join(HERE, 'validate-trace.mjs');
const CROSS = join(HERE, 'check-catalog.mjs');
const FIXTURE = join(HERE, 'fixtures', 'catalog-minimal.json');
const work = mkdtempSync(join(tmpdir(), 'aoi-catalog-test-'));

const structure = (f) => spawnSync(process.execPath, [STRUCT, '--schema', SCHEMA, f], { encoding: 'utf8' });
const cross = (f) => spawnSync(process.execPath, [CROSS, f], { encoding: 'utf8' });
const norm = (d, id) => d.core_norms.find((n) => n.id === id);
const appl = (d, fw, id) => d.applicability.find((r) => r.framework === fw && r.norm_id === id);
const clas = (d, fw, id) => d.classification.find((r) => r.framework === fw && r.norm_id === id);

const mutations = [
  ['§5.2-I: exactly n_ex examples per norm', (d) => { norm(d, 'n-disposal').examples.pop(); }],
  ['§5.2-I: admission is against the measured set', (d) => { norm(d, 'n-disposal').admission.constructible_in = ['fw-gamma']; }],
  ['example frameworks are in the panel', (d) => { norm(d, 'n-disposal').examples[0].framework = 'fw-gamma'; }],
  ['example ids are unique', (d) => { norm(d, 'n-async-race').examples[1].example_id = 'n-async-race/b1'; }],
  ['§5.2-I: the applicability matrix is total', (d) => { d.applicability = d.applicability.filter((r) => !(r.framework === 'fw-beta' && r.norm_id === 'n-disposal')); }],
  ['one applicability row per pair', (d) => { d.applicability.push({ ...appl(d, 'fw-alpha', 'n-disposal') }); }],
  ['§5.2-I: a structural exclusion is documented', (d) => { delete appl(d, 'fw-beta', 'n-list-identity').failed_construction; }],
  ['failed_construction belongs to an exclusion', (d) => { appl(d, 'fw-alpha', 'n-disposal').failed_construction = 'tried'; }],
  ['§5.2-I: coverage is per violable norm', (d) => { d.classification.push({ framework: 'fw-alpha', norm_id: 'n-async-race', classification: 'silent', routes: { static: false, runtime: false } }); }],
  ['every violable pair is classified', (d) => { d.classification = d.classification.filter((r) => !(r.framework === 'fw-beta' && r.norm_id === 'n-async-race')); }],
  ['§5.2-I: surfaced iff a route passes', (d) => { clas(d, 'fw-alpha', 'n-disposal').classification = 'surfaced'; }],
  ['§5.2-I: the two routes are a logical or', (d) => { clas(d, 'fw-beta', 'n-disposal').routes.runtime = false; }],
  ['§5.2-I: the applicability trichotomy', (d) => { appl(d, 'fw-alpha', 'n-disposal').status = 'unknown'; }],
  ['§5.2-I: norm ids are unique', (d) => { norm(d, 'n-disposal').id = 'n-list-identity'; }],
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
