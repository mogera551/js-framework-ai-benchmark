#!/usr/bin/env node
// Score Stage 5's runs (audit §256–§257): the axes, the gates, the deductions and the
// composites, per framework × model point, and the published value per framework as
// the uniform mean of its points with the between-model variance beside it.
//
//   node tools/score/score.mjs --dir <run dir> [--dir <run dir> …] [--out file.json]
//                              [--resamples <n>]   (the registered 2,000 by default)
//                              [--allow-unadmitted] (a development pass: report the runs
//                              scoring would refuse instead of refusing them)
//                              [--version 0.9]     (the frozen objects read: catalog/*-<version>.json)
//                              [--f-record <file>] (F's measurement, tools/score/measure-f.mjs; required
//                              where the version admits F's classifier and the runs are 0.8)
//
// A run directory is a model point's traces (tools/pilot.mjs's Stage 5 layout:
// traces/runs/stage5-<version>-<model>). The readings the scorer applies where
// §0.2-4's pre-registration needs them decided are registry@'s `readings`, and every
// one it implements is named beside the code that applies it. Nothing here moves a
// trace: it reads, and writes the report it is asked for.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRuns, taskManifest } from './lib/runs.mjs';
import { loadContext } from './lib/context.mjs';
import { loadTrap, placementsFor, trapMatrix } from './lib/trap.mjs';
import { scoreP } from './axes/p.mjs';
import { scoreL } from './axes/l.mjs';
import { scoreV } from './axes/v.mjs';
import { scoreK } from './axes/k.mjs';
import { scoreI, classificationOf } from './axes/i.mjs';
import { scoreT } from './axes/t.mjs';
import { scoreA } from './axes/a.mjs';
import { scoreR, trappedNorms } from './axes/r.mjs';
import { scoreGates, treesOf } from './axes/gates.mjs';
import { scoreBCount } from './axes/b.mjs';
import { fRates, fSlope, fDeduction } from './axes/f.mjs';
import { admits } from './lib/classifiers.mjs';
import { composites } from './lib/composite.mjs';
import { bKnots, bDeduction, frameworkCounts } from './lib/panel.mjs';
import { mean, sampleSd } from './lib/stats.mjs';
import { ROWS } from './lib/constants.mjs';
import { bootstrapPoint, bootstrapFramework, rInterval, noInterval, RESAMPLES } from './lib/ci.mjs';
import { checkAllocation } from './lib/allocation.mjs';
import { admissionProblems } from './lib/admit.mjs';
import { loadStage5Registry, traceSetDigest, sameKnots, STAGE5_STEM } from '../lib/stage5-registry.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** The readings registry@v must carry for this scorer, by name (tools/score/lib/readings.mjs). */
export { SCORING_READINGS as READINGS } from './lib/readings.mjs';
import { SCORING_READINGS } from './lib/readings.mjs';
import { guardArgs } from '../lib/cli.mjs';

/** A point's runs, split out of a record list by framework and model name. */
export function pointsOf(runs) {
  const by = new Map();
  for (const r of runs) {
    const key = `${r.framework}|${r.model?.name}`;
    if (!by.has(key)) by.set(key, { framework: r.framework, model: r.model?.name, runs: [] });
    by.get(key).runs.push(r);
  }
  return [...by.values()];
}

/**
 * A framework's value over its points: f of the points' values, or none where any
 * point has none. pointComposites gives a point with a missing axis no composite —
 * a hole in the allocation is not a zero — and the framework's mean read that null
 * as 0 until audit §258, publishing 0.00 for every framework of a sensitivity pass
 * that emptied one of P's cells.
 */
export const overPoints = (xs, f) => (xs.some((x) => x === null || x === undefined) ? null : f(xs));

/** The units a point is missing against the allocation, and the count each holds. */
export function unitCounts(runs) {
  const by = new Map();
  for (const r of runs) {
    const k = `${r.type} ${r.level}|${r.cond}`;
    by.set(k, (by.get(k) ?? 0) + 1);
  }
  return by;
}

