#!/usr/bin/env node
// Copy what tools/measure-trap.mjs actually measured into a task's manifest.
//
// The manifest's negative_control.measured block is read by nobody but a human,
// and a human is exactly who a hand-typed one misleads. Every trap task in this
// repository carries one, and every one of them was typed out of a terminal by
// hand — which is the shape §144 and §146 found twice in the freeze inventory:
// a claim about a measurement, written beside the measurement, that nothing
// checks against it.
//
//   node tools/record-trap-measurement.mjs t-pick-a-row
//
// It reads tools/trap-results/<framework>.<task>.json — the files the measuring
// tool wrote — and replaces the block. It refuses if a result is missing, so a
// manifest cannot claim five frameworks when four were run.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { positionals: 1 });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'];

const task = process.argv[2];
if (!task) {
  console.error('usage: node tools/record-trap-measurement.mjs <task-id>');
  process.exit(2);
}

const manifestPath = join(ROOT, 'tasks', task, 'task.json');
if (!existsSync(manifestPath)) {
  console.error(`no manifest at tasks/${task}/task.json`);
  process.exit(2);
}
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

const measured = {};
const missing = [];
for (const fw of FRAMEWORKS) {
  const p = join(ROOT, 'tools/trap-results', `${fw}.${task}.json`);
  if (!existsSync(p)) { missing.push(fw); continue; }
  const r = JSON.parse(readFileSync(p, 'utf8'));
  const v = r.verdict ?? {};
  measured[fw] = {
    trap_bites: v.trap_bites === true,
    reference_clean: v.reference_clean === true,
    caught_beyond_shipped: v.caught_beyond_shipped_by ?? [],
    reference_failed: v.reference_failed ?? [],
    measured_at_utc: r.measured_at_utc ?? null,
  };
  // An L4 task hands over a starting tree, and §4.1 makes it part of the task:
  // it has to build, and it has to fall short of the core set, or the
  // requirement being added is one the tree already meets. measure-trap.mjs
  // reports both whenever the gate spec names a start_dir. They are carried
  // here for the same reason as everything else in this block — a manifest that
  // says a starting tree was measured, beside no measurement, is the shape this
  // repository keeps finding.
  if (v.start_builds !== undefined) {
    measured[fw].start_builds = v.start_builds === true;
    measured[fw].start_falls_short = v.start_falls_short === true;
    measured[fw].start_failed = v.start_failed ?? [];
  }
}

if (missing.length) {
  console.error(`no measurement for: ${missing.join(', ')} — run tools/measure-trap.mjs for each before recording`);
  process.exit(1);
}

manifest.negative_control ??= {};
manifest.negative_control.measured = measured;
manifest.negative_control._measured_note =
  'Copied from tools/trap-results/ by tools/record-trap-measurement.mjs rather than typed. ' +
  'A hand-written measurement block is a claim about a measurement sitting next to it that nothing checks.';

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + LF);

const bites = FRAMEWORKS.filter((f) => measured[f].trap_bites).length;
const clean = FRAMEWORKS.filter((f) => measured[f].reference_clean).length;
const beyond = new Set(FRAMEWORKS.flatMap((f) => measured[f].caught_beyond_shipped));
console.log(`${task}: trap_bites ${bites}/5, reference_clean ${clean}/5`);
console.log(`  caught beyond the shipped set, across the panel:`);
for (const name of beyond) console.log(`    ${name}`);
const disagree = FRAMEWORKS.filter(
  (f) => measured[f].caught_beyond_shipped.length !== beyond.size,
);
console.log(disagree.length
  ? `  frameworks that did not catch all of them: ${disagree.join(', ')}`
  : '  all five frameworks agree, assertion by assertion');

const withStart = FRAMEWORKS.filter((f) => measured[f].start_builds !== undefined);
if (withStart.length) {
  const builds = withStart.filter((f) => measured[f].start_builds).length;
  const short = withStart.filter((f) => measured[f].start_falls_short).length;
  console.log(`  the starting tree: start_builds ${builds}/${withStart.length}, start_falls_short ${short}/${withStart.length}`);
  if (withStart.length !== FRAMEWORKS.length) {
    console.log(`  NOT measured on: ${FRAMEWORKS.filter((f) => measured[f].start_builds === undefined).join(', ')}`
      + ' — their gate specs name no trap.start_dir, so the branch did not run');
  }
}
