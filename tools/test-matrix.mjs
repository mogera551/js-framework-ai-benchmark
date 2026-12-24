#!/usr/bin/env node
// The self-test of §4.1's matrix per framework and §10-1's allocation rules
// (tools/lib/matrix.mjs, tools/lib/allocation.mjs; audit §320).
//
//   node tools/test-matrix.mjs
//
// WHAT IT HOLDS. A framework's matrix is the selected non-trap tasks and the trap
// tasks at its own placements, refused where a placement has no task or two, a
// placed task does not say it is selected, or a selected trap task is placed
// nowhere. 0.9's allocation rule still reproduces the frozen harness-0.9.json and
// its digest; 1.1's runs P's C0 cells at the recommendation, reads the public
// variants off variant_split and puts the held-out variant's cells beside the
// allocation; a harness object taken under 1.1's rule carries each framework's
// cells in its identity; the scorer reads the selection the tasks object names.

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  matrixByFramework, matrixUnion, selectionFile, selectionFileOf, frozenMatrixOf, liveMatrix, FRAMEWORKS,
} from './lib/matrix.mjs';
import {
  allocationCells, heldOutCells, runsPerPoint, PER_POINT, PER_POINT_BY_RULE, HELD_OUT_PER_POINT, ruleOf, frozenCellsOf, frozenHeldOutOf, reproduceAllocation,
} from './lib/allocation.mjs';
import { frozenDigest, harnessIdentity, canonical } from './lib/frozen-digest.mjs';
import { loadTrap } from './score/lib/trap.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
let failures = 0;
let ran = 0;
const check = (ok, why) => { ran++; if (ok) console.log(`ok    ${why}`); else { failures++; console.log(`FAIL  ${why}`); } };
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };

// ---- a fixture: two frameworks placing different trap tasks ------------------------
const M = {
  'g-one': { type: 'Generation', level: 'L1', selected: true, variant_split: { public: ['variants/v1.md', 'variants/v2.md'], held_out: ['variants/v3.md'] } },
  'm-one': { type: 'Modification', level: 'L4', selected: true, variant_split: { public: ['variants/v1.md', 'variants/v2.md'], held_out: ['variants/v3.md'] } },
  'cand': { type: 'Generation', level: 'L3', selected: false, variant_split: { public: ['variants/v1.md', 'variants/v2.md'], held_out: ['variants/v3.md'] } },
  'trap-a': { type: 'Trap', level: 'L1', targets_norm: 'n-a', selected: true, variant_split: { public: ['variants/v1.md', 'variants/v2.md'], held_out: ['variants/v3.md'] } },
  'trap-b': { type: 'Trap', level: 'L2', targets_norm: 'n-b', selected: true, variant_split: { public: ['variants/v1.md', 'variants/v2.md'], held_out: ['variants/v3.md'] } },
  'trap-c': { type: 'Trap', level: 'L2', targets_norm: 'n-c', selected: false, variant_split: { public: ['variants/v1.md', 'variants/v2.md'], held_out: ['variants/v3.md'] } },
};
const ids = Object.keys(M).sort();
const of = (over = {}) => (id) => ({ ...M[id], ...(over[id] ?? {}) });
const sel = (x, y) => ({ by_framework: { x: { selection: x }, y: { selection: y } } });
const SEL = sel([{ norm: 'n-a', level: 'L1' }, { norm: 'n-b', level: 'L2' }], [{ norm: 'n-b', level: 'L2' }]);

