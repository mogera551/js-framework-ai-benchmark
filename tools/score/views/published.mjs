// §7.2's published values and version stamp, §7.4's variance report, and the
// statements §7.6 has every report carry.
//
// THE STAMP (the user's decision of 2026-12-13): fourteen fields, one digest each.
// A field whose component carries several digests (corpus: sealed, adversarial,
// C-mix; mode: one scaffold per framework) is written as the digest of its
// component strings, and the components are listed in the annex; weights and
// excluded, which the trace carries in one component, are two fields. The demoted
// field is per framework, and a framework whose two points differ carries both
// (the user's decision of 2026-12-13).
import { createHash } from 'node:crypto';
import { state, FRAMEWORKS, mean, sampleSd, round } from './common.mjs';
import { loadStage5Registry, STAGE5_STEM } from '../../lib/stage5-registry.mjs';

const sha16 = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const fieldOf = (name, v) => (v.startsWith(`${name}@`) ? v.split(' ')[0] : `${name}@${v}`);

export function versionStamp(runs, score, { root = null } = {}) {
  const one = (k) => {
    const vals = [...new Set(runs.map((r) => r.stamps?.[k]))];
    if (vals.length !== 1) throw new Error(`the ${k} stamp is not one value over the runs: ${vals.length}`);
    return vals[0];
  };
  const index = [...new Set(runs.map((r) => r.index_version))];
  if (index.length !== 1) throw new Error('the runs carry more than one index version');
  const models = [...new Set(runs.map((r) => r.model?.name))].sort();
  const corpus = one('corpus');
  const modes = [...new Set(runs.map((r) => r.stamps?.mode))].sort();
  const [weights, excluded] = one('weights').split(' ');
  const catalog = one('catalog');
  const demoted = Object.fromEntries(FRAMEWORKS.map((fw) => {
    const pts = score.points.filter((p) => p.framework === fw);
    const sets = pts.map((p) => `{${[...p.demoted].sort().join(',')}}`);
    return [fw, new Set(sets).size === 1 ? sets[0] : pts.map((p, i) => `${sets[i]} (${p.model})`).join(' / ')];
  }));
  const fields = {
    index: index[0],
    model_set: `{${models.join(', ')}}`,
    harness: fieldOf('harness', one('harness')),
    corpus: `corpus@${sha16(corpus)}`,
    retriever: fieldOf('retriever', one('retriever')),
    catalog: fieldOf('catalog', catalog),
    tasks: fieldOf('tasks', one('tasks')),
    weights: fieldOf('weights', weights),
    registry: fieldOf('registry', one('registry')),
    judge: fieldOf('judge', one('judge')),
    tokenizer: fieldOf('tokenizer', one('tokenizer')),
    mode: `mode@${sha16(modes.join('\n'))}`,
    excluded: fieldOf('excluded', excluded),
  };
  const head = [fields.index, fields.model_set, fields.harness, fields.corpus, fields.retriever, fields.catalog, fields.tasks, fields.weights, fields.registry, fields.judge, fields.tokenizer, fields.mode, fields.excluded].join(' / ');
  // The registry values Stage 5 set (B's knots, F's slope), frozen as an extension of the
  // registry the runs stamped (audit §271). The stamp's field stays the header's (§2.1);
  // the annex names the extension, which is part of the registry as it stood (§2.4).
  const regDigest = /registry@([0-9a-f]{16})/.exec(fields.registry)?.[1] ?? null;
  const s5 = root ? loadStage5Registry(root, score.version ?? '0.9', regDigest) : { state: 'none' };
  if (s5.state !== 'none' && s5.state !== 'held') throw new Error(`the Stage 5 registry is not one the publication reads: ${s5.why}`);
  const registryStage5 = s5.state === 'held'
    ? {
      object: `${STAGE5_STEM}@${s5.f.digest}`,
      extends: `registry@${s5.f.extends.digest}`,
      values: s5.f.values,
      reading: 'the stamp\'s registry field is read off the run header (§2.1) and names the registry the runs ran under; the values §12 Stage 5 set off those runs cannot be in it, and are frozen in this extension, published with it as the registry as it stood for the version (§2.4). That the stamp alone cannot name them is carried as item 16',
    }
    : state('notApplicable', 'no Stage 5 registry is frozen for this version');
  return {
    fields,
    count: 14,
    string_per_framework: Object.fromEntries(FRAMEWORKS.map((fw) => [fw, `${head} / demoted=${demoted[fw]}`])),
    demoted,
    annex: {
      corpus: { digest_of: corpus.split(' ') },
      mode: { digest_of: modes },
      catalog: { framework_versions: catalog.split(' ').slice(1).join(' ').split('+') },
      registry_stage5: registryStage5,
      digest_rule: 'a field whose component carries several digests is written as the first 16 hex digits of the SHA-256 of its component strings, one per line in sorted order (mode) or as the trace carries them (corpus)',
    },
  };
}

const AXES = ['I', 'R', 'P', 'V', 'K', 'T', 'A', 'L', 'D'];

