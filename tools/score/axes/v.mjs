// V — verification efficiency (§5.2-V): Steps to Green and the error observation
// rate, on the Repair cells under C2. The regression rate is excluded at 0.9
// (both its cells), so it leaves the axis and the two remaining views are
// renormalized, ⅔ and ⅓ (catalog/weights-0.9.json's after_exclusions).
//
// The population of both is every run of the cell, submitted or not: a run that
// never reached green takes the Steps-to-Green cap, and a run that never
// submitted localized nothing and stays in the observation denominator, which
// §5.2-V fixes "by the harness before the run starts and never conditioned on
// submission".
import { median, mean, ratePoints, boundedLinearInverse, clamp } from '../lib/stats.mjs';
import { ROWS } from '../lib/constants.mjs';

const CELLS = [['Repair', 'L2'], ['Repair', 'L3']];

/** Steps to green: the count of exec.accept events up to and including the first
 *  that reports green — an index reading; x_cap when there is none. */
export function stepsToGreen(run) {
  const cap = (run.knobs?.n_sub ?? 10) + 1;
  for (let i = 0; i < run.submissions.length; i += 1) {
    if (run.submissions[i].accept?.green) return clamp(i + 1, 1, cap);
  }
  return cap;
}

export function scoreV(runs, ctx) {
  const inCell = (type, level) => runs.filter((r) => r.type === type && r.level === level && r.cond === 'c2');
  const out = { axis: 'V', cells: [], StG: null, EOR: null };
  const stgCells = [];
  const eorCells = [];
  for (const [type, level] of CELLS) {
    const xs = inCell(type, level);
    if (!xs.length) continue;
    // n_sub is the run's own (§2.1's knobs); a cell mixing values would mix scales.
    const nSub = xs[0].knobs?.n_sub ?? 10;
    if (xs.some((r) => (r.knobs?.n_sub ?? 10) !== nSub)) throw new Error(`V: ${type} ${level} runs carry different n_sub`);
    const counts = xs.map(stepsToGreen);
    const m = median(counts);
    const planted = xs.reduce((s, r) => s + r.seeds.length, 0);
    const localized = xs.reduce((s, r) => s + r.localized.filter((x) => x.correct).length, 0);
    const stg = boundedLinearInverse(m, ROWS.stg_floor, nSub + 1);
    const eor = planted ? localized / planted : null;
    if (xs.some((r) => r.seeds.length !== r.localized.length)) throw new Error(`V: a Repair run carries ${xs.find((r) => r.seeds.length !== r.localized.length).file} with inject.seed and inject.localized counts that differ`);
    stgCells.push({ unit: `${type} ${level}|c2`, n: xs.length, median: m, points: stg });
    eorCells.push({ unit: `${type} ${level}|c2`, n: xs.length, planted, localized, rate: eor, points: ratePoints(eor) });
    out.cells.push({ unit: `${type} ${level}|c2`, stg: stgCells.at(-1), eor: eorCells.at(-1) });
  }
  const stg = mean(stgCells.map((c) => c.points));
  const eor = mean(eorCells.map((c) => c.points));
  out.StG = { points: stg, cells: stgCells };
  out.EOR = { points: eor, cells: eorCells };
  // V = Σ w·view over the surviving views (§7.1): the registered view weights,
  // renormalized over the views after_exclusions keeps. Until audit §319 the
  // scorer read the weights after_exclusions records at four decimals (0.6667 and
  // 0.3333) where the renormalization is exact (⅔ and ⅓); at 0.9 both views stood
  // at 100 at every point, so V was 100 either way (carry-forward's instruments list).
  out.value = combineV({ StG: stg, EOR: eor }, ctx);
  return out;
}

/** V from its views' points: the registered view weights renormalized over the views
 *  after_exclusions keeps and that have a value. */
export function combineV(points, ctx) {
  const reg = ctx.viewWeights?.V ?? {};
  const kept = ctx.afterExclusions.V;
  const views = Object.entries(points).filter(([k, v]) => v !== null && v !== undefined && k in kept);
  const weightOf = (k) => (Number.isFinite(reg[k]) ? reg[k] : kept[k].weight);
  const wsum = views.reduce((s, [k]) => s + weightOf(k), 0);
  return wsum ? views.reduce((s, [k, v]) => s + (weightOf(k) / wsum) * v, 0) : null;
}
