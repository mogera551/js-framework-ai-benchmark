#!/usr/bin/env node
// Self-test for tools/check-panel.mjs. The panel must pass as it stands, and
// each mutation must be caught.
//
// The panel is frozen now, which moved two of these cases: "freezing requires
// every gate" cannot be tested by setting frozen alone any more, because it
// already is, so the mutation un-verifies a gate instead; and the cases that
// froze a copy no longer need allGatesVerified to get there. The rule under
// test has not moved — what moved is the file the fixture starts from.
//
//   node tools/test-panel.mjs

import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const CHECK = join(HERE, 'check-panel.mjs');
const PANEL = join(HERE, '..', 'catalog', 'panel.proposed.json');
const work = mkdtempSync(join(tmpdir(), 'aoi-panel-test-'));

const run = (f) => spawnSync(process.execPath, [CHECK, f], { encoding: 'utf8' });
const row = (p, fw) => p.gate_results.find((r) => r.framework === fw);

const allGatesVerified = (p) => {
  for (const r of p.gate_results) {
    r.g1 = r.g2 = r.g3 = r.g4 = 'verified';
    r.evidence = 'scaffolded, classified, removal verified per file and jointly, version pinned';
  }
};

const mutations = [
  ['§6.4: n_FW is five', (p) => { p.proposed.pop(); }],
  ['a framework appears once', (p) => { p.proposed[1] = { ...p.proposed[0] }; }],
  ['chosen from the drawn pool', (p) => { p.proposed[0].framework = 'ember'; }],
  ['§118.4: two members of one family need a ground', (p) => { p.proposed[0].family = p.proposed[1].family; }],
  ['family membership is declared', (p) => { p.proposed[0].family = 'E'; }],
  ['every chosen framework has a gate row', (p) => { p.gate_results.pop(); }],
  ['a gate row belongs to a chosen framework', (p) => { p.gate_results.push({ framework: 'lit', g1: 'unverified', g2: 'unverified', g3: 'unverified', g4: 'unverified', evidence: '' }); }],
  ['§118.5: a verified gate carries its evidence', (p) => { const r = row(p, 'vue'); r.g1 = 'verified'; r.evidence = ''; }],
  ['a gate value is one of three', (p) => { row(p, 'solid').g2 = 'probably'; }],
  ['§118.5: freezing requires every gate', (p) => { p.frozen = true; row(p, 'svelte').g3 = 'unverified'; }],
  ['§3.6: a frozen panel pins versions', (p) => { allGatesVerified(p); p.frozen = true; p.models.chosen = ['m1', 'm2']; p.models.slice_model = 'm1'; for (const e of p.proposed) e.version = null; }],
  ['§3.6: a verified g3 names the task set it was verified against', (p) => { delete p.gate3_task_set; }],
  ['§3.6: a task g3 was verified against exists', (p) => { p.gate3_task_set = { ...p.gate3_task_set, tasks: ['t-does-not-exist'] }; }],
  ['§6.4: a frozen panel chooses n_model models', (p) => { allGatesVerified(p); p.frozen = true; for (const e of p.proposed) e.version = '1.0.0'; p.models.chosen = []; }],
  ['§6.4: slice_model is a member of the model set', (p) => { allGatesVerified(p); p.frozen = true; for (const e of p.proposed) e.version = '1.0.0'; p.models.chosen = ['m1', 'm2']; p.models.slice_model = 'm3'; }],
];

let failures = 0;

{
  const r = run(PANEL);
  if (r.status === 0) console.log('ok    the proposed panel passes while unfrozen');
  else { failures++; console.log('FAIL  the proposed panel does not pass\n' + r.stdout + r.stderr); }
}

// The whole point of the file: a fully verified, pinned panel may freeze.
{
  const p = JSON.parse(readFileSync(PANEL, 'utf8'));
  allGatesVerified(p);
  p.frozen = true;
  for (const e of p.proposed) e.version = '1.0.0';
  p.models.chosen = ['m1', 'm2'];
  p.models.slice_model = 'm1';
  const f = join(work, 'frozen-ok.json');
  writeFileSync(f, JSON.stringify(p));
  const r = run(f);
  if (r.status === 0) console.log('ok    a verified, pinned panel may freeze');
  else { failures++; console.log('FAIL  a verified panel was refused\n' + r.stdout); }
}

for (const [why, mutate] of mutations) {
  const p = JSON.parse(readFileSync(PANEL, 'utf8'));
  mutate(p);
  const f = join(work, 'case.json');
  writeFileSync(f, JSON.stringify(p));
  const r = run(f);
  if (r.status === 1) console.log(`ok    caught — ${why}`);
  else { failures++; console.log(`FAIL  not caught (status ${r.status}) — ${why}`); }
}

console.log(`\n${mutations.length + 2} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
