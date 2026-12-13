// The rows that re-take the composite under another configuration: the
// non-degeneracy row's composite and rank with and without each exclusion (L842),
// and the threshold-boundary discontinuity row (L832). Every variant is the
// scorer's own composite (tools/score/lib/composite.mjs) over a point's scores with
// one thing changed, and the unchanged variant reproduces the scorer's figure.
import { state, FRAMEWORKS, mean, sampleSd, round, pointsByFramework, share } from './common.mjs';
import { composites } from '../lib/composite.mjs';
import { pass1 } from '../axes/p.mjs';
import { ratePoints } from '../lib/stats.mjs';

/** A point's composite with its scores and demoted set replaced where given. */
function retake(p, ctx, { scores = {}, demoted = null } = {}) {
  const s = { ...p.composites.scores, ...scores };
  const X = new Set(demoted ?? p.demoted);
  return composites({ scores: s, weights: ctx.weights, demoted: X, F: 0, B: p.composites.B, caps: p.caps ?? {} }).total;
}

/** The framework totals and ranks of a per-point variant. */
function standings(score, f) {
  const totals = Object.fromEntries(FRAMEWORKS.map((fw) => {
    const xs = score.points.filter((p) => p.framework === fw).map(f);
    return [fw, xs.some((x) => x === null || x === undefined) ? null : mean(xs)];
  }));
  const order = Object.entries(totals).filter(([, v]) => v !== null).sort((a, b) => b[1] - a[1]).map(([fw]) => fw);
  return Object.fromEntries(Object.entries(totals).map(([fw, v]) => [fw, { total: round(v, 2), rank: v === null ? null : order.indexOf(fw) + 1 }]));
}

const unaided = (r) => r.green && r.hints.length === 0;

export function exclusionComposites(score, runs, ctx) {
  const byFw = pointsByFramework(runs);
  const runsOf = (p) => byFw.get(p.framework)?.get(p.model) ?? [];
  // Each point must reproduce the scorer's own total before a variant means anything.
  const drift = score.points.filter((p) => Math.abs(retake(p, ctx) - p.composites.total) > 1e-9);
  if (drift.length) throw new Error(`the re-taken composite does not reproduce the scorer's at ${drift.length} point(s)`);
  const base = standings(score, (p) => p.composites.total);
  const out = [];
  for (const u of ctx.excludedUnits) {
    const [view, cell, cond] = u.split('|');
    let f = null;
    if (view === 'A') {
      f = (p) => {
        const xs = runsOf(p).filter((r) => `${r.type} ${r.level}` === cell && r.cond === cond);
        const add = ratePoints(share(xs.filter(unaided).length, xs.length));
        const cells = p.axes.A.cells.map((c) => c.points);
        return retake(p, ctx, { scores: { A: mean([...cells, add]) } });
      };
    } else if (view === 'P') {
      f = (p) => {
        const xs = runsOf(p).filter((r) => `${r.type} ${r.level}` === cell && r.cond === cond);
        const add = ratePoints(share(xs.filter(pass1).length, xs.length));
        const cells = p.axes.P.cells.map((c) => c.points);
        return retake(p, ctx, { scores: { P: mean([...cells, add]) } });
      };
    }
    out.push({
      view, cell, condition: cond === 'null' ? null : cond,
      with_exclusion: base,
      without_exclusion: f ? standings(score, f) : state('notMeasured', `the scorer implements no ${view === 'K_ctx' ? 'K context side' : view === 'V_reg' ? 'V regression rate' : view} at 0.9, so the composite with this pair restored is not computed`),
    });
  }
  return out;
}

