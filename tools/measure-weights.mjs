#!/usr/bin/env node
// §7.5's effective-weight norm, checked at the exclusion set §12 Stage 4(b)
// settles.
//
//   node tools/measure-weights.mjs [--slice corpus/slice-0.9.json]
//                                  [--selection catalog/trap-selection.json]
//                                  [--exclusions "<pair>;<pair>"] [--version 0.9]
//                                  [--out corpus/weights-0.9.json]
//
// WHAT IT COMPUTES (§7.5's effective-weight table row). E(c,i) = wᵢ × s(i,c),
// the movement in the composite that a full-scale movement of axis i's
// contribution originating in cell c would produce. A cell's total is the sum
// over axes; the design norm is that no cell's total exceeds e_cap times its
// uniform share, a cell holding k tasks having a uniform share of k·u, where u
// is the distributable total over the version's full-matrix task count. The
// weights are the RESCALED MARGINAL ones for I and R_effective (§7.1's marginal
// table): I's marginal is w_I + w_R and lands on no cell, R_effective's is
// w_R·(w_I + w_R)/w_I and lands on the trap row.
//
// HOW AN EXCLUSION MOVES IT (§7.1). An excluded (view, cell) pair takes the
// cell out of that view's aggregation and the view's weight is renormalized
// over the cells that remain; if every cell of a view is excluded, the view
// leaves its axis and the remaining intra-axis view weights are renormalized
// over the views that survive; if every view of an axis is excluded, the
// version cannot be published with the axis as it stands — that is reported
// here, not resolved. D is pooled: an excluded D pair removes that cell's runs
// from D's pool rather than renormalizing a cell weight.
//
// TWO READINGS. The composite of §7.2 multiplies the scored sum by
// π = 100/(100 − W_dem) over the demoted set X, so every axis outside X carries
// π times its weight and an axis in X carries none. X ⊆ {D, L}. D enters for
// every framework of a version whose judge cannot be shown valid, and §4.5-d
// sends a version with no validated out-of-class class there; every pool task
// with a pair set registers that branch as the one that applies, which this
// tool reads from the manifests. So the VERSION'S READING is X = {D} when every
// such manifest says so, and the NOMINAL READING (X = ∅) is published beside
// it, D's share of a Generation cell given as the envelope §7.5 works it on —
// split by task count at equal green rates, and every green in the one cell.
//
// WHICH BREACHES TRIGGER WHAT (§7.5). A breach whose size is fixed by the
// weights alone is cleared at the Stage 4 settlement, the view weights revised
// before `excluded@v` freezes; a breach whose size is a per-framework quantity
// — R's placement on the trap row, which follows the framework's silent set,
// and D's share of a Generation cell, which follows its greens — is published
// and is a revision candidate for the next version, never a trigger. A cell is
// classed per-framework here when an R or D term lands on it.

import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--version', '--slice', '--exclusions', '--selection', '--out'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BS = String.fromCharCode(92);
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};
const refuse = (why) => { console.error(`NOT READ: ${why}`); process.exit(2); };
const round = (x, d = 4) => (x === null || x === undefined || !Number.isFinite(x) ? x ?? null : Number(x.toFixed(d)));
const shown = (p) => (p.startsWith(ROOT) ? p.slice(ROOT.length + 1).split(BS).join('/') : p);

const VERSION = flag('--version', '0.9');
if (VERSION !== '0.9') refuse(`no registered weights for version ${VERSION} here; the norm is checked at 0.9`);

// ---- what is registered ---------------------------------------------------------
// §7.1's provisional-weights table (the axis weights) and §6.4's intra-axis view
// weights row and e_cap row. The digits are the registry's; this file carries
// them because it has nothing else to read them from, and each is named by the
// row it comes from.
const REGISTERED = {
  axis: { V: 20, K: 15, I: 13, R: 12, L: 10, D: 8, T: 7, A: 5, P: 10 }, // §7.1
  views: { // §6.4, intra-axis view weights
    V: { StG: 1 / 2, EOR: 1 / 4, reg: 1 / 4 },
    K: { ctx: 1 / 2, touch: 1 / 2 },
    L: { H: 1 / 2, Ttau: 1 / 2 },
    T: { mig: 1 / 2, mix: 1 / 2 },
    P: { main: 1 },
    A: { main: 1 },
  },
  e_cap: 2, // §6.4
  t_max: 4, // §6.4 / §4.1
};
const w = REGISTERED.axis;
const MARGINAL = { ...w, I: w.I + w.R, R: (w.R * (w.I + w.R)) / w.I }; // §7.1's marginal table