export function publishedValues(score, runs) {
  const fwRows = {};
  for (const fw of FRAMEWORKS) {
    const f = score.frameworks.find((x) => x.framework === fw);
    const pts = score.points.filter((p) => p.framework === fw);
    if (!f) continue;
    const ci = score.ci?.frameworks?.find((x) => x.framework === fw)?.ci ?? null;
    const axis = (a) => {
      const xs = pts.map((p) => p.composites.scores[a]);
      if (a === 'D') return state('notApplicable', 'D is demoted for every framework at 0.9');
      if (xs.some((x) => x === null)) return state('notApplicable', a === 'L' ? `L is demoted at ${xs.filter((x) => x === null).length} of the framework's ${xs.length} points (§5.2-L's guards)` : 'demoted');
      return { value: round(mean(xs), 2), between_model_sd: round(sampleSd(xs), 2) };
    };
    fwRows[fw] = {
      aoi_total: { value: round(f.total, 2), between_model_sd: round(f.between_model_sd_total, 2), ci95: ci ? [round(ci.total.lo, 2), round(ci.total.hi, 2)] : null },
      aoi_core: { value: round(f.core, 2), between_model_sd: round(f.between_model_sd_core, 2), ci95: ci ? [round(ci.core.lo, 2), round(ci.core.hi, 2)] : null },
      axes: Object.fromEntries(AXES.map((a) => [a, axis(a)])),
      aoi_curve: Object.fromEntries(pts[0].axes.L.curve.map((c) => [c.tau, round(mean(pts.map((p) => p.axes.L.curve.find((x) => x.tau === c.tau).value)), 2)])),
      deductions: {
        F: { value: 0, label: 'measured as 0 by the reading f_zero (each class below κ_R contributes 0)' },
        B: { value: round(mean(pts.map((p) => p.composites.B)), 3), between_model_sd: round(sampleSd(pts.map((p) => p.composites.B)), 3), knots: score.b_knots ? { lower: round(score.b_knots.lower, 2), upper: round(score.b_knots.upper, 2) } : null },
      },
      caps: pts.some((p) => p.caps?.boot || p.caps?.core) ? pts.map((p) => p.caps) : 'none: no gate fired at any point',
      d_condition_set: state('notApplicable', 'D is demoted for every framework at 0.9'),
    };
  }
  const order = Object.entries(fwRows).sort((a, b) => b[1].aoi_total.value - a[1].aoi_total.value).map(([fw]) => fw);
  // The run counts §2.2 and §7.5 publish beside the rates.
  const aborted = runs.filter((r) => r.status === 'aborted').length;
  const harnessFault = runs.filter((r) => r.stop_reason === 'harness_fault');
  return {
    section: '§7.2', frameworks: fwRows, order_by_aoi_total: order,
    primary_data: 'the AOI(τ) curve and the nine-axis vector are the primary data; the scalars are projections (§7.2)',
    single_model_values: 'not published: every value is a framework\'s mean over its two points, with the between-model sd beside it (§7.2; the user\'s decision of 2026-12-13)',
    notes: [
      'R ≈ 0 and N ≈ 0 at every framework measure that the models did not go to the documents — nearly every trap run reached green without a ladder injection and without opening a gold document (the off-corpus green share is 0.99 to 1, the R per-stage and per-norm detail row) — and not a failure of the instrument (audit §256, 3)',
      'Comprehension L2 and L3 were run and enter no view: K\'s context side is excluded at both and A is off them by construction; their C2 runs stay in the core gate\'s population (§7.1; corpus/stage-4-0.9.json, publication_duties)',
      'D is in the demoted set at every framework (π = 100/92 where X = {D}); L joins it at nine of the ten points (π = 100/82), AOI(0) being 100 there',
    ],
    runs: {
      scored: runs.length, per_point: 560, allocation: 'floor (§10-1): 5 frameworks × 2 models × 560 runs; the recommended allocation was not run',
      aborted, harness_fault: { total: harnessFault.length, aborted: harnessFault.filter((r) => r.status === 'aborted').length, green_after_the_verdict: harnessFault.filter((r) => r.status === 'green').length },
      departures: [
        'eleven sonnet runs aborted by an expired credential before any call reached the model were set aside and re-run, by the user\'s choice (audit §261; carry-forward 12)',
        'two sonnet runs and one opus run stopped across a host sleep or a power loss before writing a trace were re-run (audits §261, §263)',
        'the first sonnet half (2,758 runs under tasks@0c78198734bbe449) was withdrawn and is not published (audits §258, §259)',
        'every published value pools the public and the held-out variant of its task, and §2.4 withholds the held-out side\'s traces: the values are re-derivable from the published set over the public side only (the publication set, §2.4; audit §272; carry-forward 17)',
      ],
    },
  };
}

