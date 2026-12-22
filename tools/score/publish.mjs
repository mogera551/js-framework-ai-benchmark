#!/usr/bin/env node
// Assemble the version's publication (§7.2, §7.4, §7.5, §7.6) from the scored
// output, Stage 5's traces and the frozen records.
//
//   node tools/score/publish.mjs --score <score.json> --dir <run dir> [--dir …]
//                                [--out <publication.json>] [--only 822,823,…]
//
// The score JSON is tools/score/score.mjs's output over the same directories.
// Nothing here scores: the composites and axes are the scorer's, and the rows
// are diagnostics read beside them (§7.5: "Unscored Diagnostics").
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRuns } from './lib/runs.mjs';
import { loadContext } from './lib/context.mjs';
import { scaffoldTestFiles } from './axes/k.mjs';
import { runScaffold } from './lib/scaffolds.mjs';
import { fpsr, effectiveContext, ladderSteps, r1Gap, submissionAndGreen, execTest, agentStepsRow } from './views/trace-rows.mjs';
import { lDiagnostics, kOutside, pResidual, interAxisCorrelation, contaminationGap, shippedTestEdits } from './views/score-rows.mjs';
import { pushCoverage, l1Saturation } from './views/l1-rows.mjs';
import { gateEvidence } from './views/gate-rows.mjs';
import { rRows } from './views/r-rows.mjs';
import { effectiveWeights } from './views/weights-rows.mjs';
import { dJudgeRates, normApplicability, normCoverage, catalogReproduction, deltaMix, sliceRows } from './views/record-rows.mjs';
import { equivalenceEntropy, judgedAgreement, microApiErrors, dConditionSet } from './views/state-rows.mjs';
import { exclusionComposites, thresholdBoundary } from './views/composite-rows.mjs';
import { unpricedProse } from './views/prose-rows.mjs';
import { localizationOverCount } from './views/localization-rows.mjs';
import { versionStamp, publishedValues, varianceReport, comparabilityStatements } from './views/published.mjs';
import { stage5Section } from './views/stage5-rows.mjs';
import { publicationSet } from './views/publication-set.mjs';
import { loadTrap, placementsFor, trapMatrix } from './lib/trap.mjs';
import { selectionFileOf } from '../lib/matrix.mjs';
import { trappedNorms } from './axes/r.mjs';
import { taskManifest } from './lib/runs.mjs';
import { guardArgs } from '../lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/**
 * The ledger's wall clock per run, keyed by the trace's path relative to the root.
 * A sonnet trace path the withdrawn half (§258) and its re-run (§261) share has two
 * entries; the later one is the run the trace is.
 */
export function ledgerWallClock(root) {
  const L = JSON.parse(readFileSync(join(root, 'tools', 'run-ledger.json'), 'utf8')).runs;
  const by = new Map();
  for (const e of L) {
    if (!e.trace || typeof e.harness_ms !== 'number') continue;
    const prev = by.get(e.trace);
    if (!prev || e.at > prev.at) by.set(e.trace, e);
  }
  return (run) => {
    const rel = run.path ? run.path.slice(root.length + 1).split('\\').join('/') : null;
    const e = rel ? by.get(rel) : null;
    return e ? e.harness_ms / 60000 : null;
  };
}

/** Per framework, the trapped norms the R rows and the effective-weight table read. */
export function trapNormsFor({ root, ctx, version }) {
  const tasksFile = JSON.parse(readFileSync(join(root, 'catalog', `tasks-${version}.json`), 'utf8'));
  const trap = loadTrap({ root, tasksFile });
  const matrix = trapMatrix(root, ctx.matrix);
  return (framework) => {
    const placements = placementsFor(framework, trap, matrix);
    const manifests = new Map(placements.map((pl) => [pl.task, taskManifest(root, pl.task)]));
    return trappedNorms({ framework, placements, goldSets: trap.goldSets, manifests });
  };
}

