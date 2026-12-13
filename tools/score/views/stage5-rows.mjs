// §12 Stage 5's confirmations, read off Stage 5's own traces and scored output
// (audit §271): "confirm — but do not re-decide — the Stage 4 exclusion set and
// view weights against the panel, publishing the comparison whether or not it
// agrees". Nothing here moves a weight or an exclusion: excluded@v and the view
// weights are fixed for the version either way, and a divergence is a revision
// candidate for the next version.
//
// THE TEST is §7.1's non-degeneracy test, the one Stage 4's slice took
// (tools/lib/non-degeneracy.mjs's pairTest, d_min / d_near as corpus/slice-0.9.json
// registered them). It is taken at two grains, both published, because the panel
// has two models and the slice had one: per model (the five frameworks' values at
// that model's points, the grain the slice's own test had) and over the framework
// means (the grain the published values have).
//
// THE PAIRS are every pair the Stage 4 slice tested and every pair the scored views
// read (the untested ones of the Non-degeneracy evidence row, §13-10). A pair the
// slice did not test is reported with what the test would say and no comparison.
//
// THE VALUES are the scorer's wherever the scorer computes the pair; for the pairs
// the exclusion set removes from scoring they are computed here on the slice's
// definitions (tools/measure-slice.mjs): K_ctx the median doc.open token total of
// the green runs on the settled context knots, V_reg 100(1 − p) over the submitted
// runs' last acceptance, A the unaided share, P the first-submission pass share, each
// after its floor (n_K green runs for K, n_T submitted runs for V).
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { pairTest } from '../../lib/non-degeneracy.mjs';
import { loadStage5Registry, stage5RecordPath, STAGE5_STEM } from '../../lib/stage5-registry.mjs';
import { FRAMEWORKS, mean, round, pointsByFramework, share, state } from './common.mjs';
import { pass1 } from '../axes/p.mjs';
import { unaided } from '../axes/a.mjs';
import { ratePoints } from '../lib/stats.mjs';

const readJson = (root, rel) => JSON.parse(readFileSync(join(root, rel), 'utf8'));
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const h = Math.floor(s.length / 2);
  return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
};

/** The pairs to test: the slice's, then the scored views' units it did not test. */
export function confirmationPairs(score, slice) {
  const key = (v, c, cond) => `${v}|${c}|${cond}`;
  const tested = slice.pairs.filter((p) => p.view !== 'D').map((p) => [p.view, p.cell, p.condition]);
  const seen = new Set(tested.map((p) => key(...p)));
  const pt = score.points[0];
  const units = [
    ...pt.axes.P.cells.map((c) => ['P', ...c.unit.split('|')]),
    ...pt.axes.L.curve.flatMap((t) => t.cells.map((c) => ['L', ...c.unit.split('|')])),
    ...pt.axes.V.cells.flatMap((c) => [['V_StG', ...c.unit.split('|')], ['V_EOR', ...c.unit.split('|')]]),
    ...pt.axes.K.cells.map((c) => ['K_touch', ...c.unit.split('|')]),
    ...pt.axes.T.cells.flatMap((c) => c.conditions.map((x) => ['T_mig', c.cell, x.cond])),
    ...pt.axes.A.cells.flatMap((c) => c.conditions.map((x) => ['A', c.cell, x.cond])),
  ].filter((u) => !seen.has(key(...u)));
  return { tested, untested: units };
}

