#!/usr/bin/env node
// What §10-1's allocation asks for, what this repository actually ran, and
// which combinations were dropped.
//
//   node tools/measure-allocation.mjs [--out corpus/allocation.json]
//
// §10-1 REGISTERS THIS OBLIGATION IN ITS OWN WORDS, and it had never been
// discharged here:
//
//   "The version publishes which combinations were dropped and for which
//    frameworks, beside the record this clause already registers for a check
//    run at an under-resolving allocation, since a framework's realized
//    allocation is otherwise not re-derivable from §10's columns."
//
// So this is not a comparison invented for the audit. It is the record that
// clause asks every version to publish, and the reason it gives is exactly the
// one that applies here: nobody can recover a framework's realized allocation
// from §10's cost columns, because those columns state what a full version
// costs and not what a pilot ran.
//
// THE ONE THING TRANSCRIBED FROM THE SPEC IS §4.2's CONDITION MAP, AND IT IS
// CHECKED RATHER THAN TRUSTED. A table of which conditions each task type runs
// is a literal describing the specification, and this file cannot compute it
// from the repository. What it can do is rebuild §10's declared combination
// count from that map plus the task catalogue plus §10's own C1 convention,
// and refuse to publish if the rebuild misses the declared figure — a
// reconstruction that does not reproduce the number it is reconstructing is
// one whose author got the rule wrong, whatever it then reports.

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { conditionOf } from './lib/condition.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--out', '--traces', '--pilots'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const outPath = flag('--out', join(ROOT, 'corpus', 'allocation.json'));
// resolve, not join: an absolute --traces — a fixture root in a temp
// directory, which is how this tool's own control has to drive it — must
// REPLACE ROOT rather than be pasted onto the end of it. §176 fixed exactly
// this in measure-pilot.mjs and this file reintroduced it.
const tracesRoot = resolve(ROOT, flag('--traces', 'traces/runs'));

// §4.2's "Conditions run" column, and §6.4's / §10's registered figures.
const SPEC = {
  conditions_by_type: {
    Generation: ['c0', 'c1', 'c2'],
    Repair: ['c2'],
    Migration: ['c2', 'c3'],
    Comprehension: ['c2'],
    Trap: ['c2', 'c3'],
    Modification: ['c2'],
  },
  _conditions_source: '§4.2, the Conditions run column (C-mix is a Stage 4 pilot addition and is not a scored condition here)',
  // §10's convention: C1 at the base push budget and C1 at the top of the
  // measured push band are separate combinations, wherever a task runs C1 at
  // all — which §4.2 confines to the Generation tasks.
  c1_counts_twice_for: 'Generation',
  s_base_floor: 5,
  s_base_recommended: 10,
  n_para: 2,
  T_max: 4,
  n_FW: 5,
  n_model: 2,
  declared_combinations: 34,
  floor_runs_per_framework_model: 560,
  recommended_runs_per_framework_model: 800,
  slice_runs_per_framework: 80,
  theta_sat_carve_out: {
    _what: 'the two L1 Generation tasks run C1 at tau_max with 20 seeds per paraphrase variant, because theta_sat is a one-sided bound computed on the worse of the task\'s two variants',
    seeds_per_variant: 20,
    type: 'Generation',
    level: 'L1',
    condition: 'c1',
  },
};

// ---- the catalogue ------------------------------------------------------------------
const taskDir = join(ROOT, 'tasks');
if (!existsSync(taskDir)) { console.error(`no ${taskDir}`); process.exit(2); }
const tasks = [];
for (const d of readdirSync(taskDir)) {
  const p = join(taskDir, d, 'task.json');
  if (!existsSync(p)) continue;
  const t = JSON.parse(readFileSync(p, 'utf8'));
  tasks.push({ id: t.id ?? d, type: t.type ?? null, level: t.level ?? null, selected: t.selected === true });
}
if (!tasks.length) { console.error('no task manifests'); process.exit(2); }

