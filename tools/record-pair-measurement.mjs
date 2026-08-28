#!/usr/bin/env node
// Copy what tools/measure-pairs.mjs actually measured into a task's manifest.
//
//   node tools/record-pair-measurement.mjs <task-id>
//
// §4.5-d's (d) is a deliverable, and "this task ships its equivalence pair set"
// is a claim about three classes of artifact. Two of them are authored here and
// both are measurable: the in-class eight must leave the task's core acceptance
// set PASSING, and the inequivalent ten must leave it FAILING. A manifest that
// says (d) is shipped beside no measurement is the shape this repository has
// found more than once — a claim sitting next to the thing that would have
// checked it, with nothing joining them.
//
// This is tools/record-trap-measurement.mjs for the pair pool, and it exists
// for the same reason: every trap task's measurement block was typed by hand
// until that tool was written, and a hand-written measurement block is a claim
// about a measurement rather than the measurement.
//
// It refuses if any framework of the panel is missing a result, because a pair
// set exists per framework x task (§4.5-d) and four fifths of one is not one.

import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);

const task = process.argv[2];
if (!task) {
  console.error('usage: node tools/record-pair-measurement.mjs <task-id>');
  process.exit(2);
}

const manifestPath = join(ROOT, 'tasks', task, 'task.json');
if (!existsSync(manifestPath)) {
  console.error(`no ${manifestPath}`);
  process.exit(2);
}
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
const FRAMEWORKS = (panel.proposed ?? []).map((f) => f.framework);


// THE RESULT AND THE PAIRS IT CAME FROM. A result file does not go stale
// visibly: repair one pair, and the results measured before the repair sit in
// tools/pair-results/ looking exactly like fresh ones. That is not a
// hypothetical — t-basket's ne-05 was repaired twice, and both times the solid
// and angular results from before the repair stayed on disk.
//
// A result now carries pairs_sha256, and this refuses one whose digest is not
// the digest of the pairs on disk. Results measured before that field existed
// cannot be checked that way, so they are checked the weaker way — the
// measurement must be NEWER than both pair files — and the block records which
// of the two tests was applied, because a weaker check silently substituted for
// a stronger one is the shape this repository keeps finding.
function digestOfPairs(dir) {
  const parts = [];
  for (const rel of ['in-class.json', 'inequivalent.json']) {
    const path = join(dir, 'pairs', rel);
    parts.push(rel + ':' + (existsSync(path) ? readFileSync(path, 'utf8') : ''));
  }
  return createHash('sha256').update(parts.join(LF)).digest('hex');
}

function freshnessOf(result, taskDir) {
  const want = digestOfPairs(taskDir);
  if (typeof result.pairs_sha256 === 'string') {
    return result.pairs_sha256 === want
      ? { ok: true, how: 'digest' }
      : { ok: false, how: 'digest', why: 'the result was measured over different pairs than the ones on disk' };
  }
  const when = Date.parse(result.measured_at_utc ?? '');
  if (!Number.isFinite(when)) {
    return { ok: false, how: 'none', why: 'the result carries neither a digest of the pairs nor a time it was measured' };
  }
  let newest = 0;
  for (const rel of ['in-class.json', 'inequivalent.json']) {
    const path = join(taskDir, 'pairs', rel);
    if (existsSync(path)) newest = Math.max(newest, statSync(path).mtimeMs);
  }
  return when >= newest
    ? { ok: true, how: 'mtime', _weaker: 'measured before results carried a digest; checked by time instead, which a checkout can reset' }
    : { ok: false, how: 'mtime', why: 'the pairs were edited after this result was measured' };
}

const taskDir = join(ROOT, 'tasks', task);
const measured = {};
const stale = [];
const missing = [];
for (const fw of FRAMEWORKS) {
  const p = join(ROOT, 'tools', 'pair-results', `${fw}.${task}.json`);
  if (!existsSync(p)) { missing.push(fw); continue; }
  const r = JSON.parse(readFileSync(p, 'utf8'));
  const v = r.verdict ?? {};
  measured[fw] = {
    in_class_holds: v.in_class_holds === true,
    every_variant_preserves_meaning: v.every_variant_preserves_meaning === true,
    inequivalent_holds: v.inequivalent_holds === true,
    every_inequivalent_fails_the_core_set: v.every_inequivalent_fails_the_core_set === true,
    every_inequivalent_breaks_what_it_says: v.every_inequivalent_breaks_what_it_says === true,
    reference_green: v.reference_green === true,
    measured_at_utc: r.measured_at_utc ?? null,
  };
  // The tree the task is handed over in, where the spec names one. §2.2
  // computes new_regressions[] against it, so for a Modification task the
  // question "which assertions did it already meet" is not background: it is
  // the population the no-regressions verdict is taken over.
  if (v.start_builds !== undefined) {
    measured[fw].start_builds = v.start_builds === true;
    measured[fw].start_already_held = v.start_already_held ?? null;
  }
  if (v.measured === false) measured[fw].not_measured_why = v.why ?? null;

  const fresh = freshnessOf(r, taskDir);
  measured[fw].measured_over = fresh.how;
  if (fresh._weaker) measured[fw]._freshness_is_the_weaker_test = fresh._weaker;
  if (!fresh.ok) stale.push(`${fw}: ${fresh.why}`);
}

if (stale.length) {
  console.error('these results did not measure the pairs that are on disk:');
  for (const line of stale) console.error(`  ${line}`);
  console.error('Re-run tools/measure-pairs.mjs for each. Recording them would put a');
  console.error('measurement of one pair set beside a different one and call it evidence.');
  process.exit(1);
}

if (missing.length) {
  console.error(`no measurement for: ${missing.join(', ')} — run tools/measure-pairs.mjs for each before recording`);
  process.exit(1);
}

manifest.ships ??= {};
manifest.ships.d ??= {};
manifest.ships.d.measured = measured;
manifest.ships.d._measured_note =
  'Copied from tools/pair-results/ by tools/record-pair-measurement.mjs rather than typed. '
  + 'A hand-written measurement block is a claim about a measurement sitting next to it that nothing checks.';

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + LF);

const holds = (k) => FRAMEWORKS.filter((f) => measured[f][k]).length;
console.log(`${task}: in_class_holds ${holds('in_class_holds')}/${FRAMEWORKS.length}, inequivalent_holds ${holds('inequivalent_holds')}/${FRAMEWORKS.length}`);
const short = FRAMEWORKS.filter((f) => !(measured[f].in_class_holds && measured[f].inequivalent_holds));
console.log(short.length
  ? `  not holding on: ${short.join(', ')} — (d) is not shipped until it holds on all of them`
  : '  all five frameworks hold, on both classes');
process.exit(short.length ? 1 : 0);