/** A pair's value at one point, in view points; null where the floor removes the point. */
export function pairValue(view, cell, cond, point, runs, ctx) {
  const unit = `${cell}|${cond}`;
  const inCell = runs.filter((r) => `${r.type} ${r.level}` === cell && r.cond === cond);
  switch (view) {
    case 'P': {
      const c = point.axes.P.cells.find((x) => x.unit === unit);
      return c ? c.points : ratePoints(share(inCell.filter(pass1).length, inCell.length));
    }
    case 'L': {
      const t = point.axes.L.curve.find((x) => x.cond === cond);
      const c = t?.cells.find((x) => x.unit === unit);
      return c ? ratePoints(c.rate) : null;
    }
    case 'V_StG': case 'V_EOR': {
      const c = point.axes.V.cells.find((x) => x.unit === unit);
      return c ? (view === 'V_StG' ? c.stg.points : c.eor.points) : null;
    }
    case 'V_reg': {
      const sub = inCell.filter((r) => r.submitted);
      if (sub.length < ctx.rows.n_T) return null;
      const p = share(sub.filter((r) => (r.last?.accept?.new_regressions ?? []).length > 0).length, sub.length);
      return 100 * (1 - p);
    }
    case 'K_touch': {
      const c = point.axes.K.cells.find((x) => x.unit === unit);
      return !c || c.below_n_K ? null : c.points;
    }
    case 'K_ctx': {
      const greens = inCell.filter((r) => r.green);
      if (greens.length < ctx.rows.n_K) return null;
      const k = ctx.settled.doc_open_token_knots ?? { x_floor: 0, x_cap: 20000 };
      const m = median(greens.map((r) => r.opens.reduce((s, o) => s + (o.tokens ?? 0), 0)));
      return (100 * (k.x_cap - Math.min(k.x_cap, Math.max(k.x_floor, m)))) / (k.x_cap - k.x_floor);
    }
    case 'T_mig': {
      const c = point.axes.T.cells.find((x) => x.cell === cell);
      const x = c?.conditions.find((y) => y.cond === cond);
      return x ? ratePoints(x.value) : null;
    }
    case 'A': {
      const c = point.axes.A.cells.find((x) => x.cell === cell);
      const x = c?.conditions.find((y) => y.cond === cond);
      return x ? ratePoints(x.value) : ratePoints(share(inCell.filter(unaided).length, inCell.length));
    }
    default: throw new Error(`no value for the view ${view}`);
  }
}

const testOf = (values, reg) => {
  const xs = FRAMEWORKS.map((fw) => values[fw]).filter((x) => x !== null && x !== undefined);
  return pairTest(xs, { d_min: reg.d_min, d_near: reg.d_near });
};

export function exclusionConfirmation(score, runs, ctx, { root }) {
  const slice = readJson(root, 'corpus/slice-0.9.json');
  const reg = slice.registered;
  const { tested, untested } = confirmationPairs(score, slice);
  const byFw = pointsByFramework(runs);
  const models = [...new Set(score.points.map((p) => p.model))].sort();
  const sliceState = (v, c, cond) => {
    const p = slice.pairs.find((x) => x.view === v && x.cell === c && x.condition === cond);
    return p?.test?.state ?? p?.settled_reading?.state ?? p?.settled_reading ?? null;
  };
  const one = ([view, cell, cond], wasTested) => {
    const per = {};
    for (const m of models) {
      const values = {};
      for (const fw of FRAMEWORKS) {
        const p = score.points.find((x) => x.framework === fw && x.model === m);
        const v = p ? pairValue(view, cell, cond, p, byFw.get(fw)?.get(m) ?? [], ctx) : null;
        values[fw] = v === null ? null : round(v, 4);
      }
      per[m] = { values, test: testOf(values, reg) };
    }
    const means = {};
    for (const fw of FRAMEWORKS) {
      const xs = models.map((m) => per[m].values[fw]);
      means[fw] = xs.some((x) => x === null) ? null : round(mean(xs), 4);
    }
    const atMeans = { values: means, test: testOf(means, reg) };
    const stage4 = wasTested ? (ctx.isExcluded(view, cell, cond) ? 'excluded' : 'kept') : 'not tested';
    const would = (t) => (t.state === 'under-powered' ? null : t.state === 'excluded');
    const agrees = wasTested ? Object.fromEntries([...models.map((m) => [m, would(per[m].test) === null ? null : would(per[m].test) === (stage4 === 'excluded')]), ['framework_means', would(atMeans.test) === null ? null : would(atMeans.test) === (stage4 === 'excluded')]]) : null;
    return { view, cell, condition: cond, stage_4: stage4, ...(wasTested ? { stage_4_state: sliceState(view, cell, cond) } : {}), per_model: per, framework_means: atMeans, agrees };
  };
  const rowsTested = tested.map((u) => one(u, true));
  const rowsUntested = untested.map((u) => one(u, false));
  const disagreeing = rowsTested.filter((r) => Object.values(r.agrees).some((x) => x === false));
  const wouldExclude = rowsUntested.filter((r) => [...models.map((m) => r.per_model[m].test), r.framework_means.test].some((t) => t.state === 'excluded'));
  return {
    item: 'the Stage 4 exclusion set, confirmed against the panel (§12 Stage 5); confirmed and not re-decided: excluded@v stands either way, and a divergence is a revision candidate for the next version',
    registered: { d_min: reg.d_min, d_near: reg.d_near, n_K: ctx.rows.n_K, n_T: ctx.rows.n_T, k_ctx_knots: ctx.settled.doc_open_token_knots ?? null, k_touch_knots: ctx.knots.touch },
    excluded_at: `excluded@${ctx.excludedDigest}`,
    grains: [
      'per model: the five frameworks\' values at that model\'s points (the grain the Stage 4 slice tested at, one model)',
      'framework means: each framework\'s mean over its two points, the grain the published values have; a framework the floor removes at either point is left out',
    ],
    d_pairs: state('notMeasured', 'D is demoted at every point at 0.9 (§5.2-D) and no D statistic is computed at Stage 5, so the slice\'s D pair (Generation L1 under C0 and C2, kept) is not re-tested'),
    tested: rowsTested,
    untested: rowsUntested,
    summary: {
      tested_pairs: rowsTested.length,
      agree_at_every_grain: rowsTested.filter((r) => Object.values(r.agrees).every((x) => x === true)).length,
      disagree: disagreeing.map((r) => ({ view: r.view, cell: r.cell, condition: r.condition, stage_4: r.stage_4, per_grain: Object.fromEntries([...models.map((m) => [m, r.per_model[m].test.state]), ['framework_means', r.framework_means.test.state]]) })),
      under_powered: rowsTested.filter((r) => Object.values(r.agrees).some((x) => x === null)).map((r) => `${r.view} × ${r.cell} (${r.condition})`),
      untested_pairs: rowsUntested.length,
      untested_the_test_would_exclude: wouldExclude.map((r) => ({ view: r.view, cell: r.cell, condition: r.condition, per_grain: Object.fromEntries([...models.map((m) => [m, r.per_model[m].test.state]), ['framework_means', r.framework_means.test.state]]) })),
    },
  };
}

