// B — boilerplate (§6.3), the deduction's count. The reading decided at audit §256
// (2-4): the token count of the final artifact's files the run created or changed
// relative to the starting tree it was handed (scaffold and given modules), less
// the excluded test files (§2.2's E  R) and the given modules — the sources under
// src/ in the extensions ts, tsx, js, jsx, vue, svelte and html (no styles, no
// configuration) — at their final content, in the frozen tokenizer. A test file a
// run writes itself is not in E, and is counted (§2.2). Generation tasks under C2 (§6.3), over submitted runs; per
// (cell × C2) a median, then the mean over the cells, which is one count per
// framework × model point. The deduction's knots are taken over the panel at
// Stage 5 (§6.3, §6.4), so this module returns counts and lib/panel.mjs maps them.
import { median, mean } from '../lib/stats.mjs';
import { effectiveTests } from './k.mjs';
import { treesOf, lastSubmission } from '../lib/trees.mjs';
import { countTokens } from '../../tokenizer.mjs';
import { isBinary } from '../lib/formatting.mjs';

export const CELLS = [['Generation', 'L1'], ['Generation', 'L2'], ['Generation', 'L3']];
const CODE = /\.(ts|tsx|js|jsx|vue|svelte|html)$/;

/** The paths of a run's final artifact that B counts, with their tokens. */
export function boilerplateFiles(run) {
  const trees = treesOf(run);
  if (!trees) return null;
  // The last submission's checkpoint: the artifact the run delivered (the run-end
  // tree is the same or later edits that were never submitted).
  const subs = trees.manifest.checkpoints.filter((c) => c.kind === 'submission');
  const cp = subs.at(-1);
  if (!cp) return null;
  const E = effectiveTests(run, { root: run.root });
  const given = new Set(run.given);
  const rows = [];
  for (const [path, sha] of Object.entries(cp.changed)) {
    if (!path.startsWith('src/') || !CODE.test(path) || E.has(path) || given.has(path)) continue;
    const buf = trees.blob(sha);
    if (isBinary(buf)) continue;
    rows.push({ path, tokens: countTokens(buf.toString('utf8')) });
  }
  return rows;
}

/** One run's count, or null where the run has no submitted artifact tree. */
export function boilerplateTokens(run) {
  // Cached: a bootstrap asks for a run's count thousands of times.
  if (run._bTokens !== undefined) return run._bTokens;
  const rows = boilerplateFiles(run);
  run._bTokens = rows === null ? null : rows.reduce((s, r) => s + r.tokens, 0);
  return run._bTokens;
}

/** The per-point count: median per cell over submitted runs, mean over cells. */
export function scoreBCount(runs) {
  const cells = CELLS.map(([type, level]) => {
    const xs = runs.filter((r) => r.type === type && r.level === level && r.cond === 'c2' && r.submitted)
      .map((r) => boilerplateTokens(r)).filter((x) => x !== null);
    return { cell: `${type} ${level}|c2`, n: xs.length, median: median(xs) };
  });
  const vals = cells.map((c) => c.median).filter((x) => x !== null);
  return { axis: 'B', count: vals.length ? mean(vals) : null, cells };
}
