#!/usr/bin/env node
// The self-test of tools/measure-allocation.mjs.
//
//   node tools/test-measure-allocation.mjs
//
// That tool publishes what §10-1 obliges a version to publish: which task ×
// condition combinations were dropped and for which frameworks. Most of what
// it reports is a DIFFERENCE between two sets, and a difference is the easiest
// thing to get half right — a tool that read the wrong directories, or that
// only ever looked for shortfall, would still print a confident table.
//
// So every check below is a PAIR. A directory that is read against one that is
// skipped; a cell outside the registered grid against one inside it; a cell at
// the s_base floor against one under it. One half alone passes for a tool that
// says everything, or nothing, belongs in the answer.
//
// The fixtures use REAL task ids, because the tool reads the real catalogue to
// rebuild §10's declared combination count and refuses to publish if the
// rebuild misses it.

import {
  writeFileSync, readFileSync, mkdtempSync, mkdirSync, rmSync, existsSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const TOOL = join(HERE, 'measure-allocation.mjs');
const work = mkdtempSync(join(tmpdir(), 'aoi-allocation-test-'));

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

const CONDITION = {
  c0: { tau: 0, pull: 'none' },
  c1: { tau: 8000, pull: 'none' },
  c2: { tau: 0, pull: 'clean' },
};

// The tool reads only the run stamp, so a fixture trace needs nothing else.
function writeTrace(dir, name, o) {
  writeFileSync(join(dir, name), JSON.stringify({
    run: {
      task: { id: o.task },
      framework: { name: o.framework ?? 'react' },
      condition: CONDITION[o.condition],
      seed: o.seed ?? 1,
      trial: o.seed ?? 1,
      prompt_variant: o.variant ?? 'v1',
    },
    events: [],
  }));
}
const dirIn = (root, name) => { const d = join(root, name); mkdirSync(d, { recursive: true }); return d; };

function measure(root, label, extra = []) {
  const out = join(work, `${label}.out.json`);
  const r = spawnSync(process.execPath, [TOOL, '--traces', root, '--out', out, ...extra], { encoding: 'utf8' });
  return {
    status: r.status,
    stdout: r.stdout ?? '',
    stderr: r.stderr ?? '',
    // An EMPTY OBJECT and not null: a control that throws where it should
    // report turns a clean FAIL into a crash and takes every check after it
    // down with it. §176 fixed this in test-measure-knobs.mjs; this file
    // reintroduced it, and the first failing run proved it by crashing.
    json: r.status === 0 && existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {},
  };
}

// ---- the rebuild that gates everything else -----------------------------------------
{
  const root = dirIn(work, 'r-rebuild');
  writeTrace(dirIn(root, 'pilot-a'), 'a.json', { task: 't-note-list', condition: 'c2' });
  const m = measure(root, 'rebuild');
  check(m.status === 0, 'the tool reads a pilot directory', `exit ${m.status}\n${m.stderr}`);
  const rc = m.json.reconstruction ?? {};
  check(rc.agrees === true && rc.rebuilt === rc.declared,
    "§10's declared combination count is rebuilt from §4.2's map and the catalogue, not asserted",
    JSON.stringify(rc));
  check(rc.non_trap_combinations === 26 && rc.trap_block_at_T_max === 8,
    'and both halves of the rebuild are published, so a change to either is visible',
    `non-trap ${rc.non_trap_combinations}, trap ${rc.trap_block_at_T_max}`);
}

// ---- read against skipped ------------------------------------------------------------
{
  const root = dirIn(work, 'r-prefix');
  writeTrace(dirIn(root, 'pilot-x'), 'a.json', { task: 't-note-list', condition: 'c2' });
  const other = dirIn(root, 'scratch-not-a-pilot');
  writeTrace(other, 'b.json', { task: 't-note-list', condition: 'c2' });
  writeTrace(other, 'c.json', { task: 't-note-list', condition: 'c2' });
  writeTrace(other, 'd.json', { task: 't-note-list', condition: 'c2' });
  const m = measure(root, 'prefix');
  const skipped = m.json.read_from?.skipped ?? [];
  check(m.json.realized?.runs === 1,
    'only the pilot directory is read — three traces beside it are not runs of the version',
    `counted ${m.json.realized?.runs} run(s); without the filter it would be 4`);
  check(skipped.length === 1 && skipped[0]?.dir === 'scratch-not-a-pilot' && skipped[0]?.traces === 3,
    'and what was skipped is named with its size, rather than dropped in silence',
    JSON.stringify(skipped));
}

// ---- outside the grid against inside it ----------------------------------------------
{
  const root = dirIn(work, 'r-grid');
  const p = dirIn(root, 'pilot-g');
  // §4.2 runs Repair under C2 only, and Generation under C0, C1 and C2. The
  // same condition is therefore outside the grid for one and inside for the
  // other, which is the whole of what this check has to separate.
  writeTrace(p, 'repair-c1.json', { task: 't-fix-sync', condition: 'c1' });
  writeTrace(p, 'gen-c1.json', { task: 't-note-list', condition: 'c1' });
  const m = measure(root, 'grid');
  const outside = m.json.run_outside_the_registered_grid?.cells ?? [];
  const cells = outside.map((c) => c.cell);
  check(cells.includes('t-fix-sync|c1'),
    'a C1 run on a Repair task is reported as outside the registered grid',
    `outside: ${JSON.stringify(cells)}`);
  check(!cells.includes('t-note-list|c1'),
    'and a C1 run on a Generation task is not — §4.2 assigns it there',
    `t-note-list|c1 was called outside the grid: ${JSON.stringify(cells)}`);
  const entry = outside.find((c) => c.cell === 't-fix-sync|c1');
  check(!!entry && /Repair/.test(entry.why) && /c2/.test(entry.why),
    'the reason names the type and the conditions §4.2 does assign it',
    JSON.stringify(entry));
}

// ---- the s_base floor, at it and under it --------------------------------------------
{
  const root = dirIn(work, 'r-floor');
  const p = dirIn(root, 'pilot-f');
  for (let s = 1; s <= 5; s += 1) writeTrace(p, `five-${s}.json`, { task: 't-note-list', condition: 'c2', seed: s });
  for (let s = 1; s <= 4; s += 1) writeTrace(p, `four-${s}.json`, { task: 't-tally-board', condition: 'c2', seed: s });
  const m = measure(root, 'floor');
  const cellsOf = m.json.realized?.cells ?? {};
  check(cellsOf['t-note-list|c2']?.meets_s_base_floor === true
    && cellsOf['t-note-list|c2']?.seeds === 5,
    'a cell with five distinct seeds meets the s_base floor',
    JSON.stringify(cellsOf['t-note-list|c2']));
  check(cellsOf['t-tally-board|c2']?.meets_s_base_floor === false,
    'and one with four does not — the floor is read from the seeds, not from the run count',
    JSON.stringify(cellsOf['t-tally-board|c2']));
  check(m.json.shortfall?.cells_meeting_the_s_base_floor === 1,
    'the shortfall counts the cells that reach it',
    `counted ${m.json.shortfall?.cells_meeting_the_s_base_floor}`);
}

// ---- dropped, per framework ----------------------------------------------------------
{
  const root = dirIn(work, 'r-dropped');
  const p = dirIn(root, 'pilot-d');
  writeTrace(p, 'a.json', { task: 't-note-list', condition: 'c2', framework: 'react' });
  writeTrace(p, 'b.json', { task: 't-note-list', condition: 'c2', framework: 'vue' });
  writeTrace(p, 'c.json', { task: 't-tally-board', condition: 'c2', framework: 'vue' });
  const m = measure(root, 'dropped');
  const d = m.json.dropped?.by_framework ?? {};
  const reactCells = d.react?.cells ?? [];
  const vueCells = d.vue?.cells ?? [];
  const everywhere = m.json.dropped?.everywhere ?? [];
  check(d.react?.count === (d.vue?.count ?? -99) + 1,
    'a framework that ran one cell fewer has one dropped cell more',
    `react ${d.react?.count}, vue ${d.vue?.count}`);
  check(!vueCells.includes('t-tally-board|c2') && reactCells.includes('t-tally-board|c2'),
    'and the cell one framework ran is dropped for the other and not for it',
    `react ${reactCells.includes('t-tally-board|c2')}, vue ${vueCells.includes('t-tally-board|c2')}`);
  check(everywhere.length === (d.react?.count ?? 0) - 1,
    'dropped-everywhere is the cells no framework reached',
    `everywhere ${everywhere.length}, react ${d.react?.count}`);
}

// ---- the carve-out follows the catalogue, not a list in the tool ---------------------
{
  const root = dirIn(work, 'r-carve');
  writeTrace(dirIn(root, 'pilot-c'), 'a.json', { task: 't-note-list', condition: 'c1' });
  const m = measure(root, 'carve');
  const carve = m.json.theta_sat_carve_out ?? {};
  const ids = Object.keys(carve).sort();
  check(ids.length === 2 && ids.includes('t-note-list') && ids.includes('t-tally-board'),
    "the θ_sat carve-out's two L1 Generation tasks come from the catalogue's type and level",
    `carve-out names ${JSON.stringify(ids)}`);
  check(carve['t-note-list']?.realized_seeds === 1 && carve['t-tally-board']?.realized_runs === 0,
    'and each carries what it actually got against the 20 seeds per variant it needs',
    JSON.stringify(carve));
}

// ---- nothing to read refuses ----------------------------------------------------------
{
  const root = dirIn(work, 'r-empty');
  dirIn(root, 'scratch-only');
  const m = measure(root, 'empty');
  check(m.status === 2, 'a traces root with no pilot directory is refused, not summarised as zero', `exit ${m.status}`);
}

if (existsSync(work)) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }
console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
