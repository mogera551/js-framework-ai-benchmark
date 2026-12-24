// §10-1's run allocation over a version's matrix (audit §253, §254).
//
// ONE RULE, TWO READERS. tools/freeze-components.mjs freezes what this yields
// into catalog/harness-<v>.json — §2.1 puts the run allocation in the harness
// group, so harness@v identifies it — and tools/pilot.mjs's Stage 5 plan runs the
// frozen cells, refusing where this rule applied to the frozen matrix no longer
// yields them. Until §254 the rule lived in the plan alone and nothing a run
// stamped named it.
//
// THE CELLS. Each type runs the conditions §4.2 assigns it — Generation C0, C1
// at both of §3.2's push points and C2; Repair, Comprehension and Modification
// C2; Migration and Trap C2 and C3 — over both paraphrase variants (n_para 2).
//
// THE SEEDS (§10-1, §10's cost paragraph). s_base per task × condition ×
// variant: 5 at the floor, 10 at the recommendation. Two cells run more: the L1
// Generation tasks under C1 at τ_max run 20 per variant (§10-1's θ_sat
// carve-out, at either allocation), and the trap cells run s_trap = ⌈60 /
// n_trap⌉ per variant and condition (the s_trap row's registered total held at
// 60). At the floor that is 560 runs per framework × model, at the
// recommendation 800 — §10's figures, which PER_POINT states and the readers
// hold the cells to.
//
// 1.1'S RULE (audit §320). Three things differ, each 1.1's text (§10-1, §9-1):
//
//   - The matrix is a framework's own (tools/lib/matrix.mjs): the cells are
//     taken per framework, and s_trap over that framework's n_trap.
//   - P's cells run at the recommendation: a Generation task's C0 cells take
//     s_base's recommended 10 at either allocation (#28, carry-forward 10).
//   - The public variants are the two the task's variant_split names public
//     (n_para 2), and the held-out variant runs beside the allocation, not in it:
//     heldOutCells gives one C2 cell a task at s_base's floor, whichever
//     allocation the scored cells run (#32, carry-forward 17).
//
// 0.9's rule stays the default, so the frozen harness-0.9.json is still checked
// against the rule it was taken under; an object frozen under 1.1's rule records
// it as allocation.rule_version.

import { canonical } from './frozen-digest.mjs';

export const TAU_BASE = 8000; // §3.2's base push budget
export const TAU_MAX = 32000; // §3.2's top of the measured push band
export const CONDITIONS = {
  Generation: [['c0'], ['c1', TAU_BASE], ['c1', TAU_MAX], ['c2']],
  Repair: [['c2']],
  Comprehension: [['c2']],
  Modification: [['c2']],
  Migration: [['c2'], ['c3']],
  Trap: [['c2'], ['c3']],
};
export const VARIANTS = ['v1', 'v2'];
export const PER_POINT = { floor: 560, recommended: 800 };
/**
 * §10's per framework × model figures by rule. 1.1's are over 1.0's sixteen tasks a
 * framework, as 1.1's text states them (audit §340): 0.9's and P's 40 more runs at the
 * floor. A version whose pilot adds a task restates §4.1's matrix and these with it.
 */
export const PER_POINT_BY_RULE = { '0.9': PER_POINT, '1.1': { floor: 600, recommended: 800 } };
/** The held-out variant's runs per framework × model, beside either allocation (§10). */
export const HELD_OUT_PER_POINT = 80;
export const RULES = Object.keys(PER_POINT_BY_RULE);
const N_PARA = 2;
const S_BASE = { floor: 5, recommended: 10 };
const CARVE = 20;