// §4.1's selection: fifteen cells, sixteen tasks. The trap row is one cell per
// level, holding as many tasks as the framework's selection places there.
const NON_TRAP = [
  ['Generation L1', 2], ['Generation L2', 1], ['Generation L3', 1],
  ['Repair L2', 1], ['Repair L3', 1],
  ['Migration L2', 1], ['Migration L3', 1],
  ['Comprehension L2', 1], ['Comprehension L3', 1],
  ['Modification L3', 1], ['Modification L4', 1],
];
const TRAP_LEVELS = ['L1', 'L2', 'L3', 'L4'];
const MATRIX_TASKS = NON_TRAP.reduce((n, [, k]) => n + k, 0) + REGISTERED.t_max; // 16
const GENERATION = ['Generation L1', 'Generation L2', 'Generation L3'];

// Which cells each view is aggregated over. §4.2 assigns the primary
// measurements to types; §5.2-K and §7.1 give K's two sides their cells (the
// touch side is structurally excluded at Comprehension, whose tasks edit no
// file); §5.2-A puts A on C2 and C3 and takes the Comprehension cells out
// structurally, so A's cells are every other cell the framework runs.
const VIEW_CELLS = {
  V: { StG: ['Repair L2', 'Repair L3'], EOR: ['Repair L2', 'Repair L3'], reg: ['Modification L3', 'Modification L4'] },
  K: { ctx: ['Comprehension L2', 'Comprehension L3', 'Modification L3', 'Modification L4'], touch: ['Modification L3', 'Modification L4'] },
  L: { H: GENERATION, Ttau: GENERATION },
  T: { mig: ['Migration L2', 'Migration L3'], mix: ['Migration L2', 'Migration L3'] },
  P: { main: GENERATION },
  A: { main: null }, // per framework: every non-Comprehension cell, the trap cells its selection occupies
};

// The exclusion set's labels, as tools/measure-slice.mjs writes them.
const VIEW_OF_LABEL = {
  K_ctx: ['K', 'ctx'], K_touch: ['K', 'touch'], V_reg: ['V', 'reg'], V_StG: ['V', 'StG'], V_EOR: ['V', 'EOR'],
  L_H: ['L', 'H'], L_Ttau: ['L', 'Ttau'], T_mig: ['T', 'mig'], T_mix: ['T', 'mix'], A: ['A', 'main'], P: ['P', 'main'], D: ['D', null],
};

// ---- the inputs -------------------------------------------------------------------
const slicePath = resolve(ROOT, flag('--slice', `corpus/slice-${VERSION}.json`));
let exclusionLabels;
let exclusionFrom;
if (flag('--exclusions', null) !== null) {
  exclusionLabels = flag('--exclusions', '').split(';').map((s) => s.trim()).filter(Boolean);
  exclusionFrom = '--exclusions';
} else {
  if (!existsSync(slicePath)) refuse(`${slicePath} does not exist — the norm is checked at the exclusion set tools/measure-slice.mjs settles`);
  const slice = JSON.parse(readFileSync(slicePath, 'utf8'));
  if (slice.version !== VERSION) refuse(`${shown(slicePath)} was read for ${slice.version}, and this is ${VERSION}`);
  if (!Array.isArray(slice.exclusion_set?.settled)) refuse(`${shown(slicePath)} carries no settled exclusion set`);
  if (slice.not_computed?.D) refuse(`${shown(slicePath)} has D not computed; read it with --d first, so the set is the whole one`);
  exclusionLabels = slice.exclusion_set.settled;
  exclusionFrom = shown(slicePath);
}
const excluded = exclusionLabels.map((label) => {
  const m = /^(\S+) × (.+?) \(([^)]*)\)$/.exec(label);
  if (!m) refuse(`an exclusion label this tool cannot read: ${label}`);
  const view = VIEW_OF_LABEL[m[1]];
  if (!view) refuse(`an exclusion on a view this tool does not model: ${label}`);
  return { label, axis: view[0], view: view[1], cell: m[2] };
});
const isExcluded = (axis, view, cell) => excluded.some((e) => e.axis === axis && e.view === view && e.cell === cell);

const selectionPath = resolve(ROOT, flag('--selection', 'catalog/trap-selection.json'));
if (!existsSync(selectionPath)) refuse(`${selectionPath} does not exist`);
const selection = JSON.parse(readFileSync(selectionPath, 'utf8'));
const frameworks = Object.keys(selection.by_framework ?? {});
if (!frameworks.length) refuse(`${shown(selectionPath)} holds no framework's selection`);

