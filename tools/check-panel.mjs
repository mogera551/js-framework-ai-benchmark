#!/usr/bin/env node
// Check a panel file, and refuse to let it call itself frozen while any of
// §3.6's gates is unverified.
//
// §118.5 fixes the order: draw candidates, measure the gates and record the
// evidence, then choose, then freeze the mode, and only then measure
// applicability and classification. This tool is what makes the order hold -
// the gates cannot be skipped by declaring the panel frozen.
//
//   node tools/check-panel.mjs <panel.json>
//
// Exit status: 0 when the file is consistent, 1 when it is not, 2 on usage error.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { positionals: 1 });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const file = process.argv[2];
if (!file) {
  console.error('usage: node tools/check-panel.mjs <panel.json>');
  process.exit(2);
}

const p = JSON.parse(readFileSync(file, 'utf8'));
const problems = [];
const fail = (rule, detail) => problems.push(`${rule}: ${detail}`);

const GATES = ['g1', 'g2', 'g3', 'g4'];
const chosen = (p.proposed || []).map((e) => e.framework);

// §6.4's n_FW / n_model row fixes the size.
if (chosen.length !== p.n_fw_required) {
  fail('§6.4 n_FW', `${chosen.length} frameworks chosen, n_FW is ${p.n_fw_required}`);
}
{
  const seen = new Set(), dupes = new Set();
  for (const f of chosen) (seen.has(f) ? dupes : seen).add(f);
  if (dupes.size) fail('a framework appears once', [...dupes].join(', '));
}

// Every chosen framework comes from the pool that was drawn.
for (const f of chosen) {
  if (!(p.candidate_pool || []).includes(f)) fail('chosen from the drawn pool', f);
}

// §118.4: the ground is spread, so two members of one family need saying.
{
  const byFamily = new Map();
  for (const e of p.proposed || []) {
    if (!byFamily.has(e.family)) byFamily.set(e.family, []);
    byFamily.get(e.family).push(e.framework);
  }
  for (const [fam, members] of byFamily) {
    if (members.length > 1) {
      fail('§118.4 spread', `family ${fam} carries ${members.join(' and ')} — two members of one family need a ground beyond spread`);
    }
  }
  // A family assignment has to name a family the file defines.
  for (const e of p.proposed || []) {
    if (!(p.mechanism_families || {})[e.family]) fail('family is defined', `${e.framework} claims family ${e.family}`);
    else if (!p.mechanism_families[e.family].candidates.includes(e.framework)) {
      fail('family membership', `${e.framework} is not listed under family ${e.family}`);
    }
  }
}

// Every chosen framework has a gate row, and no row is orphaned.
{
  const rows = new Map();
  for (const r of p.gate_results || []) {
    if (rows.has(r.framework)) fail('one gate row per framework', r.framework);
    rows.set(r.framework, r);
    if (!chosen.includes(r.framework)) fail('gate row belongs to a chosen framework', r.framework);
  }
  for (const f of chosen) if (!rows.has(f)) fail('every chosen framework has a gate row', f);

  // A gate is verified only beside evidence.
  for (const r of p.gate_results || []) {
    const verified = GATES.filter((g) => r[g] === 'verified');
    if (verified.length && !String(r.evidence || '').trim()) {
      fail('§118.5 a verified gate carries its evidence', `${r.framework} marks ${verified.join(', ')} verified with no evidence`);
    }
    for (const g of GATES) {
      if (!['verified', 'unverified', 'failed'].includes(r[g])) {
        fail('a gate is verified, unverified or failed', `${r.framework}.${g} is ${JSON.stringify(r[g])}`);
      }
    }
  }
}