export function thresholdBoundary(score, runs, ctx) {
  const { h_min: hMin, S50, n_K: nK, n_T: nT } = ctx.rows;
  // The AOI(0) grid: the uniform mean of the three Generation cells' pass@1 under C0,
  // at the floor allocation's run counts (20, 10, 10), so a step of 1/60.
  const counts = [20, 10, 10];
  const grid = new Set();
  for (let a = 0; a <= counts[0]; a += 1) for (let b = 0; b <= counts[1]; b += 1) for (let c = 0; c <= counts[2]; c += 1) grid.add(Math.round(((a / counts[0] + b / counts[1] + c / counts[2]) / 3) * 1e6) / 1e4);
  const aoi0 = [...grid].sort((x, y) => x - y);
  const headrooms = aoi0.map((x) => Math.round((100 - x) * 1e4) / 1e4).sort((x, y) => x - y);
  const byFw = pointsByFramework(runs);
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = score.points.filter((p) => p.framework === fw);
    if (!pts.length) continue;
    const lScored = (p) => (p.demoted.includes('L') ? null : retake(p, ctx));
    const lDemoted = (p) => (p.demoted.includes('L') ? p.composites.total : retake(p, ctx, { scores: { L: null }, demoted: [...p.demoted, 'L'] }));
    const pair = (f, why) => {
      const xs = pts.map(f);
      return xs.some((x) => x === null) ? state('notDefined', `${why} at ${xs.filter((x) => x === null).length} of the framework's ${xs.length} points`) : { value: round(mean(xs), 2), between_model_sd: round(sampleSd(xs), 2) };
    };
    const withoutTrap = (p) => retake(p, ctx, { scores: { A: mean(p.axes.A.cells.filter((c) => !c.cell.startsWith('Trap')).map((c) => c.points)) } });
    const greens = (type, cond) => Math.min(...[...byFw.get(fw).values()].map((rs) => {
      const cells = new Map();
      for (const r of rs.filter((x) => x.type === type && x.cond === cond)) cells.set(r.level, (cells.get(r.level) ?? 0) + (r.green ? 1 : 0));
      return Math.min(...cells.values());
    }));
    out[fw] = {
      L_guards: {
        composite_with_L_scored: pair(lScored, 'L cannot be scored: AOI(0) = 100 leaves no headroom, so H has no value'),
        composite_with_L_demoted: pair(lDemoted, 'no composite'),
      },
      floors: {
        n_K: { fired: greens('Modification', 'c2') < nK, fewest_greens_in_a_K_cell: greens('Modification', 'c2'), floor: nK },
        n_T: { fired: greens('Migration', 'c2') < nT, fewest_greens_in_a_Migration_cell: greens('Migration', 'c2'), floor: nT, note: 'V\'s regression rate, the other unit n_T floors, is excluded at 0.9' },
        n_D: state('notApplicable', 'D is demoted for every framework, so the n_D floor floors nothing'),
      },
      trap_row: {
        n_lev: pts[0].axes.A.cells.filter((c) => c.cell.startsWith('Trap')).length,
        composite_at_own_n_lev_and_full_row: { value: round(mean(pts.map((p) => p.composites.total)), 2), note: 'the framework\'s own n_lev is the full row (T_max = 4) at 0.9' },
        composite_without_the_row: pair(withoutTrap, 'no composite'),
      },
    };
  }
  return {
    row: 'Threshold-boundary discontinuity', line: 832,
    grain: 'per framework (the mean over its two points): the composite on each side of the guards, floors and trap-row population boundaries this version can compute; the guards\' binding values on the attainable grid once for the version',
    readings: [
      'no "near" is registered, so every framework is published and none is singled out (the user\'s decision of 2026-12-13)',
      'the composite with L scored has no value where AOI(0) = 100: H divides by the headroom; the composite without the trap row re-takes A over its non-trap cells, the gates being 0 and F and R contributing 0 either way at 0.9',
    ],
    version_level: {
      h_min_guard: { threshold: hMin, grid_step_points: round(100 / 60, 4), smallest_attainable_headroom_at_or_above: headrooms.find((h) => h >= hMin), smallest_attainable_headroom_above: headrooms.find((h) => h > hMin) },
      tau_guard: { threshold: S50, largest_attainable_aoi0_below: aoi0.filter((x) => x < S50).at(-1), realized_minimum_tau50: 0, attainable_top_of_Ttau_in_the_scored_branch: state('notDefined', 'no point is in Tτ\'s scored branch: AOI(0) reaches S₅₀ at every point') },
      d_judge_boundary: 'version-uniform: D is demoted for every framework, the judge\'s out-of-class class being declared not measurable (§4.5-d)',
    },
    frameworks: out,
  };
}