/** The frozen data a framework's points all read: loaded once. */
export function frameworkData(framework, env) {
  const { ctx, trap, matrix } = env;
  const placements = placementsFor(framework, trap, matrix);
  const manifests = new Map(placements.map((p) => [p.task, taskManifest(ctx.root, p.task)]));
  return {
    I: scoreI(ctx.root, framework, { nApp: ctx.rows.n_app }),
    applicable: classificationOf(ctx.root, framework).applicable,
    silentShare: (({ silent, applicable }) => (applicable ? silent / applicable : 0))(classificationOf(ctx.root, framework)),
    norms: trappedNorms({ framework, placements, goldSets: trap.goldSets, manifests }),
  };
}

/** Score a point over a list of its runs (the point's own, or a resample of them). */
export function scoreRuns(point, runs, env, fw) {
  const { ctx, toolingWrites, startCore } = env;
  const P = scoreP(runs, ctx);
  const L = scoreL(runs, ctx);
  const V = scoreV(runs, ctx);
  const K = scoreK(runs, ctx);
  const T = scoreT(runs, ctx);
  const A = scoreA(runs, ctx);
  const R = scoreR(runs, { norms: fw.norms, applicable: fw.applicable, silentShare: fw.silentShare, sMin: ctx.rows.s_min });
  const gates = scoreGates(runs, { writesFor: (r) => toolingWrites(r), startCore, gFire: ctx.rows.g_fire });
  const b = scoreBCount(runs);
  // F's rates, where the version admits its classifier and F was measured (audit
  // §311); at 0.9 there is no F term to read and the point carries none.
  const F = env.f ? fRates(runs, env.f.record, { admitted: env.f.admitted }) : null;
  const demoted = ['D'];
  if (L.X === true) demoted.push('L');
  if (T.demoted) demoted.push('T');
  return {
    framework: point.framework,
    model: point.model,
    runs: runs.length,
    unit_counts: Object.fromEntries(unitCounts(runs)),
    allocation: checkAllocation(runs, ctx.allocationCellsOf(point.framework)),
    axes: { I: fw.I, P, L, V, K, T, A, R },
    gates,
    bCount: b.count,
    b_cells: b.cells,
    demoted,
    caps: {
      boot: gates.boot_fires ? ctx.rows.cap_boot : null,
      core: gates.core_fires ? ctx.rows.cap_core : null,
    },
    trees_present: runs.every((r) => r.type === 'Comprehension' || treesOf(r) !== null),
    ...(F ? { F } : {}),
  };
}

/** The composites of one scored point, from its axes, the demotions, the deductions. */
export function pointComposites(p, bKnotSet, weights, fSlopeSet = null) {
  // A point whose population is not complete has no composite: a hole in the
  // allocation is not a zero, and the missing axes are named instead.
  const missing = ['I', 'P', 'V', 'K', 'T', 'A'].filter((a) => p.axes[a].value === null || p.axes[a].value === undefined);
  if (p.axes.R.s_R === null) missing.push('R');
  if (!p.axes.L.X && (p.axes.L.value === null || p.axes.L.value === undefined)) missing.push('L');
  if (missing.length) return { total: null, core: null, missing };
  const scores = {
    I: p.axes.I.value, R: p.axes.R.s_R, P: p.axes.P.value, V: p.axes.V.value, K: p.axes.K.value,
    T: p.axes.T.value, A: p.axes.A.value, L: p.axes.L.X ? null : p.axes.L.value, D: null,
  };
  const B = bDeduction(p.bCount, bKnotSet);
  // F: 0 where the version measured no F (0.9); where it did, the deduction under
  // the panel's slope, or no term where the slope or the point's artifacts are
  // missing (§6.2's not-measurable, labelled).
  const Fd = fSlopeSet && p.F ? fDeduction(p.F.sum, fSlopeSet) : null;
  const Fv = Fd ?? 0;
  const { total, core, ...parts } = composites({ scores, weights, demoted: new Set(p.demoted), F: Fv, B, caps: p.caps });
  return { total, core, B, F: Fv, ...(fSlopeSet ? { F_label: Fd === null ? 'not-measurable' : 'measured' } : {}), ...parts, scores };
}