// Freezing requires the gates and the pinned versions.
if (p.frozen === true) {
  for (const r of p.gate_results || []) {
    for (const g of GATES) {
      if (r[g] !== 'verified') fail('§118.5 freezing requires every gate', `${r.framework}.${g} is ${r[g]}`);
    }
  }

  // §3.6 verifies gate 3 over EACH TASK's core acceptance set, so a verified g3
  // is a statement about a task set rather than about a framework alone. The
  // set has to be named and its tasks have to exist, or "g3 verified" says
  // nothing about what a later task would do.
  const set = p.gate3_task_set;
  if (!set || !Array.isArray(set.tasks) || set.tasks.length === 0) {
    fail('§3.6 g3 names the task set it was verified against', 'gate3_task_set is missing or empty');
  } else {
    for (const t of set.tasks) {
      const dir = join(ROOT, set.task_dir || 'tasks', t);
      if (!existsSync(dir)) fail('§3.6 a task g3 was verified against exists', `${t} is not at ${dir}`);
      else if (!existsSync(join(dir, 'core'))) {
        fail('§3.6 a task g3 was verified against ships a core set', `${t} has no core/`);
      }
    }
  }
  for (const e of p.proposed || []) {
    if (!e.version) fail('§3.6 the frozen mode names a version', `${e.framework} has no version`);
  }
  if ((p.models?.chosen || []).length !== p.n_model_required) {
    fail('§6.4 n_model', `${(p.models?.chosen || []).length} models chosen, n_model is ${p.n_model_required}`);
  }
  if (!p.models?.slice_model) fail('§6.4 slice_model is a named member', 'not set');
  else if (!(p.models?.chosen || []).includes(p.models.slice_model)) {
    fail('§6.4 slice_model is a member of the model set', p.models.slice_model);
  }

  // §12's Stage 2 row: "The panel is named here and so is everything chosen
  // with it: the n_FW frameworks and the n_model models, slice_model ... and
  // the pilot framework of §11-5 together with the reserve that section
  // registers, all recorded with the version and frozen before any Stage 4
  // run." This panel was frozen holding the first three and neither of the
  // last two, and this tool said OK — the check did not exist.
  //
  // §11-5 states what leaving it unnamed costs: "the one framework this
  // version-level check is decided on" would sit outside the pre-registration
  // §0.2-4 requires of everything else the check reads. The reserve is not
  // optional either — §3.6's mode-freeze exit lets a framework named at Stage 2
  // leave the panel at Stage 4 entry, and naming the substitute afterwards
  // would be a choice made after a result.
  const pilot = p.pilot;
  const members = new Set(chosen);
  if (!pilot || !pilot.framework) fail('§11-5 a frozen panel names the pilot framework', 'pilot.framework is not set');
  else if (!members.has(pilot.framework)) fail('§11-5 the pilot is a member of the panel', pilot.framework);
  if (!pilot || !pilot.reserve) fail('§11-5 a frozen panel names the reserve, in the same record', 'pilot.reserve is not set');
  else if (!members.has(pilot.reserve)) fail('§11-5 the reserve is a member of the panel', pilot.reserve);
  if (pilot?.framework && pilot.framework === pilot.reserve) {
    fail('§11-5 the reserve is a second framework', `both are ${pilot.framework}`);
  }
  if (pilot && !pilot.ground) fail('§11-5 the choice is recorded with the version', 'pilot.ground is not set');
}

if (problems.length) {
  console.log(`FAIL ${file}  (${problems.length})`);
  for (const x of problems) console.log(`  ${x}`);
  process.exit(1);
}

if (p.frozen === true && p.gate3_task_set) {
  console.log(`OK   ${file}  — gate 3 verified over ${p.gate3_task_set.tasks.length} task(s): ${p.gate3_task_set.tasks.join(', ')}`);
}

const outstanding = [];
for (const r of p.gate_results || []) {
  for (const g of GATES) if (r[g] !== 'verified') outstanding.push(`${r.framework}.${g}`);
}
const unpinned = (p.proposed || []).filter((e) => !e.version).map((e) => e.framework);
console.log(`OK   ${file}  — ${chosen.length} frameworks, frozen: ${p.frozen === true}`);
if (outstanding.length) console.log(`     ${outstanding.length} gate(s) outstanding: ${outstanding.slice(0, 6).join(', ')}${outstanding.length > 6 ? ' …' : ''}`);
if (unpinned.length) console.log(`     unpinned version(s): ${unpinned.join(', ')}`);
if ((p.models?.chosen || []).length !== p.n_model_required) console.log(`     models not chosen (n_model is ${p.n_model_required})`);