const by = matrixByFramework({ ids, manifestOf: of(), selection: SEL, frameworks: ['x', 'y'] });
check(canonical(by.x) === canonical(['g-one', 'm-one', 'trap-a', 'trap-b']), "a framework's matrix is the selected non-trap tasks and the trap tasks at its placements, in task order");
check(canonical(by.y) === canonical(['g-one', 'm-one', 'trap-b']), "another framework's matrix holds its own placements only");
check(!by.x.includes('cand'), 'a candidate whose manifest does not say selected stays out of every matrix');
check(canonical(matrixUnion(ids, by)) === canonical(['g-one', 'm-one', 'trap-a', 'trap-b']), 'the union is the tasks some framework runs');
check(throws(() => matrixByFramework({ ids, manifestOf: of(), selection: sel([{ norm: 'n-z', level: 'L1' }], []), frameworks: ['x', 'y'] }), /0 trap task/), 'a placement no trap task carries is refused');
check(throws(() => matrixByFramework({ ids, manifestOf: of({ 'trap-c': { targets_norm: 'n-b', selected: true } }), selection: SEL, frameworks: ['x', 'y'] }), /2 trap task/), 'a placement two trap tasks carry is refused');
check(throws(() => matrixByFramework({ ids, manifestOf: of({ 'trap-b': { selected: false } }), selection: SEL, frameworks: ['x', 'y'] }), /does not say it is selected/), 'a placed trap task whose manifest does not say selected is refused');
check(throws(() => matrixByFramework({ ids, manifestOf: of({ 'trap-c': { selected: true } }), selection: SEL, frameworks: ['x', 'y'] }), /places none of them/), 'a selected trap task no framework places is refused');
check(throws(() => matrixByFramework({ ids, manifestOf: of(), selection: SEL, frameworks: ['x', 'z'] }), /no placements for z/), 'a framework the selection does not cover is refused');

// ---- the selection file a version names ---------------------------------------------
check(selectionFile('0.9') === 'catalog/trap-selection.json' && selectionFile('1.1') === 'catalog/trap-selection-1.1.json', "0.9 froze catalog/trap-selection.json; a later version writes its own");
check(selectionFileOf({ files: { 'catalog/trap-levels.json': {}, 'catalog/trap-selection-1.1.json': {} } }) === 'catalog/trap-selection-1.1.json', 'a tasks object naming 1.1\'s selection is read as naming it');
check(selectionFileOf(read('catalog/tasks-0.9.json')) === 'catalog/trap-selection.json', "0.9's frozen tasks object names 0.9's selection");
check(throws(() => selectionFileOf({ files: { 'catalog/trap-selection.json': {}, 'catalog/trap-selection-1.1.json': {} } }), /names 2 trap selections/), 'a tasks object naming two selections is refused');

// ---- a frozen tasks object's matrix --------------------------------------------------
const t09 = read('catalog/tasks-0.9.json');
check(FRAMEWORKS.every((fw) => canonical(frozenMatrixOf(t09, fw)) === canonical(t09.matrix_tasks)), "0.9's object gives every framework its one list");
check(canonical(frozenMatrixOf({ matrix_tasks: ['a', 'b'], matrix_by_framework: { x: ['a'] } }, 'x')) === canonical(['a']), "an object carrying matrix_by_framework gives a framework its own");
check(throws(() => frozenMatrixOf({ matrix_by_framework: { x: ['a'] } }, 'y'), /no matrix for y/), 'an object holding no matrix for a framework is refused');

// ---- 0.9's rule, unchanged -------------------------------------------------------------
const h09 = read('catalog/harness-0.9.json');
const live = (id) => read(`tasks/${id}/task.json`);
check(ruleOf(h09) === '0.9', "0.9's harness object records no rule and is read under 0.9's");
check(canonical(allocationCells(t09.matrix_tasks, live)) === canonical(h09.allocation.cells), "0.9's rule over 0.9's matrix still yields the cells harness-0.9.json froze");
check(runsPerPoint(h09.allocation.cells, 'floor') === PER_POINT.floor && runsPerPoint(h09.allocation.cells, 'recommended') === PER_POINT.recommended, "0.9's cells are 560 runs at the floor and 800 at the recommendation");
check(frozenDigest(harnessIdentity(h09)) === h09.digest, "0.9's harness object still hashes to its digest with 1.1's fields in the identity");
check(reproduceAllocation(h09, (fw) => frozenMatrixOf(t09, fw), live, FRAMEWORKS).length === 0, "reproduceAllocation holds 0.9's frozen pair");
check(FRAMEWORKS.every((fw) => frozenCellsOf(h09, fw) === h09.allocation.cells) && frozenHeldOutOf(h09, 'react').length === 0, "0.9's object gives every framework its one list of cells and no held-out cells");