// The version's X: D is in it when every pool task with a pair set registers
// §4.5-d's no-validated-out-of-class branch as the one that applies.
const TASKS_DIR = process.env.AOI_TASKS_DIR || join(ROOT, 'tasks');
const findKey = (o, key) => {
  if (!o || typeof o !== 'object') return null;
  if (key in o) return o[key];
  for (const v of Object.values(o)) { const r = findKey(v, key); if (r !== null) return r; }
  return null;
};
const pairTasks = existsSync(TASKS_DIR) ? readdirSync(TASKS_DIR).filter((t) => existsSync(join(TASKS_DIR, t, 'pairs', 'in-class.json'))) : [];
const branchSays = pairTasks.map((t) => {
  const m = JSON.parse(readFileSync(join(TASKS_DIR, t, 'task.json'), 'utf8'));
  const text = String(findKey(m, 'the_branch_that_applies') ?? '');
  return { task: t, demotes_D: /declared not measurable for the version/.test(text) && /this one applies/.test(text) };
});
const dDemoted = pairTasks.length > 0 && branchSays.every((b) => b.demotes_D);

// ---- one framework, one reading ------------------------------------------------------
function trapCells(fw) {
  const sel = selection.by_framework[fw]?.selection ?? [];
  const m = new Set(sel.map((s) => s.norm)).size;
  const levelsOf = new Map();
  for (const s of sel) { if (!levelsOf.has(s.norm)) levelsOf.set(s.norm, new Set()); levelsOf.get(s.norm).add(s.level); }
  return TRAP_LEVELS.map((lv) => {
    const here = sel.filter((s) => s.level === lv);
    // R's inner mean is over norms, then over the levels each anchors (§5.2-R):
    // a cell's share is Σ over the norms anchoring that level of (1/m)·(1/L_j).
    const rShare = m ? here.reduce((a, s) => a + (1 / m) * (1 / levelsOf.get(s.norm).size), 0) : 0;
    return { cell: `Trap ${lv}`, tasks: here.length, rShare };
  }).filter((c) => c.tasks > 0);
}

function reading(fw, X) {
  const traps = trapCells(fw);
  const cells = [...NON_TRAP.map(([cell, tasks]) => ({ cell, tasks })), ...traps.map(({ cell, tasks }) => ({ cell, tasks }))];
  const W_dem = [...X].reduce((a, i) => a + w[i], 0);
  const pi = 100 / (100 - W_dem);
  const weightOf = (i) => (X.has(i) ? 0 : MARGINAL[i] * pi);
  const E = Object.fromEntries(cells.map((c) => [c.cell, {}]));
  const views = {};
  const problems = [];
  const add = (cell, axis, x) => { E[cell][axis] = (E[cell][axis] ?? 0) + x; };

  for (const axis of ['V', 'K', 'L', 'T', 'P', 'A']) {
    if (X.has(axis)) continue;
    const surviving = {};
    for (const [view, base] of Object.entries(REGISTERED.views[axis])) {
      const declared = axis === 'A'
        ? cells.map((c) => c.cell).filter((c) => !c.startsWith('Comprehension'))
        : VIEW_CELLS[axis][view];
      const remain = declared.filter((c) => !isExcluded(axis, view, c));
      if (remain.length) surviving[view] = { base, cells: remain };
    }
    const total = Object.values(surviving).reduce((a, v) => a + v.base, 0);
    if (!total) { problems.push(`every view of ${axis} is excluded — §7.1: the version is not published with ${axis} as it stands`); continue; }
    views[axis] = {};
    for (const [view, v] of Object.entries(surviving)) {
      const share = v.base / total;
      views[axis][view] = { weight: round(share), cells: v.cells };
      for (const c of v.cells) add(c, axis, (weightOf(axis) * share) / v.cells.length);
    }
  }
  if (!X.has('R')) for (const t of traps) add(t.cell, 'R', weightOf('R') * t.rShare);

  // D, pooled by green count over the Generation cells its pool keeps.
  const dCells = X.has('D') ? [] : GENERATION.filter((c) => !isExcluded('D', null, c));
  const dTasks = dCells.reduce((a, c) => a + cells.find((x) => x.cell === c).tasks, 0);

  const distributable = Object.keys(MARGINAL).filter((i) => i !== 'I').reduce((a, i) => a + weightOf(i), 0);
  const u = distributable / MATRIX_TASKS;
  const rows = cells.map((c) => {
    const parts = Object.fromEntries(Object.entries(E[c.cell]).map(([k, v]) => [k, round(v)]));
    const fixed = Object.values(E[c.cell]).reduce((a, b) => a + b, 0);
    const inD = dCells.includes(c.cell);
    const dEven = inD ? (weightOf('D') * c.tasks) / dTasks : 0;
    const dMax = inD ? weightOf('D') : 0;
    const share = c.tasks * u;
    const bound = REGISTERED.e_cap * share;
    const perFramework = 'R' in E[c.cell] || inD;
    const row = {
      cell: c.cell, tasks: c.tasks, parts, total: round(fixed + dEven), ratio: round((fixed + dEven) / share),
      bound: round(bound), breach: fixed + dEven > bound + 1e-9, class: perFramework ? 'per-framework' : 'weights-alone',
    };
    if (inD) Object.assign(row, { D_even: round(dEven), D_all_greens_here: round(dMax), total_all_greens_here: round(fixed + dMax), ratio_all_greens_here: round((fixed + dMax) / share), breach_all_greens_here: fixed + dMax > bound + 1e-9 });
    return row;
  });
  return { framework: fw, X: [...X], pi: round(pi, 6), distributable: round(distributable), u: round(u), views, rows, problems };
}

