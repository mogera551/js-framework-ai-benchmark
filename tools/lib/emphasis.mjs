// CommonMark 0.31 strong-emphasis analysis for one line of Markdown.
//
// Shared by tools/check-emphasis.mjs, which reports what will render as literal
// asterisks, and tools/repair-emphasis.mjs, which moves delimiters until it
// does not. They must agree exactly — a repair judged by a different rule than
// the check is how a document gets "fixed" into a worse state — so the rule
// lives here once and neither owns a copy.
//
// Two earlier versions of this logic were wrong in ways that cost real work:
//
//   * One counted runs of three or more asterisks as defects. A close-only run
//     of four closes TWO nested strong spans and is perfectly correct. Acting
//     on that reading broke five clean lines.
//   * One classified punctuation with hand-written ranges that missed `・`
//     (U+30FB) and `§` (U+00A7), and called a document clean while it held two
//     real defects. CommonMark 0.31 counts both \p{P} and \p{S} as punctuation
//     for the flanking rules, and nothing less will do.

const PUNCT = /[\p{P}\p{S}]/u;
const SPACE = /\s/u;

/**
 * Which positions of the line sit inside a code span.
 *
 * Asterisks in there are literal — code spans are parsed before emphasis — so
 * they must not be read as delimiters. What must NOT happen is blanking those
 * positions out: an earlier version replaced code spans with spaces, which
 * turned every `**` written against a backtick into a run followed by
 * whitespace, so it could no longer open. That reported 400 defects in a clean
 * record and 71 in a clean spec, all of them the same mistake. The characters
 * either side of a run decide everything here, so the line has to be left
 * exactly as it is.
 */
export function codeSpanMask(line) {
  const inCode = new Array(line.length).fill(false);
  let i = 0;
  while (i < line.length) {
    if (line[i] !== '`') { i += 1; continue; }
    let ticks = 0;
    while (line[i + ticks] === '`') ticks += 1;
    const close = line.indexOf('`'.repeat(ticks), i + ticks);
    if (close === -1) break;
    for (let j = i; j < close + ticks; j += 1) inCode[j] = true;
    i = close + ticks;
  }
  return inCode;
}

/** The asterisk runs of one line, with what sits either side of each. */
export function runsOf(line, inCode = codeSpanMask(line)) {
  const runs = [];
  for (let i = 0; i < line.length; i += 1) {
    if (line[i] !== '*') continue;
    if (inCode[i]) continue;
    let n = 1;
    while (line[i + n] === '*') n += 1;
    const prev = i === 0 ? '' : line[i - 1];
    const next = i + n >= line.length ? '' : line[i + n];
    const beforeSpace = prev === '' || SPACE.test(prev);
    const afterSpace = next === '' || SPACE.test(next);
    const beforePunct = prev !== '' && PUNCT.test(prev);
    const afterPunct = next !== '' && PUNCT.test(next);
    const left = !afterSpace && (!afterPunct || beforeSpace || beforePunct);
    const right = !beforeSpace && (!beforePunct || afterSpace || afterPunct);
    runs.push({ at: i, length: n, canOpen: left, canClose: right, prev, next });
    i += n - 1;
  }
  return runs;
}

/**
 * What one line does with its strong delimiters.
 *
 * Returns the runs left stranded — two or more asterisks that can neither open
 * nor close, which show up on the page as asterisks — and the openers still
 * waiting at the end of the line. The stack holds the openers themselves rather
 * than a count, because saying only that a line has one open span is not enough
 * to repair it.
 */
export function analyzeLine(line) {
  const runs = runsOf(line);
  const open = [];
  const stranded = [];

  for (const run of runs) {
    let left = run.length;
    // Close as many as this run can, innermost first: a run of four that can
    // close closes two nested spans, which is correct and not a defect.
    while (left >= 2 && open.length > 0 && run.canClose) { open.pop(); left -= 2; }
    // Then open with whatever is left over.
    while (left >= 2 && run.canOpen) { open.push(run); left -= 2; }
    // A single leftover asterisk is ordinary emphasis or a literal star and is
    // not what this is about. Two or more that could neither open nor close
    // will show up on the page as asterisks.
    if (left >= 2) stranded.push({ ...run, left });
  }

  return { runs, stranded, open, clean: stranded.length === 0 && open.length === 0 };
}

/** Whether a line is inside a fenced code block, tracked across a file. */
export function isFence(line) {
  return /^\s*(```|~~~)/.test(line);
}

/**
 * Walk a file's lines, skipping fenced code, and hand each live line to fn.
 * Both tools have to skip the same things, so they skip them the same way.
 */
export function forEachLiveLine(text, fn) {
  const lines = text.split(/\r?\n/);
  let inFence = false;
  lines.forEach((raw, idx) => {
    if (isFence(raw)) { inFence = !inFence; return; }
    if (inFence) return;
    if (!raw.includes('*')) return;
    fn(raw, idx);
  });
  return lines;
}
