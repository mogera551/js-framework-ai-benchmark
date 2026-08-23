#!/usr/bin/env node
// Find asterisk runs that will render as literal asterisks instead of as
// emphasis, and bold spans left open at the end of a line.
//
//   node tools/check-emphasis.mjs <file.md> ...
//
// This is the criterion §5.1-2 of docs/consistency-audit.md registers, and it
// is a tool rather than a throwaway script because the two earlier versions of
// it were both wrong in ways that cost real work:
//
//   * The first counted runs of three or more asterisks and called them
//     defects. A close-only run of four closes TWO nested strong spans and is
//     perfectly correct. Acting on that reading broke five clean lines.
//   * The second classified punctuation with hand-written ranges that missed
//     `・` (U+30FB) and `§` (U+00A7), and reported a document clean while it
//     held two real defects. CommonMark 0.31 counts both \p{P} and \p{S} as
//     punctuation for the flanking rules, and nothing less will do.
//
// So: flanking is computed exactly as CommonMark 0.31 states it, and the
// delimiters are matched with a stack that knows a run carries as many strong
// delimiters as its length allows.
//
// Exit status: 0 when nothing will render literally, 1 when something will,
// 2 on usage error.

import { readFileSync } from 'node:fs';

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('usage: node tools/check-emphasis.mjs <file.md> ...');
  process.exit(2);
}

const PUNCT = /[\p{P}\p{S}]/u;
const SPACE = /\s/u;

/** The asterisk runs of one line, with what sits either side of each. */
function runsOf(line, inCode) {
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
 * Which positions of the line sit inside a code span.
 *
 * Asterisks in there are literal — code spans are parsed before emphasis — so
 * they must not be read as delimiters. What must NOT happen is blanking those
 * positions out: the first version of this function replaced code spans with
 * spaces, which turned every `**` written against a backtick into a run
 * followed by whitespace, so it could no longer open. That reported 400
 * defects in a clean record and 71 in a clean spec, all of them the same
 * mistake, and it slipped through because the canary had a code span in it but
 * no `**` next to one. The characters either side of a run decide everything
 * here, so the line has to be left exactly as it is.
 */
function codeSpanMask(line) {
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

let defects = 0;

for (const file of files) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  let inFence = false;

  lines.forEach((raw, idx) => {
    if (/^\s*(```|~~~)/.test(raw)) { inFence = !inFence; return; }
    if (inFence) return;

    const line = raw;
    if (!line.includes('*')) return;

    const runs = runsOf(line, codeSpanMask(line));
    // The stack holds the openers themselves, not just a count, so that a span
    // left open can be reported at the delimiter that opened it. Saying only
    // that a line has one is not enough to repair it.
    const open = [];
    const stranded = [];

    for (const run of runs) {
      let left = run.length;
      // Close as many as this run can, innermost first: a run of four that can
      // close closes two nested spans, which is correct and not a defect.
      while (left >= 2 && open.length > 0 && run.canClose) { open.pop(); left -= 2; }
      // Then open with whatever is left over.
      while (left >= 2 && run.canOpen) { open.push(run); left -= 2; }
      // A single leftover asterisk is ordinary emphasis or a literal star and
      // is not what this check is about. Two or more that could neither open
      // nor close will show up on the page as asterisks.
      if (left >= 2) stranded.push({ ...run, left });
    }

    for (const s of stranded) {
      defects += 1;
      console.log(
        `${file}:${idx + 1}:${s.at + 1}  a run of ${s.length} asterisks leaves ${s.left} that can neither open nor close` +
        ` (before ${JSON.stringify(s.prev)}, after ${JSON.stringify(s.next)})`,
      );
      console.log(`    ${raw.slice(Math.max(0, s.at - 40), s.at + 40)}`);
    }
    if (open.length > 0) {
      defects += 1;
      const at = open.map((o) => `col ${o.at + 1} (before ${JSON.stringify(o.prev)}, after ${JSON.stringify(o.next)})`);
      console.log(`${file}:${idx + 1}  ${open.length} bold span(s) left open at the end of the line — opened at ${at.join(', ')}`);
      console.log(`    ${raw.slice(0, 120)}`);
    }
  });
}

console.log(defects === 0 ? `\nno asterisk will render literally (${files.length} file(s))` : `\n${defects} defect(s)`);
process.exit(defects === 0 ? 0 : 1);