/** A variant's id from a variant_split entry: "variants/v2.md" → "v2". */
const variantId = (entry) => String(entry).replace(/^variants\//, '').replace(/\.md$/, '');

/** The public variants a task's scored cells read under a rule. */
function publicVariants(task, m, rule) {
  if (rule === '0.9') return VARIANTS;
  const pub = (m.variant_split?.public ?? []).map(variantId);
  if (pub.length !== N_PARA) throw new Error(`${task}'s variant_split names ${pub.length} public variant(s), and 1.1's scored cells read n_para = ${N_PARA} (§9-1)`);
  return pub;
}

/**
 * The cells of the allocation, in the order a plan runs them: task (the matrix's
 * order), condition (§4.2's order above), variant. `manifestOf(id)` returns a
 * task's manifest, of which `type` and `level` are read, and under 1.1's rule
 * `variant_split`. `matrix` is one framework's matrix where the rule is 1.1's.
 */
export function allocationCells(matrix, manifestOf, { rule = '0.9' } = {}) {
  if (!RULES.includes(rule)) throw new Error(`no allocation rule ${rule} (${RULES.join(', ')})`);
  const traps = matrix.filter((id) => manifestOf(id).type === 'Trap');
  const sTrap = traps.length ? Math.ceil(60 / traps.length) : 0;
  const cells = [];
  for (const task of matrix) {
    const m = manifestOf(task);
    const conds = CONDITIONS[m.type];
    if (!conds) throw new Error(`${task} is of type ${m.type}, which §4.2 assigns no condition here`);
    for (const [condition, tau] of conds) {
      for (const variant of publicVariants(task, m, rule)) {
        const seeds = {};
        for (const a of Object.keys(S_BASE)) {
          seeds[a] = m.type === 'Trap'
            ? sTrap
            : m.type === 'Generation' && m.level === 'L1' && condition === 'c1' && tau === TAU_MAX
              ? Math.max(S_BASE[a], CARVE)
              : rule !== '0.9' && m.type === 'Generation' && condition === 'c0'
                ? S_BASE.recommended
                : S_BASE[a];
        }
        cells.push({ task, type: m.type, level: m.level ?? null, condition, tau: tau ?? null, variant, seeds });
      }
    }
  }
  return cells;
}

/**
 * The held-out variant's cells under 1.1's rule (§10-1, §9-1): one a task, under
 * C2, at s_base's floor at either allocation. They run beside the allocation and
 * feed §9-3's gap alone. A task whose variant_split names no single held-out
 * variant is refused.
 */
export function heldOutCells(matrix, manifestOf) {
  return matrix.map((task) => {
    const m = manifestOf(task);
    const held = (m.variant_split?.held_out ?? []).map(variantId);
    if (held.length !== 1) throw new Error(`${task}'s variant_split names ${held.length} held-out variant(s), and §9-1 gives a task one`);
    if ((m.variant_split?.public ?? []).map(variantId).includes(held[0])) throw new Error(`${task}'s variant_split names ${held[0]} on both sides`);
    return { task, type: m.type, level: m.level ?? null, condition: 'c2', tau: null, variant: held[0], seeds: { floor: S_BASE.floor, recommended: S_BASE.floor }, held_out: true };
  });
}

/** The rule a frozen harness object's allocation was taken under: 0.9's where it records none. */
export const ruleOf = (h) => h?.allocation?.rule_version ?? '0.9';

/** A frozen harness object's cells for one framework: its own under 1.1's rule, the one list otherwise. */
export function frozenCellsOf(h, framework) {
  const by = h?.allocation?.by_framework;
  if (by) {
    if (!Array.isArray(by[framework]?.cells)) throw new Error(`the harness object holds no allocation for ${framework}`);
    return by[framework].cells;
  }
  return h?.allocation?.cells ?? [];
}

/** A frozen harness object's held-out cells for one framework: none before 1.1's rule. */
export const frozenHeldOutOf = (h, framework) => h?.allocation?.held_out?.[framework] ?? [];

/**
 * §10-1's rule applied to each framework's matrix of a frozen tasks object,
 * against the cells a frozen harness object holds: the problems, none where the
 * rule still yields every framework's cells (and, under 1.1's rule, its held-out
 * cells). `matrixOf(fw)` is the tasks object's matrix for the framework.
 */
export function reproduceAllocation(h, matrixOf, manifestOf, frameworks) {
  const rule = ruleOf(h);
  const problems = [];
  for (const fw of rule === '0.9' ? [frameworks[0]] : frameworks) {
    let cells;
    let held;
    try {
      cells = allocationCells(matrixOf(fw), manifestOf, { rule });
      held = rule === '0.9' ? [] : heldOutCells(matrixOf(fw), manifestOf);
    } catch (e) { problems.push(`${fw}: §10-1's rule cannot be applied to the matrix — ${e.message}`); continue; }
    if (canonical(cells) !== canonical(frozenCellsOf(h, fw))) problems.push(`${rule === '0.9' ? 'the matrix' : `${fw}'s matrix`}: §10-1's rule no longer yields the frozen cells`);
    if (canonical(held) !== canonical(frozenHeldOutOf(h, fw))) problems.push(`${fw}'s matrix: §10-1's rule no longer yields the frozen held-out cells`);
  }
  return problems;
}

/** Runs per framework × model at one allocation. */
export const runsPerPoint = (cells, allocation) => cells.reduce((n, c) => n + (c.seeds?.[allocation] ?? 0), 0);

/** A cell's condition label as a trace's file name carries it: c1 with its push budget, the rest bare. */
export const cellLabel = (c) => (c.condition === 'c1' ? `c1-${c.tau}` : c.condition);
