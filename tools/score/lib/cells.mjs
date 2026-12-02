// The cell-and-condition aggregation of §7.1, in one place: within each
// (cell × condition) a rate (or a median), then a uniform mean over the conditions
// of the cell in which the view is measured, then a uniform mean over the cells.
import { mean } from './stats.mjs';

const keyOf = (r) => `${r.type} ${r.level}`;

/**
 * The mean over cells of the cell's mean over conditions of a per-unit value.
 *   runs      the axis's population (already filtered to one model point)
 *   cells     [[type, level], …] the cells that supply the view, in order
 *   conds     the conditions the view reads, in order; a cell takes those it runs
 *   unit      (runs in the unit) → { value, n, ... } or null where the unit has
 *             no value (a floor's state is the axis's to decide before this)
 * Returns { value, cells: [{ cell, conditions: [{ cond, ... }], value }] }. A cell
 * with no unit value is left out of the mean and listed with value null.
 */
export function cellMeanOverConditions(runs, cells, conds, unit) {
  const out = [];
  for (const [type, level] of cells) {
    const cellRuns = runs.filter((r) => r.type === type && r.level === level);
    const units = conds
      .map((cond) => ({ cond, runs: cellRuns.filter((r) => r.cond === cond) }))
      .filter((u) => u.runs.length)
      .map((u) => ({ cond: u.cond, n: u.runs.length, ...unit(u.runs) }));
    const vs = units.filter((u) => u.value !== null && u.value !== undefined).map((u) => u.value);
    out.push({ cell: `${type} ${level}`, conditions: units, value: vs.length ? mean(vs) : null });
  }
  const values = out.map((c) => c.value).filter((v) => v !== null);
  return { value: values.length ? mean(values) : null, cells: out };
}

/** The uniform mean over a list of per-cell values, present ones only. */
export { mean as uniformMean } from './stats.mjs';
export { keyOf };