/** A scored point's composites, withheld where the point misses a run of its allocation
 *  and the pass is the scored one (§7.2; audit §319). */
export function composeScored(p, knots, weights, fSlopeSet = null, { allocationHolds = true } = {}) {
  const holes = allocationHolds ? (p.allocation?.missing ?? []) : [];
  return holes.length ? { total: null, core: null, missing_runs: holes } : pointComposites(p, knots, weights, fSlopeSet);
}

/** The scalars a confidence interval is wanted for, off one scored point. */
function scalarsOf(point, knots, weights, fSlopeSet = null) {
  const c = pointComposites(point, knots, weights, fSlopeSet);
  return {
    total: c.total, core: c.core,
    P: point.axes.P.value, L: point.axes.L.X ? null : point.axes.L.value, V: point.axes.V.value,
    K: point.axes.K.value, T: point.axes.T.value, A: point.axes.A.value, R: point.axes.R.s_R,
    boot_share: point.gates.boot_share, core_share: point.gates.core_share,
  };
}

/** Everything the Stage 5 scorer publishes, from the runs of the given directories. */
/** The starting tree's core verdict per (task, framework), measured once on the
 *  frozen harness (tools/score/measure-start-core.mjs); null where it was not. */
export function loadStartCore(root, version = '0.9', { allowStale = false } = {}) {
  const p = join(root, 'corpus', `start-core-${version}.json`);
  if (!existsSync(p)) return () => null;
  const f = JSON.parse(readFileSync(p, 'utf8'));
  // The values are the core sets' verdicts on the starting trees, so they hold
  // for the tasks object they were measured over and no other (audit §259). A
  // development pass may score against a stale file; a scoring pass may not.
  const catalog = join(root, 'catalog', `tasks-${version}.json`);
  const held = existsSync(catalog) ? `tasks@${JSON.parse(readFileSync(catalog, 'utf8')).digest}` : null;
  if (!allowStale && f.tasks !== held) {
    throw new Error(`scoring refused: corpus/start-core-${version}.json was measured over ${f.tasks ?? 'an unrecorded tasks object'}, and the catalogue holds ${held ?? 'no tasks object'} — re-measure with tools/score/measure-start-core.mjs`);
  }
  return (run) => f.values?.[run.task]?.[run.framework]?.core_passed_any ?? null;
}

/**
 * mapRuns, when given, transforms the loaded runs before anything is scored: a
 * diagnostic pass reads the measurement under another reading or on a part of it
 * (tools/score/reanalyze.mjs). A mapped set is never the release, so B's knots are
 * its own and the frozen ones are not required of it. Without it nothing changes.
 */
