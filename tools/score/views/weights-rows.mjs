// §7.5's effective-weight table (L834): E(c,i) = wᵢ × s(i,c), the movement in the
// composite a full-scale movement of axis i's contribution originating in cell c
// would produce, with the design norm that no cell's total exceeds e_cap times its
// uniform share (tools/measure-weights.mjs, which froze the Stage 4 table).
//
// THE BASIS IS STAGE 5'S (the user's decision of 2026-12-13): each point's own
// demoted set X and π, the trapped set the composite read, T scored from the
// migration success rate alone (the reading kappa_R_unmeasured) — with the frozen
// table of corpus/weights-0.9.json (X = {D}, m = 4) beside it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FRAMEWORKS, mean, sampleSd, round } from './common.mjs';

export function effectiveWeights(score, ctx, { root, normsFor }) {
  const frozen = JSON.parse(readFileSync(join(root, 'corpus', 'weights-0.9.json'), 'utf8'));
  const eCap = frozen.registered.e_cap;
  const w = ctx.weights;
  const marginal = { ...w, I: w.I + w.R, R: (w.R * (w.I + w.R)) / w.I };
  const ae = ctx.afterExclusions;
  const tasksIn = new Map(frozen.readings.version.per_framework[0].rows.map((r) => [r.cell, r.tasks]));
  const nTasks = [...tasksIn.values()].reduce((a, b) => a + b, 0);
  const pointTable = (p, norms) => {
    const X = new Set(p.demoted);
    const wDem = [...X].reduce((s, a) => s + w[a], 0);
    const pi = 100 / (100 - wDem);
    const views = {
      V: ae.V, K: ae.K, P: ae.P, A: ae.A,
      // T: the migration success rate alone (reading kappa_R_unmeasured).
      T: { mig: { weight: 1, cells: ae.T.mig.cells } },
    };
    if (!X.has('L')) {
      const Lw = p.axes.L.state === 'both' ? ae.L : { H: { weight: 1, cells: ae.L.H.cells } };
      views.L = Lw;
    }
    const trapped = norms.filter((n) => !n.untrapped);
    const parts = new Map([...tasksIn.keys()].map((c) => [c, {}]));
    const add = (cell, axis, v) => { const o = parts.get(cell); o[axis] = (o[axis] ?? 0) + v; };
    for (const [axis, vs] of Object.entries(views)) {
      if (X.has(axis)) continue;
      for (const v of Object.values(vs)) for (const c of v.cells) add(c, axis, pi * marginal[axis] * v.weight / v.cells.length);
    }
    // R_effective's rescaled marginal lands on the trap row by the norms' levels:
    // the norm-uniform mean gives each trapped norm 1/m, split over its levels.
    for (const n of trapped) {
      const lv = trapped.filter((t) => t.norm === n.norm).length;
      add(`Trap ${n.level}`, 'R', pi * marginal.R / trapped.length / lv);
    }
    const distributable = pi * Object.entries(marginal).filter(([a]) => a !== 'I' && !X.has(a) && (a !== 'R' || trapped.length)).reduce((s, [, v]) => s + v, 0);
    const u = distributable / nTasks;
    const rows = [...parts].map(([cell, ps]) => {
      const total = Object.values(ps).reduce((a, b) => a + b, 0);
      const k = tasksIn.get(cell);
      return { cell, parts: ps, total, ratio: total / (k * u), breach: total > eCap * k * u, perFramework: 'R' in ps || 'D' in ps };
    });
    return { X: [...X], pi, distributable, u, rows };
  };
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = score.points.filter((p) => p.framework === fw);
    if (!pts.length) continue;
    const norms = normsFor(fw);
    const tables = pts.map((p) => pointTable(p, norms));
    const cells = tables[0].rows.map((r) => r.cell);
    out[fw] = {
      demoted_per_point: Object.fromEntries(pts.map((p, i) => [p.model, tables[i].X])),
      cells: Object.fromEntries(cells.map((c) => {
        const rs = tables.map((t) => t.rows.find((r) => r.cell === c));
        const axes = [...new Set(rs.flatMap((r) => Object.keys(r.parts)))].sort();
        return [c, {
          parts: Object.fromEntries(axes.map((a) => [a, round(mean(rs.map((r) => r.parts[a] ?? 0)))])),
          total: { value: round(mean(rs.map((r) => r.total))), between_model_sd: round(sampleSd(rs.map((r) => r.total))) },
          ratio_to_uniform_share: round(mean(rs.map((r) => r.ratio))),
          breach_of_e_cap: `${rs.filter((r) => r.breach).length} of ${rs.length} points`,
          class: rs.some((r) => r.perFramework) ? 'per-framework (an R or D term lands on it)' : 'weights-alone',
        }];
      })),
      frozen_table: frozen.readings.version.per_framework.find((f) => f.framework === fw)?.rows.map((r) => ({ cell: r.cell, total: r.total, ratio: r.ratio, breach: r.breach })) ?? null,
    };
  }
  return {
    row: 'Effective-weight table', line: 834,
    grain: 'per framework and cell: E(c,i) per axis and the cell total, the mean over the framework\'s two points, with the ratio to the cell\'s uniform share and the e_cap check; the frozen Stage 4 table beside it',
    readings: [
      'each point is read at its own demoted set and π = 100 / (100 − W_dem); I\'s and R_effective\'s weights are the rescaled marginal ones (§7.1); T carries the migration success rate alone (reading kappa_R_unmeasured); L carries H alone where §5.2-L\'s state is "H alone"',
      'the uniform share u is the distributable total over the full matrix\'s task count; a breach whose size follows a framework\'s own silent set (R\'s placement) is published and is a revision candidate, never a trigger (§7.5)',
    ],
    e_cap: eCap,
    frameworks: out,
  };
}
