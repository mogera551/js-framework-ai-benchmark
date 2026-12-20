// T — temporal stability (§5.2-T). Two views over the Migration cells (L2, L3)
// under C2 and C3, aggregated by the cell-and-condition rule of §7.1:
//
//   mig  the migration success rate: the share of runs whose run.end.status is
//        green, over every run of the unit — submitted or not, aborted included;
//   mix  the code version-mixing rate, smaller better: the share of the unit's
//        SUBMITTED runs whose final artifact, less its shipped test files, still
//        holds a previous-version form its task names (tools/classifiers/
//        version-mixing.mjs). A unit with fewer than n_T submitted runs scores 0
//        on this view alone; the success rate keeps its half.
//
// T = w_mig · mig + w_mix · mix, each on 0–100 by §7.1's rate maps, the weights
// §6.4 registers (weights@v's views.T).
//
// At 0.9 the version-mixing classifier was never built — an unmeasured agreement
// is not one at κ_R — so T is the success rate alone, which is what this returns
// for any version that does not admit the classifier, unchanged from 1.0. A
// version that admits it (1.1, audit §307, §310) reads both views on its 0.8 runs.
// On 0.8 runs a version that does not admit it demotes T (1.1's §5.2-T, audit
// §315): the success rate alone is one a Migration task's starting tree reaches.
import { cellMeanOverConditions } from '../lib/cells.mjs';
import { mean, ratePoints } from '../lib/stats.mjs';
import { admits } from '../lib/classifiers.mjs';
import { finalArtifact } from '../lib/artifact.mjs';
import { classifyMixing } from '../../classifiers/version-mixing.mjs';

const CELLS = [['Migration', 'L2'], ['Migration', 'L3']];
const CONDS = ['c2', 'c3'];

/** Whether a submitted Migration run's final artifact mixes versions; read once. */
export function mixingOf(run, ctx) {
  if (run._mixing === undefined) {
    const files = finalArtifact(run, { code: true });
    if (!files) throw new Error(`${run.file}: a submitted Migration run with no kept trees, whose artifact T's version-mixing view cannot read`);
    run._mixing = classifyMixing({ framework: run.framework, task: run.task, files, root: ctx.root }).mixing;
  }
  return run._mixing;
}

export function scoreT(runs, ctx) {
  const mig = cellMeanOverConditions(runs, CELLS, CONDS, (xs) => ({ value: mean(xs.map((r) => (r.green ? 1 : 0))) }));
  const migOut = { axis: 'T', value: ratePoints(mig.value), cells: mig.cells.map((c) => ({ ...c, points: ratePoints(c.value) })) };
  const reads = admits(ctx, 't-version-mixing') && runs.some((r) => r.type === 'Migration' && r.schema && r.schema !== 'aoi-trace/0.7');
  if (!reads) {
    const v08 = runs.some((r) => r.type === 'Migration' && r.schema && r.schema !== 'aoi-trace/0.7');
    return v08 ? { ...migOut, demoted: 'the version-mixing classifier is not admitted (§5.2-T)' } : migOut;
  }
  const nT = ctx.rows.n_T;
  const mix = cellMeanOverConditions(runs, CELLS, CONDS, (xs) => {
    const submitted = xs.filter((r) => r.submitted);
    if (submitted.length < nT) return { value: 0, submitted: submitted.length, floor: `fewer than n_T = ${nT} submitted runs` };
    const mixing = submitted.filter((r) => mixingOf(r, ctx)).length;
    return { value: 1 - mixing / submitted.length, submitted: submitted.length, mixing };
  });
  const w = ctx.viewWeights?.T ?? { mig: 0.5, mix: 0.5 };
  const pMig = ratePoints(mig.value);
  const pMix = ratePoints(mix.value);
  const value = pMig === null || pMix === null ? null : (w.mig * pMig + w.mix * pMix) / (w.mig + w.mix);
  return {
    axis: 'T',
    value,
    views: { mig: { points: pMig, weight: w.mig }, mix: { points: pMix, weight: w.mix } },
    cells: migOut.cells,
    mix_cells: mix.cells.map((c) => ({ ...c, points: ratePoints(c.value) })),
  };
}
