// §4.4's localization predicate, over §6.4's registered differ (audit §255).
//
// WHAT IT DECIDES. Whether an injected error is LOCALIZED: "the diff between
// the task's published starting repository and the run's highest-indexed
// artifact.snapshot, computed with the registered differ (diff_id, §6.4),
// contains a change hunk whose starting-repository side intersects that span".
// tools/harness.mjs emits one inject.localized per injection record from it,
// which is what V's error observation rate reads (§5.2-V). Until §255 nothing
// emitted those events, and the view — a quarter of V at the registered view
// weights — had no input in any trace.
//
// THE DIFFER (§6.4's diff_id row: "a fixed line differ with rename and move
// detection, whitespace-sensitive, at a rename-detection similarity threshold
// of 50% of the file's lines").
//   - Lines are compared character for character, whitespace included. A line
//     terminator is not part of a line: CRLF and LF split alike, because git
//     converts them on checkout in this repository, and a starting file checked
//     out with CRLF would otherwise differ from its unchanged copy on every line.
//   - The alignment is a longest common subsequence of the lines left once the
//     common prefix and suffix are taken off, backtracked from the end and
//     preferring the deletion where both moves keep the length: one fixed
//     choice, which is what "fixed" asks of a differ whose alignments can tie.
//     A middle of more than MAX_CELLS line pairs is read as one hunk — a rewrite
//     that size changes every line it could have aligned anyway.
//   - A hunk is a maximal run of unmatched lines between two matched ones. Its
//     starting-repository side is the run of starting lines it removes or, when
//     it removes none, the point between two starting lines where it inserts.
//   - A starting file the submitted tree no longer holds at its path was RENAMED
//     or MOVED to the new path — one the starting repository does not hold —
//     that keeps the most of its lines, at least half of them, counted as the
//     common subsequence over the starting file's own line count; it was DELETED
//     where no new path keeps half. A tie goes to the path that sorts first.
//
// THE PREDICATE (§4.4).
//   - A hunk that removes starting lines localizes an injection whose span
//     [line_start, line_end] those lines intersect.
//   - A hunk that only inserts localizes an injection when its insertion point
//     lies strictly inside the span, between two of the span's lines. An
//     insertion upstream or downstream of the span is its own hunk and touches
//     no span ("an insertion upstream of the span is its own hunk whose
//     starting-repository side is the insertion point, and it intersects no
//     span below it"). A removal planted inside a file is registered as the pair
//     of surviving lines it was removed from between, so an insertion between
//     them falls inside that two-line span: §4.4's removal clause is this rule
//     applied to such a span.
//   - A renamed or moved file is diffed at its new path, and the span travels
//     with it. A deleted file localizes every injection in it.
//   - A run that never submitted localizes nothing: the denominator is fixed
//     before the run and every injection reads false (§2.2, §5.2-V).
//
// ONE CLAUSE HAS NO ENCODING, AND IS NOT APPLIED. §4.4 registers a removal at a
// file boundary as the surviving line beside it "together with the file
// boundary itself", localized by an insertion at the head or the foot.
// aoi-injections/0.6 records a span as two line numbers and nothing else, so a
// span starting at line 1 cannot say whether it is a removal from the head
// (which an insertion at the head localizes) or a line planted at line 1 (which
// an insertion at the head is upstream of, and does not). Either reading
// applied to every record is wrong for the other kind, and the second kind is
// real: t-repair-todo's i-02 is an import planted at line 1, and an agent that
// adds an import at the top of that file would localize it under the first. No
// 0.9 record is a removal — all eight are single-line edits — and the missing
// marker is carried forward with the record format.

export const RENAME_THRESHOLD = 0.5;
export const MAX_CELLS = 16_000_000;

/** A file's lines: terminators (CRLF or LF) are not content; a final terminator closes the last line. */
export function splitLines(text) {
  const a = String(text ?? '').split(/\r?\n/);
  if (a.length && a[a.length - 1] === '') a.pop();
  return a;
}

/**
 * The alignment of two line arrays: the hunks, each { from, to } on the
 * starting side (1-based; to >= from when the hunk removes lines from..to, and
 * to === from - 1 when it only inserts, before starting line `from`), and the
 * number of starting lines matched.
 */
