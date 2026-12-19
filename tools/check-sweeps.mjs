#!/usr/bin/env node
// Run §0.4's registered sweep expressions over the specification and compare
// what they return against what the specification declares they return.
//
//   node tools/check-sweeps.mjs [docs/AOI-spec-0.7.md]
//   node tools/check-sweeps.mjs docs/AOI-spec-0.9-consolidated.md \
//        --register docs/AOI-spec-0.9-editing.md
//
// --register reads the expressions from another file and runs them over the
// first. 0.9's register moved to the editing rules with the rest of §0.4's
// discipline (audit §278), so the consolidated text no longer carries the
// expressions it is swept with. The figures the register declares were counted
// on the register's own text and not on the one swept, so each is printed beside
// what was returned and none fails; an expression that does not parse still does.
//
// Exit status: 0 when every expression returns its declared figure, 1 when any
// does not, 2 on usage error.
//
// Why this exists. §0.4 registers the expressions as regular expressions rather
// than as lists of literals, and requires a revision claiming a sweep to say
// which alternatives it ran and what each returned rather than a single total.
// Until now that sweep was run by hand and its output copied into the audit
// record, once per working section — which is a verification with no instrument
// behind it, and the one place in this project where a figure was asserted
// rather than measured. A hand-run sweep also cannot be re-run by a reader.
//
// The expressions are NOT copied into this file. They are read out of the
// specification, from the block §0.4 registers them in, so the thing checked and
// the thing declared are one text. A tool carrying its own copy of a regular
// expression is a second register that drifts from the first, which is the
// defect §0.4 registers expressions against in the first place.
//
// The declared figures are read out of the specification too, from the sentence
// that states them. Two of the expressions are declared differently on purpose
// and this tool follows the declaration rather than overriding it: (P8) and (N2)
// are reported as their non-resolving sets and not as totals, because most of
// their returns are legitimate — a comparative that relates two quantities, a
// reference that resolves — so a total rises with every bound a cell states and
// falls with none of the violations. For those two the tool reports the total it
// measured and checks nothing, because there is no declared total to check it
// against; what it does check is that the expression still parses and still
// runs, which is what a register of an expression can be held to.

import { readFileSync } from 'node:fs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--register'], positionals: [0, 1] });

const argv = process.argv.slice(2);
const at = argv.indexOf('--register');
const registerFile = at >= 0 ? argv[at + 1] : null;
if (at >= 0) argv.splice(at, 2);
if (at >= 0 && !registerFile) {
  console.error('--register needs a file');
  process.exit(2);
}
const file = argv[0] || 'docs/AOI-spec-0.7.md';
const CR = String.fromCharCode(13), LF = String.fromCharCode(10);

const load = (p) => {
  try {
    return readFileSync(p, 'utf8').split(CR + LF).join(LF);
  } catch (e) {
    console.error(`cannot read ${p}: ${e.message}`);
    process.exit(2);
  }
};
// `text` is where the register is read; `swept` is what the expressions run over.
const swept = load(file);
const text = registerFile ? load(registerFile) : swept;