/**
 * The publication's Stage 5 section: the record tools/record-stage5.mjs wrote and
 * the registry extension frozen from it, read as frozen — the way the
 * Non-degeneracy evidence row reads the Stage 4 slice record.
 */
export function stage5Section({ root, version }) {
  const rel = stage5RecordPath(version);
  if (!existsSync(join(root, rel))) return state('notApplicable', `no ${rel}: §12 Stage 5's items are not recorded for this version`);
  const text = readFileSync(join(root, rel), 'utf8');
  const rec = JSON.parse(text);
  const regDigest = /registry@([0-9a-f]{16})/.exec(rec.panel?.registry_the_runs_stamped ?? '')?.[1] ?? null;
  const s5 = loadStage5Registry(root, version, regDigest);
  if (s5.state !== 'held') throw new Error(`the Stage 5 registry is not one the publication reads: ${s5.why ?? s5.state}`);
  const sha = createHash('sha256').update(text.split('\r\n').join('\n')).digest('hex');
  if (s5.f.sources?.stage_5_record?.sha256 !== sha) throw new Error(`${rel} no longer hashes to the record ${STAGE5_STEM}@${s5.f.digest} was frozen from`);
  return {
    record: rel,
    record_sha256: sha,
    spec_site: rec.spec_site,
    panel: rec.panel,
    registry_stage5: { object: `${STAGE5_STEM}@${s5.f.digest}`, path: s5.rel, extends: `registry@${s5.f.extends.digest}`, values: s5.f.values },
    cross_fw_registry: rec.cross_fw_registry,
    exclusion_set: rec.exclusion_set,
    view_weights: rec.view_weights,
    redundancy_audit: rec.redundancy_audit,
    first_publication: rec.first_publication,
  };
}

/** The view weights against the panel: the registered weights stand; what the panel shows is the effective-weight norm (the effective-weight table row). */
export function viewWeightsConfirmation(effectiveRow, ctx) {
  const breaches = [];
  let maxRatio = 0;
  for (const [fw, f] of Object.entries(effectiveRow.frameworks)) {
    for (const [cell, c] of Object.entries(f.cells)) {
      if (typeof c.ratio_to_uniform_share === 'number') maxRatio = Math.max(maxRatio, c.ratio_to_uniform_share);
      if (typeof c.breach_of_e_cap === 'string' && !c.breach_of_e_cap.startsWith('0 of')) breaches.push({ framework: fw, cell, ratio_to_uniform_share: c.ratio_to_uniform_share, breach: c.breach_of_e_cap, class: c.class });
    }
  }
  return {
    item: 'the view weights, confirmed against the panel (§12 Stage 5); confirmed and not re-decided',
    weights_at: `weights@${ctx.weightsDigest}`,
    registered_view_weights: ctx.viewWeights,
    e_cap: effectiveRow.e_cap,
    largest_ratio_to_uniform_share: round(maxRatio, 4),
    cells_past_e_cap: breaches,
    reading: 'the effective-weight table row, each point at its own demotion set; a breach is published and is a revision candidate, never a trigger (§7.5) — carried as item 15 of the carry-forward record',
  };
}
