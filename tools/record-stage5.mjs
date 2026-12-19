#!/usr/bin/env node
// §12 Stage 5 of a version, item by item as that row lists them, read off the
// panel's traces and the scorer (audit §271).
//
//   node tools/record-stage5.mjs --dir <run dir> [--dir …] [--version 0.9]
//                                [--out corpus/stage-5-<v>.json]
//
// THE ROW'S ITEMS, in its order:
//
//   1. the cross-FW registry parameters — B's absolute knots (or the record that
//      the panel supplied no calibration), F's slope on the same terms, cross-FW
//      saturation, R's merge configuration, and the cross-FW AOI(τ) curve levels
//      S₅₀ is read against. Of these, B's knots and F's slope are registry values
//      (§6.4's B and F transfer rows) and are frozen from this record by
//      tools/freeze-stage5.mjs; the saturation verdict is §7.3's, which the θ_sat
//      row says reads that value rather than setting one; R's merge configuration
//      was decided before any Stage 5 result (the registry's reading
//      kappa_R_unmeasured); and the curve levels are "an input to the next
//      version's registration" (the S₅₀ row). Each is recorded with that reading.
//   2. the Stage 4 exclusion set and view weights, confirmed against the panel —
//      not re-decided — with the comparison published whether or not it agrees
//      (tools/score/views/stage5-rows.mjs).
//   3. the inter-axis redundancy audit (§11-8) at §6.4's ρ_red unit.
//   4. the first published measurement over the registered panel.
//
// Nothing here is a timestamp or a random draw, so the record rebuilds byte for
// byte from the same traces and frozen objects.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { scoreStage5 } from './score/score.mjs';
import { loadRuns } from './score/lib/runs.mjs';
import { loadContext } from './score/lib/context.mjs';
import { frameworkCounts } from './score/lib/panel.mjs';
import { pushCoverage, l1Saturation } from './score/views/l1-rows.mjs';
import { interAxisCorrelation } from './score/views/score-rows.mjs';
import { effectiveWeights } from './score/views/weights-rows.mjs';
import { exclusionConfirmation, viewWeightsConfirmation } from './score/views/stage5-rows.mjs';
import { FRAMEWORKS, mean, sampleSd, round } from './score/views/common.mjs';
import { trapNormsFor } from './score/publish.mjs';
import { traceSetDigest, stage5RecordPath } from './lib/stage5-registry.mjs';
import { guardArgs } from './lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);

/** sha256 of a file read as UTF-8 with CRLF taken as LF (the Stage 4 record's evidence rule). */
const evidenceSha = (root, rel) => createHash('sha256').update(readFileSync(join(root, rel), 'utf8').split('\r\n').join(LF)).digest('hex');

