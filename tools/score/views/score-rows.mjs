// §7.5 rows read off the scored output (tools/score/score.mjs) and, where the
// scorer keeps no figure for them, off the runs with the scorer's own functions.
import {
  state, isState, FRAMEWORKS, mean, sampleSd, dist, round, pointsByFramework, overPoints, share, groupBy,
  cellOf, isComprehension,
} from './common.mjs';
import { tau50 } from '../axes/l.mjs';
import { shippedTestFiles } from '../lib/artifact.mjs';
import { touchedFiles } from '../axes/k.mjs';
import { pass1 } from '../axes/p.mjs';
import { median, boundedLinearInverse } from '../lib/stats.mjs';
import { checkpointVerdicts } from '../axes/gates.mjs';

const r4 = (v) => (isState(v) ? v : { value: round(v.value), between_model_sd: round(v.between_model_sd) });
/** The scored points of one framework, off the score JSON. */
const pointsOf = (score, fw) => score.points.filter((p) => p.framework === fw);
/** A framework's value of a per-point figure off the score JSON. */
function overScored(score, fw, f, why) {
  const xs = pointsOf(score, fw).map(f);
  if (xs.some((x) => x === null || x === undefined || Number.isNaN(x))) return state('notDefined', `${why} at ${xs.filter((x) => x === null || x === undefined || Number.isNaN(x)).length} of the framework's ${xs.length} points`);
  if (xs.some((x) => x === Infinity)) return { value: Infinity, between_model_sd: null, note: 'τ₅₀ is ∞ at one or more points, so the uniform mean is ∞' };
  return { value: mean(xs), between_model_sd: sampleSd(xs) };
}

// ---- L diagnostics (§7.5, L824) -----------------------------------------------------
export function lDiagnostics(score, ctx) {
  const { S50, h_min: hMin } = ctx.rows;
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = pointsOf(score, fw);
    if (!pts.length) continue;
    const curve = (p) => p.axes.L.curve;
    const grid = curve(pts[0]).map((c) => c.tau);
    const segs = grid.slice(1).map((t, i) => [grid[i], t]);
    const at = (p, tau) => curve(p).find((c) => c.tau === tau)?.value ?? null;
    const auc = (p) => segs.reduce((s, [a, b]) => s + ((at(p, a) + at(p, b)) / 2) * (b - a), 0);
    out[fw] = {
      tau50_raw: r4(overScored(score, fw, (p) => tau50(curve(p), S50), 'the curve has a hole')),
      aoi_at_grid: Object.fromEntries(grid.map((t) => [t, r4(overScored(score, fw, (p) => at(p, t), 'no runs'))])),
      H: r4(overScored(score, fw, (p) => p.axes.L.H, `H is not identifiable (headroom 100 − AOI(0) below h_min = ${hMin})`)),
      H_raw_when_negative: (() => {
        const neg = pts.filter((p) => p.axes.L.H_raw !== null && p.axes.L.H_raw < 0);
        return neg.length ? r4(overScored(score, fw, (p) => p.axes.L.H_raw, 'H is not identifiable')) : state('notApplicable', 'H is negative at no point of the framework');
      })(),
      segment_slopes_points_per_1000_tokens: Object.fromEntries(segs.map(([a, b]) => [`${a}–${b}`, r4(overScored(score, fw, (p) => ((at(p, b) - at(p, a)) / (b - a)) * 1000, 'no runs'))])),
      auc_points_x_tokens: r4(overScored(score, fw, auc, 'no runs')),
    };
  }
  return {
    row: 'L diagnostics', line: 824,
    grain: 'per framework, the mean over its two points: τ₅₀, AOI at each push grid point (0, 8,000, 32,000) with H beside it, the segment slopes and the AUC over the measured push band',
    readings: [
      'τ₅₀ is §5.2-L\'s, as tools/score/axes/l.mjs computes it: 0 where AOI(0) already reaches S₅₀, linear between grid points, ∞ where the curve never reaches it; a framework with ∞ at a point has ∞ as its mean',
      'AOI(τ) is the generation-pool pass@1 curve of the reading aoi_zero (registry); the AUC is the trapezoid area under it from τ = 0 to the top of the measured push band (§5.2-L, L445), in points × tokens',
    ],
    frameworks: out,
  };
}

