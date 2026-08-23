#!/usr/bin/env node
// Tests for the strong-emphasis analysis and repair.
//
//   node tools/test-emphasis.mjs
//
// This suite exists because the check has been wrong three times, and each
// time it was wrong it returned a clean result:
//
//   * counting runs of three or more as defects, which broke five clean lines;
//   * classifying punctuation by hand-written ranges, missing `・` and `§`;
//   * blanking code spans to spaces, which turned every `**` written against a
//     backtick into a false positive — 400 in one document.
//
// So the cases below are half defects and half correct lines. A check that only
// ever sees the defects it was written for cannot tell you that a document is
// clean, and every one of those three mistakes would have been caught here.

import { analyzeLine } from './lib/emphasis.mjs';

let checks = 0;
let failing = 0;

function ok(what, cond) {
  checks += 1;
  if (!cond) { failing += 1; console.log(`  FAIL  ${what}`); }
}

const dirty = (line, why) => ok(`flags: ${why}`, !analyzeLine(line).clean);
const clean = (line, why) => ok(`leaves alone: ${why}`, analyzeLine(line).clean);

// --- what must be flagged -------------------------------------------------
dirty('**「これは」**駄目', 'a closer between a CJK bracket and a CJK letter');
dirty('**（かっこ）**を', 'the same with full-width parentheses');
dirty('**約2.4%**であり', 'a closer between a percent sign and a CJK letter');
dirty('**unclosed bold', 'a span never closed');
dirty('**外**と**内****', 'a trailing run with nothing left to close');
dirty('見出しの**`途中`**にも出る', 'an opener between a CJK letter and a backtick');
dirty('本文が**§3.5 という節**を挙げる', 'an opener between a CJK letter and a section sign');

// --- what must NOT be flagged ---------------------------------------------
clean('**ふつうの太字**（括弧が続くのは可）', 'a closer before a full-width bracket');
clean('「**内側に入れた**」駄目ではない', 'delimiters inside the brackets — the repaired form');
clean('A **bold** and *italic* line.', 'ordinary Latin emphasis');
clean('`**inside code**` is not a delimiter', 'asterisks inside a code span');
clean("3. **`a-code-span` に続く太字** —— 正常", 'an opener before a backtick, after a space');
clean('**`leading code span`** も正常', 'an opener at the start of the line before a backtick');
clean('**外**と**内**', 'two spans on one line');
clean('a **b **c** d** e', 'nested strong spans closed by separate runs');
clean('引用の \\*\\*escaped\\*\\* は対にならない', 'escaped asterisks are not delimiters');
clean('no asterisks here at all', 'a line with nothing to analyse');

// --- the stack has to be length-aware -------------------------------------
{
  const a = analyzeLine('**外**と**内****');
  ok('a run of four is read as two delimiters, not as one defect per asterisk',
    a.stranded.length === 1 && a.stranded[0].left === 2);
}
{
  const a = analyzeLine('**unclosed bold');
  ok('an unclosed span is reported at the delimiter that opened it',
    a.open.length === 1 && a.open[0].at === 0);
}

// --- punctuation must be the full CommonMark class ------------------------
for (const [ch, name] of [['・', 'U+30FB katakana middle dot'], ['§', 'U+00A7 section sign'], ['~', 'U+007E tilde, which is \\p{S} and not \\p{P}']]) {
  ok(`${name} counts as punctuation for flanking`, !analyzeLine(`本文が**${ch}という語**を挙げる`).clean);
}

console.log(`${checks} checks, ${failing} failing`);
process.exit(failing === 0 ? 0 : 1);
