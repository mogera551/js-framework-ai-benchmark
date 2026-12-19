#!/usr/bin/env node
// Assemble the common core norm catalog — aoi-catalog/0.6 — from the two files
// that hold what it is made of.
//
//   node tools/build-catalog.mjs [--out catalog/core-norms.json]
//
// §12 Stage 2's first line is "First common core norm catalog (behavior-level
// definitions, FW × norm applicability and surfaced/silent classification matrix
// pinned to a frozen FW version, violation examples ...)". Every one of those
// parts is measured and in this repository:
//
//   catalog/admission.json       the candidates, their behaviour-level
//                                statements, and whether §5.2-I admits each —
//                                which needs a violation example constructible
//                                in at least one framework of the panel.
//   catalog/classification.json  one row per (framework, norm) actually
//                                measured: applicability, and the two routes
//                                the surfaced/silent classification is derived
//                                from.
//   catalog/panel.proposed.json  the frozen panel the whole matrix is pinned to.
//
// WHAT WAS MISSING WAS THE ASSEMBLY, NOT THE DATA. catalog/core-norms.draft.json
// says of itself: "This file is not aoi-catalog/0.6 and does not validate
// against that schema; it is the input to the admission decision". So
// tools/check-catalog.mjs, pointed at it, read a document of a different shape
// and answered "0 core norms, 0 frameworks, 0 pairs" — a green over an empty
// reading, which is the shape §153 records three times.
//
// ASSEMBLED AND NOT WRITTEN, for the reason every other manifest here is: the
// counts would otherwise live in a second place, and a catalog whose
// classification disagreed with the measurement it was copied from is a
// disagreement nobody would see.

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--out'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const admission = JSON.parse(readFileSync(join(ROOT, 'catalog', 'admission.json'), 'utf8'));
const classification = JSON.parse(readFileSync(join(ROOT, 'catalog', 'classification.json'), 'utf8'));
const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));

const FRAMEWORKS = (panel.proposed ?? []).map((f) => ({ framework: f.framework, version: f.version }));
const measured = classification.measured ?? [];

/**
 * The n_ex violation examples of a norm, in the order the catalog publishes.
 *
 * §5.2-I: "the conformance sample is the first N_ex valid examples in the order
 * the catalog publishes them, frozen with the catalog (§9-4)".
 * classification.json's example_order is that order and this reads it rather
 * than sorting the directory — a sort is an order somebody's filesystem chose.
 */
function violationExamples(c) {
  const dir = join(ROOT, 'catalog', 'examples', c.id, c.constructed_in);
  if (!existsSync(dir)) return [];
  // §5.2-I: "the conformance sample is the first N_ex valid examples in the
  // order the catalog publishes them". classification.json fixes that order —
  // "byte-wise ascending over the violation file name" — and n_surplus more
  // are authored BEYOND the sample, as the repair route §5.2-I promotes from.
  //
  // So the catalog carries the first n_ex and the surplus stays on disk beside
  // them rather than entering layer (a): a catalog shipping sixteen where n_ex
  // is fourteen is a catalog whose conformance sample nobody could name.
  const files = readdirSync(dir)
    .filter((f) => /^violation/.test(f))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    .slice(0, classification.n_ex);
  // The schema names the two paths an example carries: SOURCE, "the code that
  // violates the norm", and BEHAVIOR_TEST, "the test the example fails and a
  // reference implementation passes". Both, because §5.2-I's example-validity
  // check reads them together — an example with no test is an example whose
  // claim to produce the failure nobody can run.
  return files.map((f) => ({
    example_id: `${c.id}/${c.constructed_in}/${f.replace(/\.[^.]+$/, '')}`,
    framework: c.constructed_in,
    source: `catalog/examples/${c.id}/${c.constructed_in}/${f}`,
    behavior_test: c.behavior_test,
  }));
}

// ---- layer (a): the admitted norms ------------------------------------------------
//
// §5.2-I admits a norm "only where a violation example is constructible in at
// least one framework of the measured set". admission.json records that
// decision per candidate and the example it was decided on, so the catalog
// carries the admitted ones and says what each was admitted against.
// §5.2-I's defective-core-example branch removes a norm from |applicable| for
// EVERY framework where it is left with fewer than N_ex valid examples and no
// surplus to repair it. classification.json records which under held_out, with
// the ground and what its pairs found. The scored catalog is the admitted norms
// less those — and reading admission.json alone would have put a norm in layer
// (a) that the matrix has no row for, which is what the first assembly did.
const heldOut = new Set((classification.held_out?.norms ?? []).map((n) => n.norm_id));
const admitted = (admission.candidates ?? [])
  .filter((c) => c.status === 'admitted' && !heldOut.has(c.id));