// ---- every framework, both readings ------------------------------------------------
const readings = {
  version: { X: dDemoted ? ['D'] : [], ground: dDemoted ? `every pool task with a pair set (${pairTasks.length}) registers §4.5-d's no-validated-out-of-class branch, so D is demoted for every framework by §5.2-D's instrument branch` : 'not every pool task registers that branch, so the version\'s X is read as empty' },
  nominal: { X: [], ground: 'X = ∅: every axis scored, D\'s share of a Generation cell given as an envelope' },
};
for (const r of Object.values(readings)) {
  r.per_framework = frameworks.map((fw) => reading(fw, new Set(r.X)));
  const sig = (x) => JSON.stringify(x.rows);
  r.identical_across_the_panel = r.per_framework.every((x) => sig(x) === sig(r.per_framework[0]));
  const all = r.per_framework.flatMap((x) => x.rows.map((row) => ({ ...row, framework: x.framework })));
  const wa = all.filter((row) => row.class === 'weights-alone');
  const top = wa.reduce((a, b) => (b.ratio > (a?.ratio ?? -1) ? b : a), null);
  r.weights_alone = {
    breaches: wa.filter((row) => row.breach).map((row) => ({ framework: row.framework, cell: row.cell, total: row.total, bound: row.bound, ratio: row.ratio })),
    highest: top ? { cell: top.cell, total: top.total, bound: top.bound, ratio: top.ratio, margin: round(top.bound - top.total) } : null,
  };
  r.per_framework_breaches = all.filter((row) => row.class === 'per-framework' && (row.breach || row.breach_all_greens_here))
    .map((row) => ({ framework: row.framework, cell: row.cell, total: row.total, bound: row.bound, breach: row.breach, total_all_greens_here: row.total_all_greens_here ?? null, breach_all_greens_here: row.breach_all_greens_here ?? null }));
  r.problems = [...new Set(r.per_framework.flatMap((x) => x.problems))];
}
// ---- EVERY DEMOTION SET THE VERSION CAN REACH (carry-forward 15, #31, audit §297, §304)
//
// 0.9 settled the norm at X = {D} and scored nine points of ten at X = {D, L}, where
// two cells stood past e_cap: L's identifiability guard is per framework and
// data-dependent, so X is a per-point result the Stage 4 settlement could not see.
// The norm is now read at every X ⊆ {D, L} the version can reach — with D wherever D
// is demoted for the version, all four subsets otherwise. A weights-alone breach that
// appears only once L is demoted (the same framework and cell hold without L) is
// L-only: it is published and is a revision candidate, and it triggers nothing, L's
// demotion being a per-framework quantity as R's placement is. 1.1 keeps 1.0's
// weights (audit §296), and this is the class that lets it.
const reachableSets = dDemoted ? [['D'], ['D', 'L']] : [[], ['L'], ['D'], ['D', 'L']];
const keyOf = (b) => `${b.framework}|${b.cell}`;
const reachable = reachableSets.map((X) => {
  const per = frameworks.map((fw) => reading(fw, new Set(X)));
  const all = per.flatMap((x) => x.rows.map((row) => ({ ...row, framework: x.framework })));
  return { X, breaches: all.filter((row) => row.class === 'weights-alone' && row.breach).map((row) => ({ framework: row.framework, cell: row.cell, total: row.total, bound: row.bound, ratio: row.ratio })), problems: [...new Set(per.flatMap((x) => x.problems))] };
});
for (const r of reachable) {
  if (!r.X.includes('L')) continue;
  const without = reachable.find((x) => x.X.length === r.X.length - 1 && r.X.filter((i) => i !== 'L').every((i) => x.X.includes(i)));
  const there = new Set((without?.breaches ?? []).map(keyOf));
  for (const b of r.breaches) b.l_only = !there.has(keyOf(b));
}
const triggering = reachable.flatMap((r) => r.breaches.filter((b) => !b.l_only).map((b) => ({ ...b, X: r.X })));
const lOnly = reachable.flatMap((r) => r.breaches.filter((b) => b.l_only).map((b) => ({ ...b, X: r.X })));

