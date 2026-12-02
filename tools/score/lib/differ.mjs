// The registered line differ's both-sided hunks (§6.4's diff_id), for the
// formatting-only property. tools/lib/localize.mjs returns the starting side of
// each hunk, which is all its predicate reads; the property reads both sides. The
// algorithm here is that file's, line for line, and a test holds the two to the
// same starting-side hunks (tools/test-score.mjs).

export const MAX_CELLS = 16_000_000;

export const splitLines = (text) => {
  const a = String(text ?? '').split(/\r?\n/);
  if (a.length && a[a.length - 1] === '') a.pop();
  return a;
};

/**
 * The hunks between two line arrays. A hunk is { aFrom, aTo, bFrom, bTo }, 1-based
 * inclusive; an empty side has To === From − 1 and From is the line it sits before.
 */
export function alignBoth(a, b) {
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
    return { hunks: [{ aFrom: pre + 1, aTo: pre + n, bFrom: pre + 1, bTo: pre + m }], matched: pre + suf };
  }
  const w = m + 1;
  const L = new Int32Array((n + 1) * w);
  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      L[i * w + j] = A[i - 1] === B[j - 1] ? L[(i - 1) * w + j - 1] + 1 : Math.max(L[(i - 1) * w + j], L[i * w + j - 1]);
    }
  }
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
  let la = pre + 1; // the next starting-side line
  let lb = pre + 1; // the next new-side line
  let open = null;
  let matched = pre + suf;
  const start = () => { if (!open) open = { aFrom: la, aTo: la - 1, bFrom: lb, bTo: lb - 1 }; };
  for (const op of ops) {
    if (op === 'm') {
      if (open) { hunks.push(open); open = null; }
      matched += 1;
      la += 1;
      lb += 1;
    } else if (op === 'd') { start(); open.aTo = la; la += 1; }
    else { start(); open.bTo = lb; lb += 1; }
  }
  if (open) hunks.push(open);
  return { hunks, matched };
}

/** The share of a starting file's lines another file keeps (rename detection). */
export const keptShare = (aLines, bLines) => (aLines.length ? alignBoth(aLines, bLines).matched / aLines.length : 0);