/** mapRuns, when given, transforms the loaded runs before a row reads them, as score.mjs's does before it scores (tools/score/lib/compare-readings.mjs). */
export function publish({ root = ROOT, dirs, score, only = null, mapRuns = null }) {
  if (!score) throw new Error('the publication reads the scored output: pass --score');
  const ctx = loadContext({ root, version: score.version ?? '0.9' });
  const loaded = dirs.flatMap((d) => loadRuns({ root, dir: d }));
  const runs = mapRuns ? mapRuns(loaded) : loaded;
  const wallClock = ledgerWallClock(root);
  const normsFor = trapNormsFor({ root, ctx, version: score.version ?? '0.9' });
  let coverage = null;
  const coverageRow = () => (coverage ??= pushCoverage(runs, { root }));
  let saturation = null;
  const saturationRow = () => (saturation ??= l1Saturation(runs, coverageRow(), ctx));
  // One builder per row, keyed by the row's line in the spec; --only builds a subset
  // (a development pass: the gate evidence alone takes minutes).
  const builders = [
    [841, () => coverageRow()],
    [836, () => saturationRow()],
    [817, () => fpsr(runs)],
    [818, () => effectiveContext(runs)],
    [819, () => ladderSteps(runs)],
    [821, () => r1Gap(runs)],
    [824, () => lDiagnostics(score, ctx)],
    [825, () => kOutside(runs, ctx)],
    [826, () => pResidual(runs, score, saturationRow())],
    [827, () => submissionAndGreen(runs)],
    [829, () => execTest(runs)],
    [830, () => agentStepsRow(runs, { wallClock })],
    [838, () => interAxisCorrelation(score)],
    [847, () => shippedTestEdits(runs, { scaffoldTests: (r) => scaffoldTestFiles(root, r.framework, runScaffold(r)) })],
    [849, () => contaminationGap(runs)],
    [850, () => gateEvidence(runs, score)],
    [[822, 823, 840], () => rRows(runs, score, { root, normsFor, selectionRel: selectionFileOf(JSON.parse(readFileSync(join(root, 'catalog', `tasks-${score.version ?? '0.9'}.json`), 'utf8'))) })],
    [834, () => effectiveWeights(score, ctx, { root, normsFor })],
    [833, () => dJudgeRates({ root })],
    [835, () => normApplicability({ root })],
    [837, () => deltaMix({ root })],
    [839, () => normCoverage({ root })],
    [[842, 848], () => {
      const rs = sliceRows({ root, ctx, score });
      rs.find((r) => r.line === 842).composite_with_and_without_each_exclusion = exclusionComposites(score, runs, ctx);
      return rs;
    }],
    [832, () => thresholdBoundary(score, runs, ctx)],
    [844, () => unpricedProse(runs, { root, contextRow: effectiveContext(runs) })],
    [845, () => localizationOverCount(runs, { root })],
    [846, () => catalogReproduction({ root })],
    [820, () => equivalenceEntropy()],
    [828, () => judgedAgreement()],
    [831, () => microApiErrors()],
    [843, () => dConditionSet()],
  ];
  const wanted = (lines) => !only || [].concat(lines).some((l) => only.includes(l));
  const rows = builders.filter(([l]) => wanted(l)).flatMap(([, f]) => [].concat(f()))
    .filter((r) => !only || only.includes(r.line))
    .sort((x, y) => x.line - y.line);
  return {
    version: score.version ?? '0.9',
    runs: runs.length,
    stamp: versionStamp(runs, score, { root }),
    published: publishedValues(score, runs),
    variance: varianceReport(score),
    rows,
    comparability: comparabilityStatements(score, rows),
    stage_5: stage5Section({ root, version: score.version ?? '0.9' }),
    publication_set: publicationSet(runs, { root, version: score.version ?? '0.9' }),
    ...(only ? { only } : {}),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  guardArgs(import.meta.url, { string: ['--score', '--dir', '--out', '--only'], multiple: ['--dir'] });
  const args = process.argv.slice(2);
  const dirs = [];
  let out = null;
  let scorePath = null;
  let only = null;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--dir') { dirs.push(args[i + 1]); i += 1; }
    else if (args[i] === '--out') { out = args[i + 1]; i += 1; }
    else if (args[i] === '--score') { scorePath = args[i + 1]; i += 1; }
    else if (args[i] === '--only') { only = args[i + 1].split(',').map(Number); i += 1; }
  }
  if (!dirs.length) { console.error('usage: node tools/score/publish.mjs --score <score.json> --dir <run dir> [--dir …] [--out file.json]'); process.exit(2); }
  const score = scorePath ? JSON.parse(readFileSync(scorePath, 'utf8')) : null;
  const pub = publish({ dirs, score, only });
  const json = JSON.stringify(pub, null, 2) + '\n';
  if (out) writeFileSync(out, json); else console.log(json);
}
