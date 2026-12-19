#!/usr/bin/env node
// Move strong delimiters until the lines the checker flags render as emphasis
// again, without changing a word of the text.
//
//   node tools/repair-emphasis.mjs <file.md> ...            # say what it would do
//   node tools/repair-emphasis.mjs --write <file.md> ...    # do it
//
// Why this is not a search-and-replace. An unconditional bulk repair was tried
// on the audit record once and took it from 197 defects to 1,428. So:
//
//   * only lines the checker flags are touched at all;
//   * the line is held as a list of atoms, each atom either one asterisk run or
//     one other character, and the only edit allowed is swapping an asterisk
//     run with an adjacent punctuation atom. Text atoms therefore never change
//     their order relative to each other, which makes "the text with every
//     asterisk removed is unchanged" true by construction rather than by
//     inspection — and it is asserted afterwards anyway;
//   * a candidate is kept only if the SAME analysis the checker uses calls the
//     rewritten line clean. A repair judged by a different rule than the check
//     is how a document gets fixed into a worse state.
//
// What it is mostly fixing: Japanese prose written as `**「…」**に続く`. Under
// CommonMark the closing run sits between a CJK closing bracket and a CJK
// letter, which makes it right-flanking-false — it cannot close, and the
// asterisks show up on the page. Moving both delimiters inside the brackets,
// `「**…**」に続く`, renders as intended and reads the same.
//
// Exit status: 0 when every flagged line was repaired (or there were none),
// 1 when some line could not be, 2 on usage error.

import { readFileSync, writeFileSync } from 'node:fs';
import { analyzeLine, codeSpanMask, isFence } from './lib/emphasis.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { boolean: ['--write'], positionals: [1, Infinity] });

const argv = process.argv.slice(2);
const write = argv.includes('--write');
const files = argv.filter((a) => a !== '--write');
if (files.length === 0) {
  console.error('usage: node tools/repair-emphasis.mjs [--write] <file.md> ...');
  process.exit(2);
}

const PUNCT = /[\p{P}\p{S}]/u;
const MAX_MOVES = 2;      // one delimiter, or a matched pair

/** A line as atoms: each asterisk run is one atom, each other character is one. */
function atomize(line) {
  const inCode = codeSpanMask(line);
  const atoms = [];
  for (let i = 0; i < line.length; i += 1) {
    if (line[i] === '*' && !inCode[i]) {
      let n = 1;
      while (line[i + n] === '*' && !inCode[i + n]) n += 1;
      atoms.push({ stars: true, s: line.slice(i, i + n) });
      i += n - 1;
    } else {
      atoms.push({ stars: false, s: line[i], inCode: inCode[i] });
    }
  }
  return atoms;
}

const render = (atoms) => atoms.map((a) => a.s).join('');

/** Every single swap of an asterisk run with an adjacent punctuation atom. */
function moves(atoms) {
  const out = [];
  for (let i = 0; i < atoms.length; i += 1) {
    if (!atoms[i].stars) continue;
    for (const j of [i - 1, i + 1]) {
      const other = atoms[j];
      if (!other || other.stars || other.inCode) continue;
      if (!PUNCT.test(other.s)) continue;   // never move a delimiter into a word
      out.push([i, j]);
    }
  }
  return out;
}

