#!/usr/bin/env node
// Copy what tools/measure-pairs.mjs --reference-only actually measured into a
// task's manifest.
//
//   node tools/record-reference-build.mjs <task-id>
//
// §4.5-b is a deliverable: "a reference implementation per framework of the
// frozen panel". Every task in the pair pool has that claim checked for free —
// tools/measure-pairs.mjs builds the reference before it builds any variant, and
// a run whose reference does not compile says so. A task OUTSIDE the pool has no
// such run, because §4.5-d's pool is "the ten framework-independent
// code-producing tasks" and a Comprehension task produces an answer rather than
// code.
//
// So the Comprehension tasks shipped a reference implementation per framework
// that NO INSTRUMENT HAD EVER COMPILED. That is the same shape as the starting
// trees before task.start_dir, and as §0.3's check after the block replacement
// deleted it: a claim with the thing that would have checked it one file away
// and nothing joining them.
//
// This is tools/record-pair-measurement.mjs for that one claim, and it refuses
// on the same grounds: a reference implementation exists per framework, and four
// fifths of one is not one.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { positionals: 1 });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);

const task = process.argv[2];
if (!task) {
  console.error('usage: node tools/record-reference-build.mjs <task-id>');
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

const measured = {};
const missing = [];
const wrongShape = [];
for (const fw of FRAMEWORKS) {
  const p = join(ROOT, 'tools', 'pair-results', `${fw}.${task}.json`);
  if (!existsSync(p)) { missing.push(fw); continue; }
  const r = JSON.parse(readFileSync(p, 'utf8'));
  const v = r.verdict ?? {};
  // A full pair run's verdict carries reference_green, which is a stronger
  // claim: the reference builds AND meets the core acceptance set. Either
  // shape is accepted, and the block says which one it read, because a
  // stronger check silently standing in for a weaker one is worth recording
  // for the same reason the reverse is.
  if (v.reference_only === true) {
    measured[fw] = {
      builds: v.reference_builds === true,
      core_green: v.reference_green === true,
      core_failed: v.reference_failed ?? null,
      read_from: 'reference-only run',
    };
  } else if (v.reference_green !== undefined) {
    measured[fw] = { builds: v.reference_green === true, core_green: v.reference_green === true, read_from: 'the reference stage of a full pair run' };
  } else {
    wrongShape.push(fw);
    continue;
  }
  measured[fw].measured_at_utc = r.measured_at_utc ?? null;
}

if (missing.length) {
  console.error(`no measurement for: ${missing.join(', ')} — run tools/measure-pairs.mjs --reference-only for each`);
  process.exit(1);
}
if (wrongShape.length) {
  console.error(`the result for ${wrongShape.join(', ')} carries no verdict about the reference`);
  process.exit(1);
}

manifest.ships ??= {};
manifest.ships.b ??= {};
manifest.ships.b.measured = measured;
manifest.ships.b._measured_note =
  'Copied from tools/pair-results/ by tools/record-reference-build.mjs rather than typed. '
  + 'Until §154 nothing had ever compiled this task’s reference implementations: §4.5-d’s pool is the ten '
  + 'framework-independent CODE-PRODUCING tasks, so a Comprehension task has no pair set, and a pair set is what '
  + 'drove every build this repository ran.';

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + LF);

const short = FRAMEWORKS.filter((f) => !(measured[f].builds && measured[f].core_green));
console.log(`${task}: reference builds ${FRAMEWORKS.length - short.length}/${FRAMEWORKS.length}`);
if (short.length) console.log(`  not holding on: ${short.join(', ')}`);
process.exit(short.length ? 1 : 0);
