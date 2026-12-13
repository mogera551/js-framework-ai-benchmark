// §7.5's localization over-count row (L845): per framework and Repair cell, the
// quantities that bound §4.4's predicate by publication — the scored submissions
// that rewrite more than half of a touched file or delete it, the injections
// localized per touched file, the formatting-only share of the localizing hunks and
// the two shares the refinement keeps out, the over-classification residue — and
// the error observation rate stratified by run outcome.
//
// The scored submission is the run's highest-indexed one, the one §4.4's predicate
// reads; the hunks are the registered differ's (tools/score/lib/differ.mjs, held to
// tools/lib/localize.mjs), and a localizing hunk is one whose starting side meets an
// injection's span (§4.4, tools/lib/localize.mjs's intersects).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { state, FRAMEWORKS, round, pointsByFramework, share, dist } from './common.mjs';
import { treesOf, lastSubmission } from '../lib/trees.mjs';
import { alignBoth, splitLines } from '../lib/differ.mjs';
import { intersects, keptShare } from '../../lib/localize.mjs';
import { isFormattingOnly, quotedExtents, linesWithOffsets } from '../lib/formatting.mjs';
import { withoutHoldout, withoutLineSequence, boundaryResidue } from './gate-rows.mjs';

function submissionProfile(run, injections) {
  const trees = treesOf(run);
  const last = trees ? lastSubmission(trees) : null;
  if (!last) return null;
  const startSha = trees.manifest.start ?? {};
  const startText = (p) => (p in startSha ? trees.blob(startSha[p]).toString('utf8') : null);
  const nowText = (p) => (p in last.changed ? trees.blob(last.changed[p]).toString('utf8') : last.deleted.includes(p) ? null : startText(p));
  const touched = [...new Set([...Object.keys(last.changed), ...last.deleted])].filter((p) => p in startSha);
  const rewrites = touched.filter((p) => { const now = nowText(p); return now === null || 1 - keptShare(splitLines(startText(p)), splitLines(now)) > 0.5; });
  const mine = injections.filter((x) => run.seeds.some((s) => s.inject_id === x.inject_id));
  const hunks = [];
  let localizedCount = 0;
  const files = new Set();
  for (const file of [...new Set(mine.map((x) => x.file))]) {
    const a = startText(file); const b = nowText(file);
    const spans = mine.filter((x) => x.file === file);
    if (b === null) { localizedCount += spans.length; files.add(file); continue; } // a deleted file localizes every injection in it
    const both = alignBoth(splitLines(a), splitLines(b)).hunks;
    const aExt = quotedExtents(file, a); const bExt = quotedExtents(file, b);
    const aOff = linesWithOffsets(a); const bOff = linesWithOffsets(b);
    for (const x of spans) if (both.some((h) => intersects({ from: h.aFrom, to: h.aTo }, x.line_start, x.line_end))) { localizedCount += 1; files.add(file); }
    for (const h of both) {
      if (!spans.some((x) => intersects({ from: h.aFrom, to: h.aTo }, x.line_start, x.line_end))) continue;
      const args = [aOff.slice(h.aFrom - 1, h.aTo), aExt, bOff.slice(h.bFrom - 1, h.bTo), bExt];
      const reg = isFormattingOnly(...args);
      hunks.push({ formattingOnly: reg === true, holdoutKeptOut: reg === false && withoutHoldout(...args) === true, lineSequenceKeptOut: reg === false && withoutLineSequence(...args) === true, residue: boundaryResidue(...args) });
    }
  }
  return { touched: touched.length, rewrites: rewrites.length, localized: localizedCount, filesWithLocalization: files.size, hunks };
}

export function localizationOverCount(runs, { root }) {
  const byFw = pointsByFramework(runs);
  const injectionsOf = new Map();
  const injections = (task) => {
    if (!injectionsOf.has(task)) injectionsOf.set(task, JSON.parse(readFileSync(join(root, 'tasks', task, 'injections.json'), 'utf8')).injections);
    return injectionsOf.get(task);
  };
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = byFw.get(fw);
    if (!pts) continue;
    out[fw] = {};
    for (const level of ['L2', 'L3']) {
      const rs = [...pts.values()].flat().filter((r) => r.type === 'Repair' && r.level === level && r.cond === 'c2');
      const prof = rs.map((r) => ({ r, p: r.submitted ? submissionProfile(r, injections(r.task)) : null }));
      const scored = prof.filter((x) => x.p);
      const hunks = scored.flatMap((x) => x.p.hunks);
      const eor = (pick) => {
        const xs = rs.filter(pick);
        const planted = xs.reduce((s, r) => s + r.seeds.length, 0);
        const localized = xs.reduce((s, r) => s + r.localized.filter((l) => l.correct).length, 0);
        return xs.length ? { runs: xs.length, localized, planted, rate: round(share(localized, planted)) } : state('notDefined', 'no run in this stratum');
      };
      out[fw][`Repair ${level}`] = {
        scored_submissions: scored.length,
        rewrite_more_than_half_or_delete_share: round(share(scored.filter((x) => x.p.rewrites > 0).length, scored.length)),
        injections_localized_per_touched_file: { per_run: dist(scored.filter((x) => x.p.touched).map((x) => x.p.localized / x.p.touched)), pooled: round(share(scored.reduce((s, x) => s + x.p.localized, 0), scored.reduce((s, x) => s + x.p.touched, 0))) },
        localizing_hunks: hunks.length,
        formatting_only_share: round(share(hunks.filter((h) => h.formattingOnly).length, hunks.length)),
        kept_out_by_the_quoted_region_holdout_share: round(share(hunks.filter((h) => h.holdoutKeptOut).length, hunks.length)),
        kept_out_by_the_line_sequence_share: round(share(hunks.filter((h) => h.lineSequenceKeptOut).length, hunks.length)),
        over_classification_residue_share_upper: round(share(hunks.filter((h) => h.residue).length, hunks.length)),
        error_observation_rate: { green: eor((r) => r.green), not_green: eor((r) => !r.green) },
      };
    }
  }
  return {
    row: 'Localization over-count', line: 845,
    grain: 'per framework and Repair cell (C2), pooled over the framework\'s two points',
    readings: [
      'the scored submission is the run\'s highest-indexed one; a file rewritten past half is one the submission keeps under half of the starting file\'s lines of (the rename threshold\'s measure), and a deleted file counts',
      'the residue is read with the same predicate as the gate evidence row (an interior gap between non-whitespace characters opened or closed outside a quoted region), an upper reading with both ends registered (L845)',
      'the error observation rate is V\'s (inject.localized over inject.seed), split by whether the run ended green',
    ],
    frameworks: out,
  };
}