function applyMove(atoms, [i, j]) {
  const next = atoms.slice();
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

const bare = (s) => s.replace(/\*/g, '');

// The bracket pairs Japanese prose actually uses, plus the ASCII ones.
const PAIRS = new Map(Object.entries({
  '「': '」', '『': '』', '（': '）', '【': '】', '〈': '〉', '《': '》',
  '〔': '〕', '［': '］', '｛': '｝', '(': ')', '[': ']', '{': '}',
  '“': '”', '‘': '’',
}));

/**
 * The repair this document mostly wants: a span written as `**「…」**` becomes
 * `「**…**」`, both delimiters moving inside the brackets together.
 *
 * Fewest-moves search would rather move one delimiter than two, and would
 * settle for `**「…**」`, which renders but leaves the opening bracket bold and
 * the closing one not. Symmetry is worth the extra move, so this is tried
 * first.
 */
function bracketBalanced(atoms) {
  const stars = [];
  atoms.forEach((a, i) => { if (a.stars) stars.push(i); });
  const out = [];
  for (let a = 0; a < stars.length; a += 1) {
    for (let b = a + 1; b < stars.length; b += 1) {
      const i = stars[a];
      const j = stars[b];
      const open = atoms[i + 1];
      const close = atoms[j - 1];
      if (!open || !close || open.stars || close.stars) continue;
      if (open.inCode || close.inCode) continue;
      if (PAIRS.get(open.s) !== close.s) continue;
      const moved = atoms.slice();
      [moved[i], moved[i + 1]] = [moved[i + 1], moved[i]];
      [moved[j], moved[j - 1]] = [moved[j - 1], moved[j]];
      out.push(moved);
    }
  }
  return out;
}

/**
 * Search for the fewest moves that make the line clean, after trying the
 * balanced-bracket rewrite. Breadth-first otherwise, so a one-delimiter fix is
 * preferred to a two-delimiter one.
 */
function repairLine(line) {
  const start = atomize(line);

  for (const moved of bracketBalanced(start)) {
    const text = render(moved);
    if (bare(text) !== bare(line)) continue;
    if (analyzeLine(text).clean) return { text, depth: 2, how: 'both delimiters moved inside the brackets' };
  }

  let frontier = [start];
  const seen = new Set([render(start)]);

  for (let depth = 1; depth <= MAX_MOVES; depth += 1) {
    const next = [];
    for (const atoms of frontier) {
      for (const mv of moves(atoms)) {
        const moved = applyMove(atoms, mv);
        const text = render(moved);
        if (seen.has(text)) continue;
        seen.add(text);
        // The invariant, asserted rather than trusted.
        if (bare(text) !== bare(line)) continue;
        if (analyzeLine(text).clean) return { text, depth, how: 'delimiter moved over punctuation' };
        next.push(moved);
      }
    }
    frontier = next;
  }

  return escapeQuoted(line);
}

/**
 * The second strategy, for lines that quote source text which itself contains
 * `**`.
 *
 * The audit record quotes fragments of the spec, and some of those fragments
 * are cut mid-emphasis — `"…of the first; **the run_limit row named…"`. Moving
 * that delimiter would falsify the quotation, which is why the search above
 * refuses to. But leaving it is not neutral either: an unpaired opener makes
 * everything after it on the line render bold, so the quotation corrupts the
 * text around it.
 *
 * Escaping it as `\*\*` renders the two asterisks exactly as the source had
 * them and takes them out of the delimiter matching entirely. The quotation
 * survives character for character on the page; what changes is only that the
 * renderer stops trying to read it as markup.
 *
 * The invariant becomes "the text with asterisks and their escaping
 * backslashes removed is unchanged", which is still checked, and the two
 * strategies are counted apart so the record can say which did what.
 */
function escapeQuoted(line) {
  const bareEsc = (s) => s.replace(/\\\*/g, '*').replace(/\*/g, '');
  let text = line;

  for (let round = 0; round < 8; round += 1) {
    const { stranded, open } = analyzeLine(text);
    const offenders = [...stranded, ...open].sort((a, b) => b.at - a.at);
    if (offenders.length === 0) break;
    // Escape the rightmost first so earlier offsets stay valid.
    for (const o of offenders) {
      text = text.slice(0, o.at) + '\\*'.repeat(o.length) + text.slice(o.at + o.length);
    }
    if (bareEsc(text) !== bareEsc(line)) return null;
    if (analyzeLine(text).clean) return { text, depth: 0, how: 'quoted delimiters escaped' };
  }
  return null;
}

let repaired = 0;
let stuck = 0;
const byStrategy = new Map();

for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const eol = src.includes('\r\n') ? '\r\n' : '\n';
  const lines = src.split(/\r?\n/);
  let inFence = false;
  let touched = 0;

  for (let idx = 0; idx < lines.length; idx += 1) {
    const raw = lines[idx];
    if (isFence(raw)) { inFence = !inFence; continue; }
    if (inFence || !raw.includes('*')) continue;
    if (analyzeLine(raw).clean) continue;

    const fix = repairLine(raw);
    if (!fix) {
      stuck += 1;
      console.log(`${file}:${idx + 1}  could not be repaired by moving delimiters over punctuation`);
      console.log(`    ${raw.slice(0, 140)}`);
      continue;
    }
    lines[idx] = fix.text;
    repaired += 1;
    touched += 1;
    byStrategy.set(fix.how, (byStrategy.get(fix.how) || 0) + 1);
  }

  if (write && touched > 0) writeFileSync(file, lines.join(eol));
  console.log(`${file}: ${touched} line(s) ${write ? 'repaired' : 'repairable'}`);
}

console.log(`\n${repaired} line(s) ${write ? 'repaired' : 'repairable'}, ${stuck} left for a human`);
process.exit(stuck === 0 ? 0 : 1);