// ---- K outside the scored cells (§7.5, L825) ----------------------------------------
export function kOutside(runs, ctx) {
  const byFw = pointsByFramework(runs);
  const knots = ctx.knots.touch;
  const scored = new Set(['Modification L3', 'Modification L4']);
  const kOf = (rs) => {
    const greens = rs.filter((r) => r.green);
    if (greens.length < ctx.rows.n_K) return state('notDefined', `fewer than n_K = ${ctx.rows.n_K} green runs`);
    const counts = greens.map((r) => Math.min(knots.cap, Math.max(knots.floor, touchedFiles(r, ctx).length)));
    return boundedLinearInverse(median(counts), knots.floor, knots.cap);
  };
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = byFw.get(fw);
    if (!pts) continue;
    const cells = [...new Set([...pts.values()].flat().filter((r) => !isComprehension(r) && !scored.has(cellOf(r)) && r.cond === 'c2').map(cellOf))].sort();
    out[fw] = Object.fromEntries(cells.map((c) => {
      const inCell = (rs) => rs.filter((r) => cellOf(r) === c && r.cond === 'c2');
      return [`${c}|c2`, r4(overPoints(new Map([...pts].map(([m, rs]) => [m, inCell(rs)])), kOf))];
    }));
  }
  return {
    row: 'K outside the scored cells', line: 825,
    grain: 'per framework and cell under C2: K\'s touch side (the median touched files of the green runs, clamped to the settled knots 1 / 4 and mapped to points), the mean over the framework\'s two points',
    readings: [
      'the touch side alone, under C2 and at the settled knots, read as §5.2-K reads its scored cells (Modification L3 and L4); the context side is excluded at 0.9 in every cell and is not computed here',
      'Comprehension is left out: its runs answer and do not edit',
    ],
    frameworks: out,
  };
}

// ---- P residual (§7.5, L826) --------------------------------------------------------
export function pResidual(runs, score, saturation) {
  const byFw = pointsByFramework(runs);
  const pl1 = [];
  for (const [, pts] of byFw) for (const [, rs] of pts) {
    const l1 = rs.filter((r) => r.type === 'Generation' && r.level === 'L1' && r.cond === 'c0');
    pl1.push(l1.length ? share(l1.filter(pass1).length, l1.length) : null);
  }
  const constant = pl1.every((x) => x !== null && x === pl1[0]);
  return {
    row: 'P residual', line: 826,
    grain: 'version: higher-level P regressed on P_L1 over the framework × model points, the residual per framework',
    value: constant
      ? state('notDefined', `P_L1 is ${round(pl1[0] * 100, 2)} at every one of the ${pl1.length} points, so the regression has a constant regressor and no slope; §7.3's branches selected ${saturation?.version_level?.selected ?? 'an unrecorded branch'} (the L1 saturation rate row), so the third branch's not-published state does not apply`)
      : state('notMeasured', 'P_L1 varies across points; the regression is not built yet'),
    readings: ['P_L1 is pass@1 on the Generation L1 runs under C0 (§7.3), per point'],
    p_l1_per_point_constant: constant,
    score_points: score.points.length,
  };
}

// ---- Inter-axis correlation (§7.5, L838) --------------------------------------------
const AXES = ['I', 'R', 'P', 'V', 'K', 'T', 'A', 'L', 'D'];
function ranks(xs) {
  const idx = xs.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]);
  const r = new Array(xs.length);
  for (let i = 0; i < idx.length;) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j += 1;
    for (let k = i; k <= j; k += 1) r[idx[k][1]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return r;
}
function pearson(a, b) {
  const ma = mean(a); const mb = mean(b);
  const num = a.reduce((s, x, i) => s + (x - ma) * (b[i] - mb), 0);
  const den = Math.sqrt(a.reduce((s, x) => s + (x - ma) ** 2, 0) * b.reduce((s, y) => s + (y - mb) ** 2, 0));
  return den ? num / den : null;
}
/** Spearman's ρ with a Fisher-z interval (Fieller's variance 1.06 / (n − 3)). */
export function spearman(a, b, z = 1.959964) {
  const rho = pearson(ranks(a), ranks(b));
  if (rho === null) return null;
  const n = a.length;
  if (n < 4) return { rho, n };
  const fz = Math.atanh(Math.max(-0.999999, Math.min(0.999999, rho)));
  const se = Math.sqrt(1.06 / (n - 3));
  return { rho, n, ci95: [Math.tanh(fz - z * se), Math.tanh(fz + z * se)] };
}
export function interAxisCorrelation(score) {
  const pts = score.points;
  const val = (p, a) => p.composites?.scores?.[a] ?? null;
  const matrix = {};
  for (let i = 0; i < AXES.length; i += 1) {
    for (let j = i + 1; j < AXES.length; j += 1) {
      const a = AXES[i]; const b = AXES[j];
      const pairs = pts.map((p) => [val(p, a), val(p, b)]).filter(([x, y]) => x !== null && y !== null);
      const key = `${a}·${b}`;
      if (pairs.length < pts.length) {
        const missing = [a, b].filter((x) => pts.some((p) => val(p, x) === null));
        matrix[key] = state('notDefined', `${missing.join(' and ')} ${missing.length > 1 ? 'have' : 'has'} no value at ${pts.length - pairs.length} of the ${pts.length} points (${missing.includes('D') ? 'D is demoted for every framework' : 'L is demoted where its guard fires'})`);
        continue;
      }
      const xs = pairs.map((p) => p[0]); const ys = pairs.map((p) => p[1]);
      const constant = [a, b].filter((x, k) => new Set(k ? ys : xs).size === 1);
      if (constant.length) { matrix[key] = state('notDefined', `${constant.join(' and ')} ${constant.length > 1 ? 'are' : 'is'} constant over the ${pts.length} points`); continue; }
      const s = spearman(xs, ys);
      matrix[key] = { rho: round(s.rho), n: s.n, ci95_two_sided: s.ci95?.map((x) => round(x)) };
    }
  }
  const vki = ['V·K', 'V·I', 'K·I'].map((k) => matrix[k] ?? matrix[k.split('·').reverse().join('·')]);
  return {
    row: 'Inter-axis correlation', line: 838,
    grain: 'version: Spearman ρ over the n_panel framework × model points (§11-8\'s unit), two-sided 95% intervals; the V·K·I pairs\' one-sided bounds at the point and cluster readings where defined',
    readings: [
      'the axis value at a point is the score the composite reads (score.mjs\'s composites.scores); a demoted axis has none',
      'the interval is Fisher\'s z with Fieller\'s variance 1.06 / (n − 3); no interval is computed where ρ is not defined',
    ],
    n_points: pts.length,
    matrix,
    vki_decision_rule: vki.every(isState) ? state('notDefined', 'V, K and I are constant over the points, so no V·K·I pair has a ρ and §11-8\'s rule has nothing to read') : vki,
    pca: state('notApplicable', 'PCA is added only once the panel supports it (§7.5, L838)'),
  };
}