// ---- the registered combination set -------------------------------------------------
// Trap is per framework and bounded by T_max: §4.1 selects at most T_max trap
// tasks for a framework, so the trap block contributes T_max x its conditions
// rather than one combination per authored trap task.
// A non-trap task is in the matrix where its manifest says selected: a pilot
// candidate the adoption criteria have not admitted is authored and not run here
// (tools/lib/matrix.mjs, audit §324).
const nonTrap = tasks.filter((t) => t.type && t.type !== 'Trap' && t.selected);
const trapTasks = tasks.filter((t) => t.type === 'Trap');
const registeredCombinations = [];
for (const t of nonTrap) {
  for (const c of SPEC.conditions_by_type[t.type] ?? []) {
    registeredCombinations.push({ task: t.id, type: t.type, level: t.level, condition: c });
    if (c === 'c1' && t.type === SPEC.c1_counts_twice_for) {
      registeredCombinations.push({ task: t.id, type: t.type, level: t.level, condition: 'c1', budget_point: 'tau_max' });
    }
  }
}
const trapCombinations = SPEC.T_max * (SPEC.conditions_by_type.Trap.length);
const rebuilt = registeredCombinations.length + trapCombinations;

// THE REBUILD IS THE TOOL'S OWN CONTROL. If it misses §10's declared figure the
// rule was read wrong, and everything below would be a comparison against a set
// this file invented.
if (rebuilt !== SPEC.declared_combinations) {
  console.error(`REFUSED: rebuilding §10's task x condition combinations from §4.2's map and the catalogue gives ${rebuilt}, and §10 declares ${SPEC.declared_combinations}.`);
  console.error(`  non-trap combinations (with §10's C1 convention): ${registeredCombinations.length}; trap block at T_max: ${trapCombinations}`);
  console.error('  A reconstruction that does not reproduce the declared figure is one whose author read the rule wrong.');
  process.exit(2);
}

// ---- what was actually run ----------------------------------------------------------
if (!existsSync(tracesRoot)) { console.error(`no ${tracesRoot}`); process.exit(2); }
// ONLY THE PILOTS, AND THE REST NAMED RATHER THAN DROPPED IN SILENCE.
// traces/runs also holds loose smoke traces and the scratch directories this
// repository's own controls create, and the first run of this tool counted one
// of those — eight synthetic runs with no prompt_variant, which put an empty
// string into the list of paraphrase variants and eight runs into a total
// §10-1 asks to be a record of the version's pilots. A filter that hides what
// it excluded is the defect §174 registers; this one reports it.
const PILOT_PREFIX = flag('--pilots', 'pilot-');
const skippedDirs = [];
const runs = [];
for (const d of readdirSync(tracesRoot)) {
  const dir = join(tracesRoot, d);
  let entries;
  try { entries = readdirSync(dir).filter((f) => f.endsWith('.json')); } catch { continue; }
  if (!d.startsWith(PILOT_PREFIX)) { skippedDirs.push({ dir: d, traces: entries.length, why: `not a ${PILOT_PREFIX}* directory` }); continue; }
  for (const f of entries) {
    let t;
    try { t = JSON.parse(readFileSync(join(dir, f), 'utf8')); } catch { continue; }
    if (!t?.run?.task?.id) continue;
    const c = t.run.condition ?? {};
    runs.push({
      pilot: d,
      task: t.run.task.id,
      framework: t.run.framework?.name ?? null,
      condition: conditionOf(c),
      seed: t.run.seed ?? t.run.trial ?? null,
      variant: t.run.prompt_variant ?? null,
    });
  }
}
if (!runs.length) { console.error(`no traces under ${tracesRoot}`); process.exit(2); }

const key = (task, cond) => `${task}|${cond}`;
const realizedCells = new Map();
for (const r of runs) {
  const k = key(r.task, r.condition);
  if (!realizedCells.has(k)) realizedCells.set(k, { runs: 0, frameworks: new Set(), seeds: new Set(), variants: new Set() });
  const cell = realizedCells.get(k);
  cell.runs += 1;
  cell.frameworks.add(r.framework);
  cell.seeds.add(r.seed);
  cell.variants.add(r.variant);
}