const v = readings.version;
const verdict = v.problems.length
  ? { state: 'axis-lost', why: v.problems.join('; ') }
  : triggering.length
    ? { state: 'breach-by-weights', why: `${triggering.length} cell(s) breach on the weights alone at a reachable demotion set; §7.5: the view weights are revised before excluded@v freezes` }
    : { state: 'holds', why: `no cell breaches on the weights alone at any reachable demotion set (${reachableSets.map((x) => `{${x.join(', ')}}`).join(', ')}) but where only a demoted L makes it (${lOnly.length}, published); at the version's reading the highest is ${v.weights_alone.highest.cell} at ${v.weights_alone.highest.ratio} of its uniform share against e_cap ${REGISTERED.e_cap}`, l_only_breaches: lOnly };

const out = {
  _what: '§7.5\'s effective-weight norm at the exclusion set §12 Stage 4(b) settles: E(c,i) per cell, per framework, under the version\'s demoted set and the nominal one, and its breaches at every demotion set the version can reach. It registers nothing.',
  reachable_demotion_sets: reachable,
  measured_by: 'tools/measure-weights.mjs',
  version: VERSION,
  registered: REGISTERED,
  marginal: Object.fromEntries(Object.entries(MARGINAL).map(([k, x]) => [k, round(x)])),
  matrix_tasks: MATRIX_TASKS,
  exclusion_set: { from: exclusionFrom, pairs: exclusionLabels },
  trap_selection: { from: shown(selectionPath), selected_at_utc: selection.selected_at_utc ?? null, not_final: !!selection._not_final },
  d_demoted: { demoted: dDemoted, manifests: branchSays },
  verdict,
  readings,
  conventions: [
    'weights: §7.1 axis weights, I and R_effective at their rescaled marginal values; every axis outside X carries π = 100/(100 − W_dem) times its weight (§7.2), an axis in X none',
    'u = the distributable total (every axis but I) over the full-matrix task count; a cell holding k tasks has a uniform share k·u and a bound e_cap·k·u',
    'a view spreads its weight uniformly over the cells it keeps (cell-uniform, §7.1); a view with no cell left leaves its axis and the axis\'s other view weights are renormalized over the survivors',
    'R lands on the trap cells at Σ over the norms anchoring a level of (1/m)(1/L_j); A on every non-Comprehension cell the framework runs; D on the Generation cells its pool keeps, by green count, given as the even split by task count and as every green in the one cell',
    'a cell carrying an R or D term is classed per-framework (published, a revision candidate); any other cell is weights-alone (a breach is cleared before excluded@v freezes)',
  ],
};
const outPath = resolve(ROOT, flag('--out', `corpus/weights-${VERSION}.json`));
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);

// ---- console ---------------------------------------------------------------------------
console.log(`§7.5 effective-weight norm at ${exclusionLabels.length} excluded pair(s) from ${exclusionFrom}, e_cap ${REGISTERED.e_cap} — read for ${VERSION}`);
for (const [name, r] of Object.entries(readings)) {
  const x = r.per_framework[0];
  console.log(`  ${name} reading: X = {${r.X.join(', ')}}, π ${x.pi}, u ${x.u}${r.identical_across_the_panel ? ' (identical across the panel)' : ''}`);
  for (const row of x.rows) {
    const parts = Object.entries(row.parts).map(([k, val]) => `${k} ${val}`).join(' + ');
    const d = row.D_even !== undefined ? ` (+D ${row.D_even} even, ${row.total_all_greens_here} if every green is here)` : '';
    console.log(`    ${row.cell.padEnd(18)} k ${row.tasks}  ${String(row.total).padStart(7)} / bound ${String(row.bound).padStart(6)}  ratio ${String(row.ratio).padStart(6)}  ${row.class}${row.breach ? '  BREACH' : ''}${d}${parts ? `  [${parts}]` : ''}`);
  }
  if (r.problems.length) console.log(`    ${r.problems.join('; ')}`);
}
console.log(`  verdict (version's reading): ${verdict.state} — ${verdict.why}`);
console.log(`wrote ${shown(outPath)}`);