const core_norms = admitted.map((c) => ({
  id: c.id,
  // The statement is behaviour-level: §5.2-I asks for "the user-visible failure
  // the norm prevents, never in any framework's mechanism vocabulary", and
  // `observed` is where admission.json records exactly that.
  statement: c.observed,
  theme: c.theme,
  admission: {
    // A LIST, because §5.2-I admits "where a violation example is constructible
    // in AT LEAST ONE framework of the measured set" — so what the catalog
    // carries is the set it was constructed in, and a singular field would have
    // said the rule reads one.
    constructible_in: [c.constructed_in].filter(Boolean),
    // The schema names this field 'note', and admission.json calls the same
    // thing 'evidence' — what the admission decision was taken against.
    note: c.evidence,
  },
  // §5.2-I: "both layers ship exactly n_ex violation examples per norm". The
  // VIOLATION examples — not the references they are told apart from, and not
  // the behaviour test that tells them apart. admission.json names one of each
  // as the pair the admission decision was taken on; the n_ex of them are on
  // disk beside it, in the order §5.2-I asks the catalog to publish and
  // classification.json's example_order fixes.
  examples: violationExamples(c),
}));

// ---- the FW × norm applicability matrix -------------------------------------------
const applicability = [];
for (const row of measured) {
  applicability.push({
    framework: row.framework,
    norm_id: row.norm_id,
    status: row.applicability,
  });
}

// ---- the surfaced / silent classification, with the routes it is derived from ------
const classificationRows = measured.map((row) => ({
  framework: row.framework,
  norm_id: row.norm_id,
  classification: row.classification,
  // §5.2-I derives the classification from two routes and the catalog carries
  // both, so a classification that disagrees with them is visible rather than
  // taken. classification.json records each as `passes`.
  // BOOLEANS, because that is what the rule is. tools/check-catalog.mjs reads
  // `c.routes.static || c.routes.runtime` and calls the norm surfaced when it
  // is true — so a route written as the STRING "silent" is truthy, every row
  // reads as surfaced, and sixty rows fail a check that was right.
  routes: {
    static: row.static?.passes === true,
    runtime: row.runtime?.passes === true,
  },
}));

// THE SCHEMA IS additionalProperties: false, so this file's commentary cannot
// live inside the catalog. It goes to catalog/core-norms.notes.json beside it —
// a catalog that failed its own schema in order to carry its own notes would be
// a catalog nobody could validate, and the notes are worth keeping.
const notes = {
  _about: 'catalog/core-norms.json, which is aoi-catalog/0.6 and cannot carry these fields itself.',
  built_not_written: 'tools/build-catalog.mjs assembles the catalog from catalog/admission.json, catalog/classification.json and catalog/panel.proposed.json. Editing it by hand puts the counts in a second place, and a classification disagreeing with the measurement it was copied from is a disagreement nobody would see.',
  what_the_draft_is: "catalog/core-norms.draft.json is the INPUT to the admission decision, and says so of itself. It is not the catalog and does not validate against its schema; tools/check-catalog.mjs pointed at it read a document of another shape and answered '0 core norms, 0 frameworks, 0 pairs' — a green over an empty reading, which is the shape §153 records three times.",
  catalog_version_why: "§12 asks for the matrix 'pinned to a frozen FW version'. The version is the panel it is pinned to, written out — so a catalog and a panel that disagree cannot carry the same string.",
  held_out: [...heldOut],
  held_out_why: "§5.2-I's defective-core-example branch: fewer than N_ex valid examples and no authored surplus to repair it. The branch removes the norm from |applicable| for every framework uniformly, so it is not in layer (a) here.",
  examples_are_the_conformance_sample: "§5.2-I: 'the conformance sample is the first N_ex valid examples in the order the catalog publishes them'. classification.json fixes that order and n_surplus more are authored beyond it as the repair route; the catalog carries the first n_ex and the surplus stays on disk.",
};

const catalog = {
  schema: 'aoi-catalog/0.6',
  catalog_version: `${panel.proposed?.map((f) => `${f.framework}@${f.version}`).sort().join('+') ?? 'unpinned'}`,
  n_ex: classification.n_ex,
  panel: FRAMEWORKS,
  core_norms,
  applicability,
  classification: classificationRows,
};

const outPath = flag('--out', join(ROOT, 'catalog', 'core-norms.json'));
writeFileSync(outPath, JSON.stringify(catalog, null, 2) + LF);
writeFileSync(outPath.replace(/\.json$/, '.notes.json'), JSON.stringify(notes, null, 2) + LF);

const silent = classificationRows.filter((r) => r.classification === 'silent').length;
const classified = new Set(measured.map((r) => r.norm_id));
const unmeasured = core_norms.map((n) => n.id).filter((id) => !classified.has(id));
console.log(`${core_norms.length} admitted core norm(s) of ${(admission.candidates ?? []).length} candidate(s)`);
if (heldOut.size) {
  console.log(`  ${heldOut.size} admitted and held out of the scored catalog: ${[...heldOut].join(', ')}`);
  console.log('    §5.2-I s defective-core-example branch — fewer than N_ex valid examples and no surplus to repair it');
}
if (unmeasured.length) {
  // A norm in layer (a) with no row in the matrix. Reported rather than
  // dropped: dropping it would make the catalog agree with the measurement by
  // hiding what the measurement does not cover.
  console.log(`  ${unmeasured.length} in the catalog and never classified: ${unmeasured.join(', ')}`);
}
console.log(`${FRAMEWORKS.length} framework(s), ${applicability.length} applicability row(s), ${classificationRows.length} classification row(s)`);
console.log(`  ${silent} silent, ${classificationRows.length - silent} surfaced`);
console.log(`  n_ex ${catalog.n_ex}, pinned to ${catalog.catalog_version}`);
console.log(`${LF}wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(catalog\/)/, '$1')}`);