// ---- 1.1's rule ----------------------------------------------------------------------------
const x11 = allocationCells(by.x, of(), { rule: '1.1' });
const c0 = x11.filter((c) => c.task === 'g-one' && c.condition === 'c0');
check(c0.length === 2 && c0.every((c) => c.seeds.floor === 10 && c.seeds.recommended === 10), "1.1: P's C0 cells run s_base's recommended 10 at either allocation");
const c2 = x11.filter((c) => c.task === 'g-one' && c.condition === 'c2');
check(c2.every((c) => c.seeds.floor === 5 && c.seeds.recommended === 10), "1.1: the other Generation cells keep the floor and the recommendation");
const carve = x11.filter((c) => c.task === 'g-one' && c.tau === 32000);
check(carve.every((c) => c.seeds.floor === 20), '1.1: the L1 carve-out stays at 20 a variant');
check(canonical([...new Set(x11.map((c) => c.variant))]) === canonical(['v1', 'v2']), "1.1: the scored cells read the two variants variant_split names public");
const trapX = x11.filter((c) => c.type === 'Trap');
const trapY = allocationCells(by.y, of(), { rule: '1.1' }).filter((c) => c.type === 'Trap');
check(trapX.every((c) => c.seeds.floor === 30) && trapY.every((c) => c.seeds.floor === 60), "1.1: s_trap is ⌈60 / n_trap⌉ over the framework's own trap row (30 at two, 60 at one)");
check(throws(() => allocationCells(by.x, of({ 'g-one': { variant_split: { public: ['variants/v1.md'], held_out: ['variants/v2.md'] } } }), { rule: '1.1' }), /n_para = 2/), "1.1: a task naming one public variant is refused (0.9's split)");
check(canonical(allocationCells(by.x, of())) === canonical(allocationCells(by.x, of(), { rule: '0.9' })) && allocationCells(by.x, of()).find((c) => c.condition === 'c0').seeds.floor === 5, "0.9's rule stays the default: C0 at the floor");
check(throws(() => allocationCells(by.x, of(), { rule: '2.0' }), /no allocation rule/), 'an unknown rule is refused');

const held = heldOutCells(by.y, of());
check(held.length === by.y.length && held.every((c) => c.condition === 'c2' && c.variant === 'v3' && c.seeds.floor === 5 && c.seeds.recommended === 5 && c.held_out === true), "1.1: one held-out cell a task, C2, v3, s_base's floor at either allocation");
check(throws(() => heldOutCells(by.y, of({ 'g-one': { variant_split: { public: ['variants/v1.md', 'variants/v2.md'], held_out: [] } } })), /0 held-out/), 'a task naming no held-out variant is refused');
check(throws(() => heldOutCells(by.y, of({ 'g-one': { variant_split: { public: ['variants/v1.md', 'variants/v2.md'], held_out: ['variants/v2.md'] } } })), /both sides/), 'a variant on both sides is refused');
// §10 of 1.1's text, whose figures a freeze holds its cells to (audit §340).
const text11 = readFileSync(join(ROOT, 'docs', 'AOI-spec-1.1.md'), 'utf8');
const s10 = text11.slice(text11.indexOf('\n## 10. '), text11.indexOf('\n## 11. '));
const p11 = PER_POINT_BY_RULE['1.1'];
check(s10.includes(`**${p11.floor} at every n_trap from 1 to T_max and`) && s10.includes(`the recommendation is **${p11.recommended} and`), "§10 of 1.1's text states the per-point figures the tools hold 1.1's cells to");
check(s10.includes(`**${HELD_OUT_PER_POINT} per framework × model at either allocation**`), "§10 of 1.1's text states the held-out variant's runs");

// On the live tasks, which 1.1 has rotated (v1 and v2 public, v3 held out; audit §322):
const lm = liveMatrix(ROOT, '1.1');
const rotated = lm.manifestOf;
check(lm.union.every((id) => canonical(rotated(id).variant_split.public) === canonical(['variants/v1.md', 'variants/v2.md']) && canonical(rotated(id).variant_split.held_out) === canonical(['variants/v3.md'])),
  'live: every task some framework runs names v1 and v2 public and v3 held out');
check(FRAMEWORKS.every((fw) => heldOutCells(lm.byFramework[fw], rotated).every((c) => c.variant === 'v3')) && FRAMEWORKS.every((fw) => ['floor', 'recommended'].every((a) => runsPerPoint(heldOutCells(lm.byFramework[fw], rotated), a) === HELD_OUT_PER_POINT)),
  "live: the held-out cells run v3, 80 runs per framework × model over 1.0's sixteen");
