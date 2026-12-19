#!/usr/bin/env node
// Check a norm catalog against the conditions AOI-spec-0.6.md states but a JSON
// Schema cannot express: counts that reference a value carried elsewhere in the
// same document, completeness of the FW x norm matrices, and the agreement
// between a classification and the routes it is derived from.
//
// Structure is checked separately, against schema/aoi-catalog-0.6.schema.json:
//   node tools/validate-trace.mjs --schema schema/aoi-catalog-0.6.schema.json <catalog.json>
//   node tools/check-catalog.mjs <catalog.json>
//
// Exit status: 0 when every condition holds, 1 when any fails, 2 on usage error.

import { readFileSync } from 'node:fs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { positionals: 1 });

const file = process.argv[2];
if (!file) {
  console.error('usage: node tools/check-catalog.mjs <catalog.json>');
  process.exit(2);
}

const cat = JSON.parse(readFileSync(file, 'utf8'));
const problems = [];
const fail = (rule, detail) => problems.push(`${rule}: ${detail}`);

const panel = (cat.panel || []).map((p) => p.framework);
const coreIds = (cat.core_norms || []).map((n) => n.id);

// §5.2-I: the catalog assigns each core norm an identifier - one norm per id.
{
  const seen = new Set(), dupes = new Set();
  for (const id of coreIds) (seen.has(id) ? dupes : seen).add(id);
  if (dupes.size) fail('§5.2-I norm ids are unique', [...dupes].join(', '));
}

// §5.2-I: both layers ship exactly n_ex violation examples per norm.
{
  const want = cat.n_ex;
  for (const n of cat.core_norms || []) {
    if (n.examples.length !== want) fail('§5.2-I exactly n_ex examples', `core norm ${n.id} ships ${n.examples.length}, n_ex is ${want}`);
  }
  for (const ext of cat.fw_extensions || []) {
    for (const n of ext.norms) {
      if (n.examples.length !== want) fail('§5.2-I exactly n_ex examples', `${ext.framework} norm ${n.id} ships ${n.examples.length}, n_ex is ${want}`);
    }
  }
}

// Example ids are unique across the catalog, since the conformance sample is drawn from them.
{
  const all = [];
  for (const n of cat.core_norms || []) all.push(...n.examples.map((e) => e.example_id));
  for (const ext of cat.fw_extensions || []) for (const n of ext.norms) all.push(...n.examples.map((e) => e.example_id));
  const seen = new Set(), dupes = new Set();
  for (const id of all) (seen.has(id) ? dupes : seen).add(id);
  if (dupes.size) fail('example ids are unique', [...dupes].join(', '));
}

// §5.2-I: admissible if a violation example is constructible in at least one FW of the measured set.
for (const n of cat.core_norms || []) {
  const outside = n.admission.constructible_in.filter((f) => !panel.includes(f));
  if (outside.length) fail('§5.2-I admission is against the measured set', `norm ${n.id} names ${outside.join(', ')}, not in the panel`);
  const exOutside = n.examples.filter((e) => !panel.includes(e.framework)).map((e) => e.example_id);
  if (exOutside.length) fail('example frameworks are in the panel', `norm ${n.id}: ${exOutside.join(', ')}`);
}

// The applicability matrix is total over panel x core norms, and single-valued.
{
  const rows = new Map();
  for (const r of cat.applicability || []) {
    const key = `${r.framework} ${r.norm_id}`;
    if (rows.has(key)) fail('one applicability row per pair', `${r.framework} x ${r.norm_id}`);
    rows.set(key, r);
    if (!panel.includes(r.framework)) fail('applicability names a panel framework', r.framework);
    if (!coreIds.includes(r.norm_id)) fail('applicability names a core norm', r.norm_id);
  }
  for (const f of panel) for (const id of coreIds) {
    if (!rows.has(`${f} ${id}`)) fail('applicability is total', `no row for ${f} x ${id}`);
  }
  // §5.2-I: a structural-exclusion claim requires a documented failed construction attempt.
  for (const r of cat.applicability || []) {
    if (r.status === 'structurally_excluded' && !r.failed_construction) {
      fail('§5.2-I structural exclusion is documented', `${r.framework} x ${r.norm_id} has no failed_construction`);
    }
    if (r.status !== 'structurally_excluded' && r.failed_construction) {
      fail('failed_construction belongs to an exclusion', `${r.framework} x ${r.norm_id} is ${r.status}`);
    }
  }
}

// §5.2-I: coverage is per violable norm - a classification row exists exactly where the pair is violable.
{
  const violable = new Set();
  for (const r of cat.applicability || []) if (r.status === 'violable') violable.add(`${r.framework} ${r.norm_id}`);
  const seen = new Set();
  for (const c of cat.classification || []) {
    const key = `${c.framework} ${c.norm_id}`;
    if (seen.has(key)) fail('one classification row per pair', `${c.framework} x ${c.norm_id}`);
    seen.add(key);
    if (!violable.has(key)) fail('§5.2-I coverage is per violable norm', `${c.framework} x ${c.norm_id} is classified but not violable`);
    // surfaced exactly when a route passes; the two routes are a logical or.
    const passes = c.routes.static || c.routes.runtime;
    const expect = passes ? 'surfaced' : 'silent';
    if (c.classification !== expect) {
      fail('§5.2-I surfaced iff a route passes', `${c.framework} x ${c.norm_id} says ${c.classification} with static=${c.routes.static} runtime=${c.routes.runtime}`);
    }
  }
  for (const key of violable) {
    if (!seen.has(key)) fail('every violable pair is classified', key.replace(' ', ' x '));
  }
}

if (problems.length) {
  console.log(`FAIL ${file}  (${problems.length})`);
  for (const p of problems) console.log(`  ${p}`);
  process.exit(1);
}
const pairs = panel.length * coreIds.length;
console.log(`OK   ${file}  — ${coreIds.length} core norms, ${panel.length} frameworks, ${pairs} pairs, n_ex ${cat.n_ex}`);
