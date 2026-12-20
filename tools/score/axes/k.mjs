// K — knowledge economy (§5.2-K), the touch side: the files a run touched on the
// Modification cells under C2, per green run, as the union of its gen.edit files
// less the excluded test files (§2.2's E \ R). The context side is excluded at
// 0.9 — every one of its cells — so K reads the touch side alone
// (catalog/weights-0.9.json's after_exclusions; the knots are re-derived at 1 / 4,
// registry@'s settled values).
//
// Test files (audit §256, decision 2-5): a test file the frozen scaffold ships —
// at 0.9 Angular's src/app/app.spec.ts alone — is a shipped test of the starting
// repository and is not charged to a run that edited it.
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { treesOf, lastSubmission } from '../lib/trees.mjs';
import { shippedTestFiles } from '../lib/artifact.mjs';
import { reinstated } from '../lib/resolve.mjs';
import { isBinary } from '../lib/formatting.mjs';
import { alignBoth, splitLines } from '../lib/differ.mjs';
import { median, mean, boundedLinearInverse } from '../lib/stats.mjs';
import { frozenScaffold, runScaffold } from '../lib/scaffolds.mjs';

const CELLS = [['Modification', 'L3'], ['Modification', 'L4']];
const TEST_FILE = /\.(spec|test)\.[A-Za-z]+$/;

const SCAFFOLD_TESTS = new Map();
/** The test files the frozen scaffold of a framework ships, as its paths. With a
 *  digest — the one a run's mode field names — it is that scaffold's, wherever it
 *  is kept (tools/score/lib/scaffolds.mjs, audit §305); without one, a run that
 *  names none (the self-tests' synthetic runs), it is the live scaffold's. */
export function scaffoldTestFiles(root, framework, digest = null) {
  const key = `${root}|${framework}|${digest}`;
  if (SCAFFOLD_TESTS.has(key)) return SCAFFOLD_TESTS.get(key);
  const dir = digest ? frozenScaffold(root, framework, digest) : join(root, 'tools', 'scaffolds', framework, 'files');
  const out = [];
  const walk = (d, rel) => {
    if (!existsSync(d)) return;
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(join(d, e.name), p);
      else if (TEST_FILE.test(e.name)) out.push(p);
    }
  };
  walk(dir, '');
  out.sort();
  SCAFFOLD_TESTS.set(key, out);
  return out;
}

/** The excluded test files for a run: the scaffold's, and the task's shipped
 *  paths. §2.2's reinstatement cannot reach an excluded test file at 0.9 unless a
 *  non-test module of the artifact imports it; the caller checks the trees. */
export function excludedTests(run, ctx) {
  const set = new Set(scaffoldTestFiles(ctx.root, run.framework, runScaffold(run)));
  for (const p of shippedTestFiles(run)) set.add(p);
  return set;
}

/** The excluded tests for a run, less the ones its own modules import (§2.2's
 *  reinstatement, evaluated once at run end over the modules the run wrote: the
 *  resolver of tools/score/lib/resolve.mjs). */
export function effectiveTests(run, ctx) {
  if (run._effectiveTests) return run._effectiveTests;
  const E = excludedTests(run, ctx);
  const trees = E.size ? treesOf(run) : null;
  const end = trees?.manifest.checkpoints.at(-1) ?? null;
  if (!end) return E;
  const startSha = trees.manifest.start ?? {};
  const modules = [];
  for (const [path, sha] of Object.entries(end.changed)) {
    const buf = trees.blob(sha);
    if (isBinary(buf)) continue;
    const text = buf.toString('utf8');
    const before = path in startSha ? trees.blob(startSha[path]).toString('utf8') : '';
    const b = splitLines(text);
    const hunkLines = alignBoth(splitLines(before), b).hunks.flatMap((h) => b.slice(h.bFrom - 1, h.bTo));
    modules.push({ path, text, hunkLines });
  }
  const back = reinstated(modules, E);
  run._effectiveTests = back.size ? new Set([...E].filter((p) => !back.has(p))) : E;
  return run._effectiveTests;
}

export function touchedFiles(run, ctx) {
  const E = effectiveTests(run, ctx);
  return run.editedFiles.filter((f) => !E.has(f));
}

export function scoreK(runs, ctx) {
  const knots = ctx.knots.touch;
  const cells = [];
  for (const [type, level] of CELLS) {
    if (ctx.isExcluded('K_touch', `${type} ${level}`, 'c2')) continue;
    const all = runs.filter((r) => r.type === type && r.level === level && r.cond === 'c2');
    if (!all.length) continue;
    const greens = all.filter((r) => r.green);
    // §7.1: clamp each run's count to the knot range, then the median, then the map.
    const counts = greens.map((r) => Math.min(knots.cap, Math.max(knots.floor, touchedFiles(r, ctx).length)));
    // A cell with fewer than n_K green runs enters at x_cap and scores 0 (§5.2-K).
    const short = greens.length < ctx.rows.n_K;
    const m = short ? null : median(counts);
    const points = short ? 0 : boundedLinearInverse(m, knots.floor, knots.cap);
    cells.push({
      unit: `${type} ${level}|c2`, runs: all.length, greens: greens.length, below_n_K: short,
      median_touched: m, points,
    });
  }
  return { axis: 'K', value: mean(cells.map((c) => c.points)), cells, knots };
}