export function scoreStage5({ root = ROOT, dirs, version = '0.9', startCore = null, resamples = 0, seed = 20261203, allowUnadmitted = false, mapRuns = null, fRecord = null }) {
  startCore ??= loadStartCore(root, version, { allowStale: allowUnadmitted });
  const ctx = loadContext({ root, version });
  const tasksFile = JSON.parse(readFileSync(join(root, 'catalog', `tasks-${version}.json`), 'utf8'));
  const trap = loadTrap({ root, tasksFile });
  const matrix = trapMatrix(root, ctx.matrix);
  const toolingWrites = (r) => taskManifest(root, r.task).handed_over_in?.tooling_writes?.[r.framework] ?? [];
  const env = { ctx, trap, matrix, toolingWrites, startCore };
  const loaded = dirs.flatMap((d) => loadRuns({ root, dir: d }));
  const runs = mapRuns ? mapRuns(loaded) : loaded;
  // Refuse before computing anything: one release, frozen objects, the trees kept
  // (tools/score/lib/admit.mjs). A development pass may report instead.
  const admission = admissionProblems(runs, ctx, (r) => treesOf(r) !== null);
  if (admission.length && !allowUnadmitted) {
    const NL = String.fromCharCode(10);
    const head = admission.slice(0, 8).map((p) => `  ${p.file ?? '-'}: ${p.why}`).join(NL);
    throw new Error(`scoring refused: ${admission.length} problem(s) with the runs —${NL}${head}${admission.length > 8 ? `${NL}  …` : ''}`);
  }
  // F (audit §311): a version that admits F's classifier scores F on its 0.8 runs
  // from the record tools/score/measure-f.mjs took with that classifier.
  const fAdmitted = { borrowed: admits(ctx, 'f-borrowed'), invented: admits(ctx, 'f-invented') };
  if ((fAdmitted.borrowed || fAdmitted.invented) && runs.some((r) => r.schema && r.schema !== 'aoi-trace/0.7')) {
    if (!fRecord) throw new Error('scoring refused: the version admits F\'s classifier and no F record was given — measure it with tools/score/measure-f.mjs and pass --f-record');
    if (fRecord.classifier?.digest !== ctx.classifiers['f-borrowed']?.digest) throw new Error(`scoring refused: the F record was taken by the classifier at ${fRecord.classifier?.digest}, and the version admits ${ctx.classifiers['f-borrowed']?.digest}`);
    env.f = { record: fRecord, admitted: fAdmitted };
  }
  const points = pointsOf(runs).map((p) => {
    const fw = frameworkData(p.framework, env);
    return { point: p, fw, scored: scoreRuns(p, p.runs, env, fw) };
  });
  const knots = bKnots(frameworkCounts(points.map((x) => x.scored)));
  const stage5 = stage5Registry({ root, version, ctx, dirs, knots, mapped: mapRuns !== null });
  const fSlopeSet = env.f ? fSlope(points.map((x) => x.scored)) : null;
  // §7.2: "A point missing a run of its allocation has no composite, and neither has
  // its framework." Until audit §319 the scorer gave such a point the mean over its
  // remaining cells (carry-forward's instruments list); no point of the first
  // measurement was missing one. Applied to the scored pass and not to one whose
  // runs mapRuns transformed, a diagnostic over a subset of them.
  const composed = points.map((x) => ({ ...x.scored, composites: composeScored(x.scored, knots, ctx.weights, fSlopeSet, { allocationHolds: mapRuns === null }) }));
  // Per framework: the mean over its points, and the between-model variance.
  const byFw = new Map();
  composed.forEach((p, i) => {
    if (!byFw.has(p.framework)) byFw.set(p.framework, []);
    byFw.get(p.framework).push(i);
  });
  const axisMean = (idx, axis) => {
    const vals = idx.map((i) => (axis === 'R' ? composed[i].axes.R.s_R : axis === 'L' ? (composed[i].axes.L.X ? null : composed[i].axes.L.value) : composed[i].axes[axis].value));
    const v = vals.filter((x) => x !== null && x !== undefined);
    return v.length ? mean(v) : null;
  };
  const frameworks = [...byFw.entries()].map(([framework, idx]) => ({
    framework,
    points: idx.map((i) => composed[i].model),
    total: overPoints(idx.map((i) => composed[i].composites.total), mean),
    core: overPoints(idx.map((i) => composed[i].composites.core), mean),
    between_model_sd_total: overPoints(idx.map((i) => composed[i].composites.total), sampleSd),
    between_model_sd_core: overPoints(idx.map((i) => composed[i].composites.core), sampleSd),
    axes: Object.fromEntries(['I', 'R', 'P', 'V', 'K', 'T', 'A', 'L'].map((a) => [a, axisMean(idx, a)])),
  }));
  // The confidence intervals (decision 2-8): percentile bootstraps over the runs of
  // each unit, the B deduction's knots held at the panel's; R's from the norms.
  let ci = null;
  if (resamples > 0) {
    const scoreOf = (x, rs) => scalarsOf(scoreRuns(x.point, rs, env, x.fw), knots, ctx.weights, fSlopeSet);
    ci = {
      method: {
        resamples, seed, unit: 'runs resampled with replacement within each (type × level, condition), variants pooled',
        bounds: 'percentile, 2.5 and 97.5', knots: "B's knots held at the panel's point estimate",
      },
      points: points.map((x, i) => ({
        framework: x.point.framework, model: x.point.model,
        ci: {
          ...bootstrapPoint({ point: x.point, score: (rs) => scoreOf(x, rs), resamples, seed: seed + i }),
          ...Object.fromEntries(noInterval(x.scored).map((k) => [k, null])),
        },
        R: rInterval(composed[i].axes.R, ctx),
      })),
      frameworks: frameworks.map((f, k) => {
        const mine = points.filter((x) => x.point.framework === f.framework);
        return {
          framework: f.framework,
          ci: bootstrapFramework({ points: mine, score: (x, rs) => scoreOf(x, rs), resamples, seed: seed + 1000 + k, keys: ['total', 'core'] }),
          R: mine.map((x) => rInterval(composed[points.indexOf(x)].axes.R, ctx)),
        };
      }),
    };
  }
  return { version, readings: SCORING_READINGS, admission: { problems: admission, admitted: admission.length === 0 }, b_knots: knots, ...(fSlopeSet ? { f_slope: fSlopeSet } : {}), registry_stage5: stage5, points: composed, frameworks, rows: ROWS, ci };
}