const perFw = Object.fromEntries(FRAMEWORKS.map((fw) => [fw, allocationCells(lm.byFramework[fw], rotated, { rule: '1.1' })]));
const nonTrap = (fw) => lm.byFramework[fw].filter((id) => lm.manifestOf(id).type !== 'Trap');
check(FRAMEWORKS.every((fw) => canonical(nonTrap(fw)) === canonical(nonTrap('react'))), 'live: every framework runs the same non-trap tasks');
const placed = read('catalog/trap-selection-1.1.json').by_framework;
check(FRAMEWORKS.every((fw) => lm.byFramework[fw].filter((id) => lm.manifestOf(id).type === 'Trap').length === placed[fw].selection.length), "live: each framework's trap tasks are its placements in 1.1's selection");
check(FRAMEWORKS.some((fw) => canonical(lm.byFramework[fw]) !== canonical(lm.byFramework.react)), 'live: the matrices are not the same across the panel (§304)');
const g = nonTrap('react').filter((id) => lm.manifestOf(id).type === 'Generation').length;
check(p11.floor === PER_POINT.floor + g * 2 * 5 && FRAMEWORKS.every((fw) => runsPerPoint(perFw[fw], 'floor') === p11.floor && runsPerPoint(perFw[fw], 'recommended') === p11.recommended),
  `live: 1.1's rule over 1.0's sixteen gives §10's ${p11.floor} at the floor (P's ${g} Generation C0 cells × 2 variants at 10) and ${p11.recommended} at the recommendation, at every framework`);

// ---- a harness object taken under 1.1's rule ------------------------------------------------
const h11 = {
  version: '1.1', self: 'x', modules: {}, pair_specs: {},
  allocation: {
    cells: [], per_point: { floor: 1, recommended: 2 }, rule_version: '1.1',
    by_framework: { x: { cells: x11, per_point: {} }, y: { cells: allocationCells(by.y, of(), { rule: '1.1' }), per_point: {} } },
    held_out: { x: heldOutCells(by.x, of()), y: heldOutCells(by.y, of()) },
  },
};
const d11 = frozenDigest(harnessIdentity(h11));
const moved = structuredClone(h11); moved.allocation.by_framework.y.cells[0].seeds.floor += 1;
const movedHeld = structuredClone(h11); movedHeld.allocation.held_out.x[0].variant = 'v4';
check(frozenDigest(harnessIdentity(moved)) !== d11 && frozenDigest(harnessIdentity(movedHeld)) !== d11, "1.1's identity covers each framework's cells and its held-out cells");
const tObj = { matrix_by_framework: by };
check(reproduceAllocation(h11, (fw) => frozenMatrixOf(tObj, fw), of(), ['x', 'y']).length === 0, 'reproduceAllocation holds a 1.1 pair');
check(reproduceAllocation(moved, (fw) => frozenMatrixOf(tObj, fw), of(), ['x', 'y']).some((p) => /y's matrix/.test(p)), 'reproduceAllocation names the framework whose cells moved');
check(reproduceAllocation(movedHeld, (fw) => frozenMatrixOf(tObj, fw), of(), ['x', 'y']).some((p) => /held-out/.test(p)), 'reproduceAllocation names moved held-out cells');
check(canonical(frozenCellsOf(h11, 'y')) === canonical(h11.allocation.by_framework.y.cells) && frozenHeldOutOf(h11, 'x').length === by.x.length, "a 1.1 object gives a framework its own cells and held-out cells");
check(throws(() => frozenCellsOf(h11, 'z'), /no allocation for z/), 'a 1.1 object holding no cells for a framework is refused');

// ---- the scorer reads the selection the tasks object names ------------------------------------
const named11 = { files: { 'catalog/trap-selection-1.1.json': { sha256: null }, 'corpus/gold-sets.json': { sha256: null } } };
const trap11 = loadTrap({ root: ROOT, tasksFile: named11 });
check(canonical(trap11.byFramework.solid.selection) === canonical(placed.solid.selection), "loadTrap reads 1.1's selection where the tasks object names it");
check(canonical(loadTrap({ root: ROOT, tasksFile: t09 }).byFramework.solid.selection) === canonical(read('catalog/trap-selection.json').by_framework.solid.selection), "loadTrap reads 0.9's selection for 0.9's object");
check(throws(() => loadTrap({ root: ROOT, tasksFile: { files: { 'catalog/trap-selection-1.1.json': { sha256: '0'.repeat(64) } } } }), /not the file tasks@v froze/), 'a selection that is not the file the tasks object froze is refused');

console.log(`\n${ran - failures}/${ran} passed`);
process.exit(failures ? 1 : 0);