// ---- Contamination gap (§7.5, L849) -------------------------------------------------
export function contaminationGap(runs) {
  const byFw = pointsByFramework(runs);
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = byFw.get(fw);
    if (!pts) continue;
    const all = [...pts.values()].flat();
    const keys = [...groupBy(all, (r) => `${r.task}|${r.cond}`).keys()].sort();
    out[fw] = {};
    for (const k of keys) {
      const [task, cond] = k.split('|');
      const one = all.find((r) => r.task === task);
      if (one && isComprehension(one)) {
        out[fw][k] = state('notApplicable', 'Comprehension is outside the test at 0.9: §4.5-e\'s equal-rate acceptance on its vocabularies, which keeps the gap readable as contamination, was not discharged (the task manifests record it as a Stage 4 measurement not taken)');
        continue;
      }
      const gapAt = (rs) => {
        const mine = rs.filter((r) => r.task === task && r.cond === cond);
        const v1 = mine.filter((r) => r.variant === 'v1'); const v2 = mine.filter((r) => r.variant === 'v2');
        if (!v1.length || !v2.length) return null;
        return share(v1.filter((r) => r.green).length, v1.length) - share(v2.filter((r) => r.green).length, v2.length);
      };
      out[fw][k] = {
        gap: r4(overPoints(pts, gapAt, { why: 'a variant has no runs' })),
        public_spread: state('notDefined', 'the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against'),
      };
    }
  }
  return {
    row: 'Contamination gap', line: 849,
    grain: 'per task, framework and condition: the public variant\'s (v1) green rate less the held-out variant\'s (v2), each over the task\'s own runs, the mean over the framework\'s two points',
    readings: [
      'the rate is the share of the task\'s runs green at their end (§0.3) under the condition; §9-3 names "the rate" and not the view, and green is the one rate every condition and type shares',
    ],
    note: 'the held-out side\'s runs are not in the published set (§2.4), so this value is published and is not re-derivable from that set',
    frameworks: out,
  };
}

// ---- Shipped-test edits (§7.5, L847) ------------------------------------------------
export function shippedTestEdits(runs, { scaffoldTests = () => [] } = {}) {
  const byFw = pointsByFramework(runs);
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = byFw.get(fw);
    if (!pts) continue;
    const all = [...pts.values()].flat();
    const cells = [...new Set(all.map((r) => `${cellOf(r)}|${r.cond}`))].sort();
    const shipped = (r) => new Set([...shippedTestFiles(r), ...scaffoldTests(r)]);
    out[fw] = {};
    for (const c of cells) {
      const rs = all.filter((r) => `${cellOf(r)}|${r.cond}` === c);
      let events = 0; let tokens = 0; let runsWith = 0;
      for (const r of rs) {
        const S = shipped(r);
        const hits = r.events.filter((e) => e.type === 'gen.edit' && (e.files ?? []).some((f) => S.has(f)));
        if (hits.length) runsWith += 1;
        events += hits.length;
        tokens += hits.reduce((s, e) => s + (e.tokens_out ?? 0), 0);
      }
      if (events) out[fw][c] = { gen_edit_events: events, runs_with_one: runsWith, runs: rs.length, tokens_out_of_those_events: tokens };
    }
    if (!Object.keys(out[fw]).length) out[fw] = { none: true };
  }
  return {
    row: 'Shipped-test edits', line: 847,
    grain: 'per framework and cell (× condition): the count of gen.edit events into the task\'s shipped test files, and their token volume',
    readings: [
      'the shipped test files are the task\'s runner-manifest test paths and the test files the frozen scaffold ships (at 0.9 angular\'s src/app/app.spec.ts — the reading shipped_tests)',
      'the token volume is the tokens_out of the gen.edit events that touched a shipped test file; an event writing several files is counted whole, the trace carrying no per-file volume',
      'counts pooled over the framework\'s two points; cells with no such event are omitted',
    ],
    frameworks: out,
  };
}
export { dist as _dist, groupBy as _groupBy, checkpointVerdicts as _checkpointVerdicts };