// ---- the register, read out of the document ---------------------------------
// Some registrations put a dash between the label and the expression and some
// do not; (P6) is the one that does, and an extraction requiring the tighter
// form dropped it without a word. An expression missing from a register is
// worse than one that disagrees with its declaration, because nothing reports
// it — so the count of expressions found is checked below against the count of
// figures declared.
const REGISTRATION = /\*\*\((P[1-8]|C[12]|N[1-5]|R[1-4])\)\*\*\s*(?:[—–-]\s*)?`([^`]+)`/g;
const expressions = new Map();
for (const m of text.matchAll(REGISTRATION)) {
  if (!expressions.has(m[1])) expressions.set(m[1], m[2]);
}
if (expressions.size === 0) {
  console.error(`no registered expressions found in ${registerFile ?? file} — the register is read from the document, and this one has none`);
  process.exit(1);
}

// ---- the declared figures, read out of the same document --------------------
// The declaring sentence states them as "P1 returns 69, P2 1, P3 297, …" and
// "(N1) returns 11", and says of the two set-reported ones that they hold a
// count rather than return a total.
const declared = new Map();
for (const m of text.matchAll(/\(?\b(P[1-8]|C[12]|N[1-5]|R[1-4])\)?\s+returns\s+(\d+)/g)) {
  if (!declared.has(m[1])) declared.set(m[1], Number(m[2]));
}
// The run-on form: "P1 returns 69, P2 1, P3 297, P4 7, …" — the later members
// carry no verb, so they are picked up from the same sentence by position.
// The tail of that sentence joins its last two with "and" rather than a comma —
// "C1 32 and C2 519" — so a separator pattern that only knew commas read every
// figure but the last one.
for (const run of text.matchAll(/\b(P[1-8]|C[12]|N[1-5]|R[1-4])\s+returns\s+\d+((?:(?:,|\s+and)\s*(?:and\s+)?(?:P[1-8]|C[12]|N[1-5]|R[1-4])\s+\d+)+)/g)) {
  for (const one of run[2].matchAll(/\b(P[1-8]|C[12]|N[1-5]|R[1-4])\s+(\d+)/g)) {
    if (!declared.has(one[1])) declared.set(one[1], Number(one[2]));
  }
}
// "(N3) returns 70, sixty-nine of them …, (N4) returns 51 and (N5) 48"
for (const m of text.matchAll(/\((N[1-5]|R[1-4]|P[1-8]|C[12])\)\s+(\d+)\b/g)) {
  if (!declared.has(m[1])) declared.set(m[1], Number(m[2]));
}

// Reported as a set rather than as a total, on the discipline registered with
// each. The names are read from the document rather than listed here.
const SET_REPORTED = new Set(
  [...text.matchAll(/\((P[1-8]|C[12]|N[1-5]|R[1-4])\)(?:'s non-resolving set|\s+is reported as its non-resolving set)/g)]
    .map((m) => m[1]),
);

// ---- run them ---------------------------------------------------------------
const rows = [];
let wrong = 0, unchecked = 0;

for (const [label, source] of [...expressions].sort()) {
  let count = null, error = null;
  try {
    // Case-insensitive. Three alternatives settle it between them: (C1) and
    // (P7) return their declared figures only under it, and (P3) returns three
    // sentence-initial forms that a case-sensitive run misses and that are
    // references like any other.
    const re = new RegExp(source, 'gmi');
    count = [...swept.matchAll(re)].length;
  } catch (e) {
    error = e.message;
  }

  const want = declared.get(label);
  const isSet = SET_REPORTED.has(label);
  let verdict;
  if (error) { verdict = 'DOES NOT PARSE'; wrong++; }
  else if (isSet) { verdict = 'reported as a set — no declared total to check'; unchecked++; }
  else if (registerFile) { verdict = want === undefined ? 'no declared figure found' : `the register declares ${want} of its own text`; unchecked++; }
  else if (want === undefined) { verdict = 'no declared figure found'; unchecked++; }
  else if (count === want) verdict = 'as declared';
  else { verdict = `DECLARED ${want}`; wrong++; }

  rows.push({ label, count, want: want ?? null, set: isSet, verdict, error });
}

// An expression that is declared and not registered, or registered and neither
// declared nor set-reported, is a hole in the register — and a hole reports
// nothing at all, which is worse than a figure that disagrees.
for (const label of declared.keys()) {
  if (!expressions.has(label)) {
    rows.push({ label, count: null, want: declared.get(label), set: false, verdict: 'DECLARED BUT NOT REGISTERED', error: null });
    wrong++;
  }
}

const w = Math.max(...rows.map((r) => r.label.length), 5);
for (const r of rows) {
  const got = r.error ? '—' : String(r.count);
  console.log(`  ${r.label.padEnd(w)}  returns ${got.padStart(4)}   ${r.verdict}${r.error ? ' — ' + r.error : ''}`);
}

console.log(
  `\n${rows.length} registered expression(s): ` +
  `${rows.length - wrong - unchecked} as declared, ${wrong} not, ${unchecked} reported as a set or undeclared`,
);

if (wrong) {
  console.log(
    '\nA figure that does not match is not by itself a fault in the document: it is either a ' +
    'declaration gone stale against an edit, or an expression this tool reconstructed wrongly. ' +
    'Which of the two it is has to be read before anything is changed.',
  );
}

process.exit(wrong ? 1 : 0);