export function varianceReport(score) {
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = score.points.filter((p) => p.framework === fw);
    if (!pts.length) continue;
    out[fw] = {
      between_model_sd: Object.fromEntries(['total', 'core', ...AXES].map((k) => {
        const xs = pts.map((p) => (k === 'total' || k === 'core' ? p.composites[k] : p.composites.scores[k]));
        return [k, xs.some((x) => x === null) ? state('notApplicable', 'demoted at a point') : round(sampleSd(xs), 3)];
      })),
      intervals: {
        composites: 'the AOI-total and AOI-core intervals of the published values (2,000 percentile bootstraps)',
        axes: state('notMeasured', 'framework-grain intervals for the axes are not computed: the scorer bootstraps each point\'s axes, and a point\'s value is not published (§7.2)'),
        R: (score.ci?.frameworks?.find((x) => x.framework === fw)?.R ?? []).map((r) => (r.m === 1 ? state('notDefined', 'interval-not-computable: m = 1') : { lo: r.lo, hi: r.hi, m: r.m, df: r.df })),
      },
    };
  }
  return {
    section: '§7.4',
    seed_and_paraphrase_variance: state('notApplicable', 'signal for D, which is demoted at 0.9; noise for every other view, carried inside the intervals'),
    frameworks: out,
  };
}

export function comparabilityStatements(score, rows) {
  const line = (n) => rows.find((r) => r.line === n);
  const demotedDiffers = FRAMEWORKS.filter((fw) => new Set(score.points.filter((p) => p.framework === fw).map((p) => p.demoted.join(','))).size > 1);
  return {
    section: '§7.6',
    statements: [
      { what: 'within-version exceptions: composites taken at different demotion sets are not on the same scale', detail: `demoted sets: ${Object.entries(versionDemoted(score)).map(([fw, s]) => `${fw} ${s}`).join('; ')}${demotedDiffers.length ? `; ${demotedDiffers.join(', ')}'s two points differ, so its mean composite mixes two scales` : ''}` },
      { what: 'R\'s targeted norm IDs and effective weights', row: 'Trap-row effective weights (L823)' },
      { what: 'the residue volumes and the off-corpus green share, read against each other', rows: ['Unpriced scaffold prose (L844)', 'R per-stage and per-norm detail (L822)'] },
      { what: 'A\'s trap-row share', row: 'Trap-row effective weights (L823)' },
      { what: 'I\'s applicability profile and the false-positive bound per route; the runtime route is unsettled (κ not measured), so I is comparable within the version only', rows: ['Norm applicability profile (L835)', 'Norm coverage profile (L839)', 'Judged-instrument agreement (L828)'] },
      { what: 'cross-version conditions this version sets: T is scored from the migration success rate alone and F\'s classes contribute 0, both under the reading kappa_R_unmeasured' },
      score.registry_stage5?.state === 'held'
        ? { what: 'B\'s knots are anchored at this version and F\'s slope is not', detail: `B's knots ${round(score.registry_stage5.b_knots_frozen.lower, 2)} / ${round(score.registry_stage5.b_knots_frozen.upper, 2)} tokens, read off this panel as the first that supplies a calibration and frozen as ${score.registry_stage5.object}, extending ${score.registry_stage5.extends}; they are carried forward frozen until a version declares a re-anchoring (§6.3, §7.6). F's slope: ${score.registry_stage5.f_slope}, so no F anchoring stands after this version`, row: 'Stage 5 record (§12)' }
        : { what: 'B\'s knots and F\'s slope', detail: 'not frozen for this version' },
      { what: 'F\'s trap share beside R\'s off-corpus share', rows: ['Micro API-error rates (L831)', 'R per-stage and per-norm detail (L822)'] },
      { what: 'submission rates beside F and B', row: 'Submission and green rates (L827)' },
      { what: 'capped values beside n_lev and the submission rate', detail: score.points.some((p) => p.caps?.boot || p.caps?.core) ? 'see the gate evidence row' : 'none: no value is capped at 0.9' },
      { what: 'the composites\' non-same-task share', detail: 'the sum of R_effective, A and I; R_effective\'s rescaled marginal is w_R·(w_I + w_R)/w_I = 23.08 points before π (§7.2), and each point multiplies the scored sum by its π (1.087 where X = {D}, 1.2195 where X = {D, L})' },
      { what: 'L\'s formula per point and D demoted for every framework', detail: 'L is demoted at nine points (AOI(0) = 100: neither H nor Tτ identifiable) and scored as H alone at vue × claude-sonnet-5-5' },
      { what: 'excluded@v and the slice composition, with the untested pairs', row: 'Non-degeneracy evidence (L842)', detail: line(842) ? `${line(842).excluded.length} pairs excluded` : null },
      { what: 'cross-version comparability is a condition per quantity (§7.6, L867): its definition, excluded@v and every registry row, stamp field and instrument state it names must agree' },
      { what: 'warning', detail: 'plotting AOI-total across heterogeneous versions is invalid (§7.6)' },
    ],
  };
}

function versionDemoted(score) {
  return Object.fromEntries(FRAMEWORKS.map((fw) => {
    const sets = [...new Set(score.points.filter((p) => p.framework === fw).map((p) => `{${[...p.demoted].sort().join(',')}}`))];
    return [fw, sets.join(' / ')];
  }));
}
