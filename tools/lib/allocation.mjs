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
const S_BASE = { floor: 5, recommended: 10 };
const CARVE = 20;

/**
 * The cells of the allocation, in the order a plan runs them: task (the matrix's
 * order), condition (§4.2's order above), variant. `manifestOf(id)` returns a
 * task's manifest, of which `type` and `level` are read.
 */
export function allocationCells(matrix, manifestOf) {
  const traps = matrix.filter((id) => manifestOf(id).type === 'Trap');
  const sTrap = traps.length ? Math.ceil(60 / traps.length) : 0;
  const cells = [];
  for (const task of matrix) {
    const m = manifestOf(task);
    const conds = CONDITIONS[m.type];
    if (!conds) throw new Error(`${task} is of type ${m.type}, which §4.2 assigns no condition here`);
    for (const [condition, tau] of conds) {
      for (const variant of VARIANTS) {
        const seeds = {};
        for (const a of Object.keys(S_BASE)) {
          seeds[a] = m.type === 'Trap'
            ? sTrap
            : m.type === 'Generation' && m.level === 'L1' && condition === 'c1' && tau === TAU_MAX
              ? Math.max(S_BASE[a], CARVE)
              : S_BASE[a];
        }
        cells.push({ task, type: m.type, level: m.level ?? null, condition, tau: tau ?? null, variant, seeds });
      }
    }
  }
  return cells;
}

/** Runs per framework × model at one allocation. */
export const runsPerPoint = (cells, allocation) => cells.reduce((n, c) => n + (c.seeds?.[allocation] ?? 0), 0);

/** A cell's condition label as a trace's file name carries it: c1 with its push budget, the rest bare. */
export const cellLabel = (c) => (c.condition === 'c1' ? `c1-${c.tau}` : c.condition);