// ---- dropped, per framework — what §10-1 asks to be published ------------------------
const frameworks = [...new Set(runs.map((r) => r.framework).filter(Boolean))].sort();
const ranByFramework = new Map(frameworks.map((fw) => [fw, new Set(
  runs.filter((r) => r.framework === fw).map((r) => key(r.task, r.condition)),
)]));
// One entry per registered combination, collapsing §10's two C1 budget points
// back to the one cell a trace can be attributed to: a trace stamps tau, and
// this pilot ran a single push budget, so the two points are not separable here
// and are reported as one dropped cell with the convention named.
const combinationCells = [...new Set(registeredCombinations.map((c) => key(c.task, c.condition)))];
const dropped = {};
for (const fw of frameworks) {
  const ran = ranByFramework.get(fw);
  dropped[fw] = combinationCells.filter((k) => !ran.has(k)).sort();
}
const droppedEverywhere = combinationCells.filter((k) => !runs.some((r) => key(r.task, r.condition) === k)).sort();

// THE OTHER DIRECTION, WHICH §10-1's RECORD NEEDS JUST AS MUCH. A cell can be
// missing from the allocation, and a cell can be run that the allocation does
// not register — §4.2 assigns C1 to the Generation tasks alone, so a C1 run on
// a Comprehension or Modification task is outside the grid, not short of it.
// Reporting only the shortfall would publish half the difference.
const registeredCellSet = new Set(combinationCells);
const outsideGrid = [...realizedCells.keys()].filter((k) => !registeredCellSet.has(k)).sort()
  .map((k) => {
    const [task, condition] = k.split('|');
    const type = tasks.find((t) => t.id === task)?.type ?? null;
    return {
      cell: k,
      type,
      runs: realizedCells.get(k).runs,
      why: type ? `§4.2 runs ${type} under ${(SPEC.conditions_by_type[type] ?? []).join(', ')}` : 'task not in the catalogue',
    };
  });

// ---- the θ_sat carve-out -------------------------------------------------------------
const l1gen = tasks.filter((t) => t.selected && t.type === SPEC.theta_sat_carve_out.type && t.level === SPEC.theta_sat_carve_out.level).map((t) => t.id).sort();
const carveOut = Object.fromEntries(l1gen.map((id) => {
  const cell = realizedCells.get(key(id, SPEC.theta_sat_carve_out.condition));
  return [id, {
    required_seeds_per_variant: SPEC.theta_sat_carve_out.seeds_per_variant,
    realized_runs: cell ? cell.runs : 0,
    realized_seeds: cell ? cell.seeds.size : 0,
    realized_frameworks: cell ? cell.frameworks.size : 0,
  }];
}));

const out = {
  _what: "§10-1's registered publication: what the allocation asks for, what was run, and which combinations were dropped and for which frameworks. This file registers nothing.",
  _obligation: "§10-1: 'The version publishes which combinations were dropped and for which frameworks ... since a framework's realized allocation is otherwise not re-derivable from §10's columns.'",
  measured_by: 'tools/measure-allocation.mjs',
  registered: SPEC,
  reconstruction: {
    _what: "§10's declared task x condition count, rebuilt from §4.2's map, the task catalogue and §10's C1 convention. The tool refuses to publish unless this equals the declared figure.",
    non_trap_combinations: registeredCombinations.length,
    trap_block_at_T_max: trapCombinations,
    rebuilt,
    declared: SPEC.declared_combinations,
    agrees: rebuilt === SPEC.declared_combinations,
  },
  realized: {
    runs: runs.length,
    by_pilot: runs.reduce((m, r) => ({ ...m, [r.pilot]: (m[r.pilot] ?? 0) + 1 }), {}),
    paraphrase_variants: [...new Set(runs.map((r) => r.variant))].sort(),
    frameworks,
    tasks_with_a_run: [...new Set(runs.map((r) => r.task))].length,
    tasks_in_the_catalogue: tasks.length,
    trap_tasks_authored: trapTasks.length,
    trap_runs: runs.filter((r) => trapTasks.some((t) => t.id === r.task)).length,
    conditions: [...new Set(runs.map((r) => r.condition))].sort(),
    cells: Object.fromEntries([...realizedCells.entries()].sort().map(([k, c]) => [k, {
      runs: c.runs, frameworks: c.frameworks.size, seeds: c.seeds.size,
      meets_s_base_floor: c.seeds.size >= SPEC.s_base_floor,
    }])),
  },
  read_from: {
    _what: 'which directories under traces/runs were read as pilots, and which were not.',
    pilot_prefix: PILOT_PREFIX,
    skipped: skippedDirs,
  },
  run_outside_the_registered_grid: {
    _what: "cells this repository ran that §4.2's condition assignment does not register. The allocation record needs both directions: what was not run, and what was run that the grid does not contain.",
    cells: outsideGrid,
    runs: outsideGrid.reduce((n, c) => n + c.runs, 0),
  },
  dropped: {
    _what: 'registered task x condition combinations with no run, per framework of the realized panel.',
    _c1_note: "§10 counts C1 at the base budget and C1 at the top of the band as separate combinations; a trace stamps one tau, and this pilot ran a single push budget, so the two points collapse to one cell here and the count of dropped CELLS is below the count of dropped COMBINATIONS.",
    everywhere: droppedEverywhere,
    by_framework: Object.fromEntries(Object.entries(dropped).map(([fw, l]) => [fw, { count: l.length, cells: l }])),
  },
  shortfall: {
    _what: "§10's columns are per framework x model; this repository ran one model and a partial panel, so the comparison is stated and not reduced to a ratio.",
    floor_runs_per_framework_model: SPEC.floor_runs_per_framework_model,
    realized_runs_total: runs.length,
    realized_runs_per_framework: Object.fromEntries(frameworks.map((fw) => [fw, runs.filter((r) => r.framework === fw).length])),
    cells_meeting_the_s_base_floor: [...realizedCells.values()].filter((c) => c.seeds.size >= SPEC.s_base_floor).length,
    cells_realized: realizedCells.size,
    paraphrase_variants_short_by: Math.max(0, SPEC.n_para - new Set(runs.map((r) => r.variant)).size),
  },
  theta_sat_carve_out: carveOut,
};
writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);