/**
 * The registry values Stage 5 set, frozen as an extension of the registry the runs
 * stamped (tools/lib/stage5-registry.mjs, audit §271). Where the scored set is the
 * release the values were read off — the same traces, byte for byte — the panel's
 * knots must be the frozen ones, and scoring refuses otherwise; another set (a
 * development pass, one model's half) is scored on its own panel's knots and says so.
 */
function stage5Registry({ root, version, ctx, dirs, knots, mapped = false }) {
  const s = loadStage5Registry(root, version, ctx.registryDigest);
  if (s.state === 'none') return { state: 'none', why: `no ${s.rel}: B's knots are the panel's and not frozen` };
  if (s.state !== 'held') throw new Error(`scoring refused: ${s.why} — a frozen object edited after its freeze is not one scoring reads`);
  const B = s.f.values?.B ?? {};
  const frozen = { lower: B.lower_knot ?? null, upper: B.upper_knot ?? null };
  const release = !mapped && traceSetDigest(root, dirs).sha256 === s.f.sources?.traces?.sha256;
  const agree = sameKnots(frozen, knots);
  if (release && !agree) {
    throw new Error(`scoring refused: the release the values in ${s.rel} were frozen on gives B's knots ${knots.lower} / ${knots.upper}, and ${STAGE5_STEM}@${s.f.digest} froze ${frozen.lower} / ${frozen.upper}`);
  }
  return {
    state: 'held',
    object: `${STAGE5_STEM}@${s.f.digest}`,
    extends: `registry@${s.f.extends?.digest}`,
    path: s.rel,
    release,
    b_knots_frozen: frozen,
    b_knots_agree: agree,
    f_slope: s.f.values?.F?.state ?? null,
    reading: release
      ? 'the scored set is the release the values were frozen on, and the panel\'s knots are the frozen ones'
      : 'the scored set is not the release the values were frozen on; it is scored on its own panel\'s knots, which are not the version\'s',
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  guardArgs(import.meta.url, { string: ['--dir', '--out', '--resamples', '--version', '--f-record'], boolean: ['--allow-unadmitted'], multiple: ['--dir'] });
  const args = process.argv.slice(2);
  const dirs = [];
  let out = null;
  let resamples = RESAMPLES;
  let version = '0.9';
  let fRecord = null;
  const allowUnadmitted = args.includes('--allow-unadmitted');
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--dir') { dirs.push(args[i + 1]); i += 1; }
    else if (args[i] === '--out') { out = args[i + 1]; i += 1; }
    else if (args[i] === '--resamples') { resamples = Number(args[i + 1]); i += 1; }
    else if (args[i] === '--version') { version = args[i + 1]; i += 1; }
    else if (args[i] === '--f-record') { fRecord = JSON.parse(readFileSync(args[i + 1], 'utf8')); i += 1; }
  }
  if (!dirs.length) { console.error('usage: node tools/score/score.mjs --dir <run dir> [--dir …] [--resamples n] [--out file.json]'); process.exit(2); }
  const report = scoreStage5({ dirs, resamples, allowUnadmitted, version, fRecord });
  const json = JSON.stringify(report, null, 2) + '\n';
  if (out) writeFileSync(out, json); else console.log(json);
}
