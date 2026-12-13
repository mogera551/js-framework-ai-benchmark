// §2.2's evidential test, computed from the checkpoint trees a run keeps beside
// its trace (tools/harness.mjs, audit §255; the trees are not published as part of
// the trace, so this reads them once and the gates take the result).
//
//   A checkpoint is evidential exactly where the object the gate reads is one the
//   run produced: for every task type but Comprehension, where the working tree
//   differs from the tree the run started from by at least one hunk the registered
//   differ reports and its formatting-only property classifies as not
//   formatting-only — the comparison being taken over the tree less the shipped
//   test files (§2.2's E \ R) and less the build outputs and dependency lock
//   artifacts the task's frozen declaration names, on the tree as it stood at the
//   checkpoint before the harness's own build. For Comprehension only the submission
//   is evidential: the core set grades the answer.
//
// A hunk on a file whose type the scanner does not read has no verdict and
// witnesses nothing; a binary difference is never formatting-only.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { alignBoth, splitLines, keptShare } from './differ.mjs';
import { isBinary, isFormattingOnly, linesWithOffsets, quotedExtents, scannerFor } from './formatting.mjs';

export const RENAME_THRESHOLD = 0.5;

/** The path's tooling writes: a declaration entry ending in '/' names a directory. */
export function isToolingWrite(path, writes) {
  return writes.some((w) => (w.endsWith('/') ? path === w.slice(0, -1) || path.startsWith(w) : path === w));
}

/**
 * The verdict at one checkpoint. `start(path)` and `now(path)` return a Buffer or
 * null (absent). `paths` are the paths that differ (changed, created, deleted).
 * `excluded` is a Set of excluded paths (E \ R); `writes` the task's tooling
 * declaration for the framework.
 * Returns { evidential, unclassified, hunks } — `unclassified` the count of hunks
 * on files the scanner does not read, `hunks` a short record for a report.
 */
export function evidentialAt({ paths, start, now, excluded, writes, formattingOnly = isFormattingOnly }) {
  const inScope = paths.filter((p) => !excluded.has(p) && !isToolingWrite(p, writes));
  const gone = inScope.filter((p) => start(p) !== null && now(p) === null);
  const fresh = inScope.filter((p) => start(p) === null && now(p) !== null);
  const edited = inScope.filter((p) => start(p) !== null && now(p) !== null);
  // Renames: a starting path gone, its lines kept by a fresh one (§6.4: at 50%
  // of the starting file's lines). A renamed file is diffed at its new path.
  const pairs = [];
  const used = new Set();
  const lines = (b) => splitLines(b.toString('utf8'));
  for (const p of gone) {
    const a = lines(start(p));
    let best = null;
    for (const q of fresh) {
      if (used.has(q)) continue;
      const share = keptShare(a, lines(now(q)));
      if (share >= RENAME_THRESHOLD && (!best || share > best.share)) best = { to: q, share };
    }
    if (best) { pairs.push([p, best.to]); used.add(best.to); }
  }
  const renamedFrom = new Map(pairs.map(([a, b]) => [b, a]));
  const renamedOld = new Set(pairs.map(([a]) => a));
  const jobs = [];
  for (const p of edited) jobs.push({ path: p, before: start(p), after: now(p), kind: 'edit' });
  for (const [a, b] of pairs) jobs.push({ path: b, before: start(a), after: now(b), kind: 'rename' });
  for (const p of fresh) if (!renamedFrom.has(p)) jobs.push({ path: p, before: null, after: now(p), kind: 'add' });
  for (const p of gone) if (!renamedOld.has(p)) jobs.push({ path: p, before: start(p), after: null, kind: 'delete' });
  const found = { evidential: false, unclassified: 0, hunks: 0, witness: null };
  for (const j of jobs) {
    // A binary difference is a difference by registration and never formatting-only.
    const bin = (b) => b !== null && isBinary(b);
    if (bin(j.before) || bin(j.after)) {
      if (j.kind === 'rename' && j.before && j.after && Buffer.compare(j.before, j.after) === 0) continue;
      found.evidential = true;
      found.witness = found.witness ?? `${j.path} (${j.kind}, binary)`;
      continue;
    }
    const aText = j.before ? j.before.toString('utf8') : '';
    const bText = j.after ? j.after.toString('utf8') : '';
    const aLines = splitLines(aText);
    const bLines = splitLines(bText);
    const { hunks } = alignBoth(aLines, bLines);
    if (!hunks.length) continue;
    const aExt = quotedExtents(j.path, aText);
    const bExt = quotedExtents(j.path, bText);
    const aOff = linesWithOffsets(aText);
    const bOff = linesWithOffsets(bText);
    for (const h of hunks) {
      found.hunks += 1;
      // `formattingOnly` is the registered predicate unless a diagnostic asks how the
      // verdict would have fallen under a counterfactual one (§7.5's gate evidence row).
      const verdict = formattingOnly(aOff.slice(h.aFrom - 1, h.aTo), aExt, bOff.slice(h.bFrom - 1, h.bTo), bExt);
      if (verdict === null) { found.unclassified += 1; continue; }
      if (!verdict) {
        found.evidential = true;
        found.witness = found.witness ?? `${j.path} ${j.kind === 'add' ? 'added' : j.kind === 'delete' ? 'deleted' : 'line ' + h.aFrom} (${j.kind})`;
        break;
      }
    }
    if (found.evidential) break;
  }
  return found;
}

/** The type of file the property has a scanner for, so a caller can report which
 *  files would have been unclassified. */
export { scannerFor };