// ---- what it says --------------------------------------------------------------------
console.log(`§10's declared combinations rebuilt from §4.2 and the catalogue: ${rebuilt} vs declared ${SPEC.declared_combinations} — agrees`);
console.log(`  (${registeredCombinations.length} non-trap with §10's C1 convention, ${trapCombinations} from the trap block at T_max = ${SPEC.T_max})`);
console.log(`${LF}realized: ${runs.length} run(s) over ${realizedCells.size} cell(s), ${frameworks.length} framework(s), ` +
  `paraphrase variant(s) ${out.realized.paraphrase_variants.join(', ')} against a registered n_para of ${SPEC.n_para}`);
console.log(`  tasks with a run: ${out.realized.tasks_with_a_run} of ${out.realized.tasks_in_the_catalogue}` +
  `   trap tasks authored: ${out.realized.trap_tasks_authored}, trap runs: ${out.realized.trap_runs}`);
console.log(`  conditions run: ${out.realized.conditions.join(', ')}   (§4.2 also registers c3 for Migration and Trap)`);
console.log(`  cells at or above the s_base floor of ${SPEC.s_base_floor} seeds: ${out.shortfall.cells_meeting_the_s_base_floor} of ${realizedCells.size}`);
if (skippedDirs.length) {
  console.log(`  read only ${PILOT_PREFIX}* directories; skipped ${skippedDirs.map((s) => `${s.dir} (${s.traces} trace(s))`).join(', ')}`);
}
if (outsideGrid.length) {
  console.log(`${LF}run OUTSIDE the registered grid: ${outsideGrid.length} cell(s), ${out.run_outside_the_registered_grid.runs} run(s)`);
  for (const c of outsideGrid) console.log(`  ${c.cell.padEnd(30)} ${String(c.runs).padStart(3)} run(s)  — ${c.why}`);
}
console.log(`${LF}dropped everywhere: ${droppedEverywhere.length} registered cell(s) with no run at all`);
for (const fw of frameworks) console.log(`  ${fw.padEnd(8)} ${dropped[fw].length} dropped`);
console.log(`${LF}θ_sat carve-out (${SPEC.theta_sat_carve_out.seeds_per_variant} seeds per variant, C1 at τ_max):`);
for (const [id, c] of Object.entries(carveOut)) {
  console.log(`  ${id.padEnd(16)} ${c.realized_runs} run(s), ${c.realized_seeds} seed(s), ${c.realized_frameworks} framework(s)`);
}
console.log(`${LF}wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(corpus\/)/, '$1')}`);