export function recordStage5({ root = ROOT, dirs, version = '0.9' }) {
  const ctx = loadContext({ root, version });
  const score = scoreStage5({ root, dirs, version, resamples: 0 });
  const runs = dirs.flatMap((d) => loadRuns({ root, dir: d }));
  const models = [...new Set(score.points.map((p) => p.model))].sort();
  const traces = traceSetDigest(root, dirs);

  // 1. B's knots: the scorer's, with the per-framework counts they are read off.
  const counts = frameworkCounts(score.points);
  const k = score.b_knots;
  const bKnots = k.reason
    ? { state: 'the panel supplied no calibration', panel: k.reason, counts }
    : {
      lower_knot: k.lower,
      upper_knot: k.upper,
      counts: FRAMEWORKS.map((fw) => ({ framework: fw, count: counts.find((c) => c.framework === fw)?.count ?? null })),
      rule: 'the lower knot is the ⌈n/2⌉-th of the per-framework counts in non-decreasing order (§6.3; the B transfer row\'s order statistic), the upper twice it; a framework\'s count is the mean over its points (decision 2-1, audit §256)',
      population: 'Generation tasks under C2, the final artifact, counted with the registered tokenizer (§6.3; reading b_count)',
      panel: 'neither a zero-median nor an artifact-free panel (§6.3), so the rule resolves',
      anchoring: 'the first panel that supplies a calibration: these knots anchor B and are carried forward frozen until a version declares a re-anchoring (§6.3, the B transfer row, §7.6)',
    };
  const fSlope = {
    state: 'not set: the panel supplied no calibration',
    why: 'no borrowed / invented classifier was run at 0.9, so the macro rates the F transfer row\'s order statistics are taken over are not measured (the micro API-error rates row); under the reading kappa_R_unmeasured each class is below κ_R and contributes 0 to the deduction (§6.2), so F is 0 at every point whatever φ (reading f_zero)',
    named_panels: '§6.2 names two panels that leave the rule unresolved, the zero-rate and the artifact-free panel; a panel whose rates were never measured is neither, which is carried as item 16 of the carry-forward record',
    consequence: 'no slope is anchored at 0.9; the first version whose panel supplies a calibration anchors φ under the F transfer row',
  };

  // Saturation: §7.3's verdict, as the L1 saturation rate row reads it.
  const sat = l1Saturation(runs, pushCoverage(runs, { root }), ctx);
  const saturation = {
    reading: 'not a registry value: the θ_sat row removed Stage 5\'s application of §7.3\'s cross-FW majority rule from its second part, the rule reading θ_sat rather than setting it; recorded because §12 Stage 5 lists it',
    theta_sat: ctx.settled.theta_sat?.value ?? ctx.settled.theta_sat ?? null,
    verdict: sat.version_level,
  };

  // The curve levels S₅₀ is read against: an input to the next version's registration.
  const taus = score.points[0].axes.L.curve.map((t) => ({ tau: t.tau, cond: t.cond }));
  const levels = Object.fromEntries(FRAMEWORKS.map((fw) => {
    const pts = score.points.filter((p) => p.framework === fw);
    return [fw, taus.map(({ tau, cond }) => {
      const xs = pts.map((p) => p.axes.L.curve.find((t) => t.cond === cond)?.value ?? null);
      return { tau, condition: cond, aoi: round(mean(xs), 4), between_model_sd: round(sampleSd(xs), 4) };
    })];
  }));

  const effective = effectiveWeights(score, ctx, { root, normsFor: trapNormsFor({ root, ctx, version }) });
  const corr = interAxisCorrelation(score);

  return {
    schema: `aoi-stage-5/${version}`,
    what_this_is: `§12 Stage 5 of ${version}, item by item as that row lists them, read off the panel's traces and the scorer by tools/record-stage5.mjs. It sets nothing: the two registry values it reads (B's knots, F's slope) are frozen from it by tools/freeze-stage5.mjs into catalog/registry-stage5-${version}.json, an extension of the registry the runs stamped (audit §271)`,
    version,
    spec_site: `docs/AOI-spec-${version}.md, §12, the Stage 5 row`,
    panel: {
      frameworks: FRAMEWORKS,
      models,
      runs: runs.length,
      run_directories: dirs,
      traces,
      registry_the_runs_stamped: `registry@${ctx.registryDigest}`,
    },
    cross_fw_registry: {
      b_knots: bKnots,
      f_slope: fSlope,
      saturation,
      r_merge_configuration: {
        configuration: '{R1, R2–5}',
        reading: 'decided before any Stage 5 result and frozen with the registry the runs stamped (reading kappa_R_unmeasured): R\'s floor configuration, T from the migration success rate alone, F 0, the runtime route unsettled',
      },
      s50_curve_levels: {
        reading: 'an input to the next version\'s registration (the S₅₀ row); S₅₀ itself is measured against and not re-derived (§12 Stage 5). A framework\'s level is the mean over its points, the between-model sd beside it',
        s50: ctx.rows.S50,
        levels,
      },
    },
    exclusion_set: exclusionConfirmation(score, runs, ctx, { root }),
    view_weights: viewWeightsConfirmation(effective, ctx),
    redundancy_audit: {
      unit: `the ${corr.n_points} framework × model points (§11-8, the ρ_red row)`,
      vki_decision_rule: corr.vki_decision_rule,
      defined_pairs: Object.entries(corr.matrix).filter(([, v]) => typeof v?.rho === 'number').map(([pair, v]) => ({ pair, ...v })),
      published_in: 'the inter-axis correlation row of the publication',
    },
    first_publication: {
      publication: `corpus/publication-${version}.json, rendered as docs/AOI-${version}-publication.md`,
      section_2_4_residue: 'the traces and the artifacts they bind by tree_hash are not yet published: they are outside the repository (traces/runs is ignored), and where they are placed is open (audit §270, §271)',
    },
    _evidence_digest: 'sha256 of each file read as UTF-8 with CRLF taken as LF, so a checkout that converts line endings names the same file',
    evidence: Object.fromEntries([
      `catalog/registry-${version}.json`, `catalog/weights-${version}.json`, `catalog/excluded-${version}.json`,
      `catalog/tasks-${version}.json`, `catalog/harness-${version}.json`, 'corpus/slice-0.9.json', `corpus/stage-4-${version}.json`,
    ].map((rel) => [rel, evidenceSha(root, rel)])),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  guardArgs(import.meta.url, { string: ['--dir', '--version', '--out'], multiple: ['--dir'] });
  const args = process.argv.slice(2);
  const dirs = [];
  let version = '0.9';
  let out = null;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--dir') { dirs.push(args[i + 1]); i += 1; }
    else if (args[i] === '--version') { version = args[i + 1]; i += 1; }
    else if (args[i] === '--out') { out = args[i + 1]; i += 1; }
  }
  if (!dirs.length) { console.error('usage: node tools/record-stage5.mjs --dir <run dir> [--dir …] [--version 0.9] [--out file.json]'); process.exit(2); }
  const record = recordStage5({ dirs, version });
  writeFileSync(resolve(ROOT, out ?? stage5RecordPath(version)), JSON.stringify(record, null, 2) + LF);
  const s = record.exclusion_set.summary;
  console.log(`B knots ${record.cross_fw_registry.b_knots.lower_knot} / ${record.cross_fw_registry.b_knots.upper_knot}; F ${record.cross_fw_registry.f_slope.state}`);
  console.log(`exclusion set: ${s.agree_at_every_grain} of ${s.tested_pairs} tested pairs agree at every grain; ${s.disagree.length} disagree; ${s.untested_the_test_would_exclude.length} of ${s.untested_pairs} untested pairs the test would exclude at some grain`);
}