export function align(a, b) {
  let pre = 0;
  while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre += 1;
  let suf = 0;
  while (suf < a.length - pre && suf < b.length - pre && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf += 1;
  const A = a.slice(pre, a.length - suf);
  const B = b.slice(pre, b.length - suf);
  const n = A.length;
  const m = B.length;
  if (n === 0 && m === 0) return { hunks: [], matched: pre + suf };
  if (n * m > MAX_CELLS || n === 0 || m === 0) {
    // One hunk: every middle starting line removed (or, with none, an insertion).
    return { hunks: [{ from: pre + 1, to: pre + n }], matched: pre + suf };
  }
  const w = m + 1;
  const L = new Int32Array((n + 1) * w);
  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      L[i * w + j] = A[i - 1] === B[j - 1] ? L[(i - 1) * w + j - 1] + 1 : Math.max(L[(i - 1) * w + j], L[i * w + j - 1]);
    }
  }
  // Backtrack from the end; the script is built in reverse.
  const ops = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && A[i - 1] === B[j - 1]) { ops.push('m'); i -= 1; j -= 1; }
    else if (i > 0 && (j === 0 || L[(i - 1) * w + j] >= L[i * w + j - 1])) { ops.push('d'); i -= 1; }
    else { ops.push('i'); j -= 1; }
  }
  ops.reverse();
  const hunks = [];
  let line = pre + 1; // the next starting line, 1-based
  let open = null;
  let matched = pre + suf;
  for (const op of ops) {
    if (op === 'm') {
      if (open) { hunks.push(open); open = null; }
      matched += 1;
      line += 1;
    } else {
      if (!open) open = { from: line, to: line - 1 };
      if (op === 'd') { open.to = line; line += 1; }
    }
  }
  if (open) hunks.push(open);
  return { hunks, matched };
}

/** Whether a hunk's starting-repository side intersects a span [s, e]. */
export function intersects(h, s, e) {
  if (h.to >= h.from) return h.from <= e && h.to >= s;
  return s < h.from && h.from <= e; // an insertion before line h.from, strictly inside the span
}

/** The share of a starting file's lines another file keeps. */
export function keptShare(aLines, bLines) {
  return aLines.length ? align(aLines, bLines).matched / aLines.length : 0;
}

/**
 * The predicate over one run's highest-indexed submission.
 *
 *   injections      the task's records, each { inject_id, file, line_start, line_end }
 *   startText(p)    a starting file's text, as the run was handed it
 *   startPaths      every path in the starting repository (a Set)
 *   submittedPaths  every path in the submitted tree, or null when the run never submitted
 *   readSubmitted(p) a submitted file's text
 *
 * Returns, in record order, { inject_id, localized, how } — `how` says which
 * case decided it and is a diagnostic: inject.localized carries `correct` alone.
 */
export function localize({ injections, startText, startPaths, submittedPaths, readSubmitted }) {
  if (submittedPaths === null) return injections.map((x) => ({ inject_id: x.inject_id, localized: false, how: 'the run never submitted' }));
  const submitted = new Set(submittedPaths);
  const fresh = [...submitted].filter((p) => !startPaths.has(p)).sort();
  const where = new Map();
  const targetOf = (file) => {
    if (where.has(file)) return where.get(file);
    let t;
    if (submitted.has(file)) t = { path: file, how: 'diffed at its own path' };
    else {
      const a = splitLines(startText(file));
      let best = null;
      for (const p of fresh) {
        const share = keptShare(a, splitLines(readSubmitted(p)));
        if (share >= RENAME_THRESHOLD && (!best || share > best.share)) best = { path: p, share };
      }
      t = best
        ? { path: best.path, how: `renamed or moved to ${best.path}, keeping ${Math.round(best.share * 100)}% of its lines` }
        : { path: null, how: 'its file was deleted' };
    }
    where.set(file, t);
    return t;
  };
  const hunksOf = new Map();
  return injections.map((x) => {
    const start = startText(x.file);
    if (start === null || start === undefined) throw new Error(`${x.inject_id}: ${x.file} is not in the starting repository`);
    const t = targetOf(x.file);
    if (t.path === null) return { inject_id: x.inject_id, localized: true, how: t.how };
    if (!hunksOf.has(x.file)) hunksOf.set(x.file, align(splitLines(start), splitLines(readSubmitted(t.path))).hunks);
    const hit = hunksOf.get(x.file).find((h) => intersects(h, x.line_start, x.line_end));
    return {
      inject_id: x.inject_id,
      localized: Boolean(hit),
      how: hit
        ? `a hunk at starting line${hit.to >= hit.from ? `s ${hit.from}-${hit.to}` : ` ${hit.from} (an insertion)`} meets ${x.line_start}-${x.line_end}; ${t.how}`
        : `no hunk meets ${x.line_start}-${x.line_end}; ${t.how}`,
    };
  });
}
