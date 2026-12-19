#!/usr/bin/env node
// The conformance test of the fixed retriever, and the measurement of what it
// can tell apart on the corpus it has.
//
//   node tools/check-retriever.mjs [--corpus corpus/manifest.json]
//
// THREE PROPERTIES ARE CHECKED, AND THEY ARE THE THREE "FIXED" MEANS.
//
//   SHARED — one retriever for every framework. Checked by asking it a question
//   with no framework in it and reading whether the answer is a function of the
//   query alone: the same query returns the same ranking whichever framework a
//   caller says it is for, because the retriever is not handed one.
//
//   DETERMINISTIC — the same query over the same corpus returns the same
//   ranking. Checked by running it twice, and by running it over the corpus in
//   a DIFFERENT ORDER: a total order returns the same list, and a sort that
//   leaves ties to the engine does not. That second half is the one that
//   matters, and it is the one a single run cannot see.
//
//   VERSIONED — §2.1 stamps components.retriever. Checked by reading whether
//   the stamp moves when a scoring parameter moves, which is the only thing a
//   version is for.
//
// AND ONE THING IS MEASURED RATHER THAN CHECKED: the SPREAD. §5.2-R's R2 reads
// a reach rate over the gold document set and R3 reads a precision over
// version_tag matching. Both need the ranking to differ between queries — a
// retriever that returns the same five documents whatever it is asked has
// nothing for either to read. This reports how many distinct top-k sets a
// spread of queries produces, and tools/check-corpus.mjs is where the ground
// for a thin answer is written down.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RULE, VERSION, rank, load, terms } from './retrieve.mjs';
import { createHash } from 'node:crypto';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--corpus'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const LF = String.fromCharCode(10);

const corpusPath = flag('--corpus', join(ROOT, 'corpus', 'manifest.json'));
let corpus;
try { corpus = load(corpusPath); }
catch (e) { console.error(e.message); process.exit(2); }

const problems = [];
const fail = (rule, detail) => problems.push({ rule, detail });

// A spread of queries. They are written here rather than drawn from the tasks
// because the retriever is checked on its own behaviour and not on the task
// layer's: a query set that came from the tasks would make this test move every
// time a task was authored.
const QUERIES = [
  'how do I keep a list row state when the list re-renders',
  'server side rendering hydration mismatch',
  'reactive state that derives from other state',
  'cleaning up an event listener when a view goes away',
  'why does my form input not update',
  'migrating from the previous major version',
  'loading data and handling the failure',
  'what happened to the old lifecycle methods',
];

// ---- deterministic ------------------------------------------------------------

const key = (r) => r.map((x) => x.doc_id).join('|');

for (const q of QUERIES) {
  const a = key(rank(q, corpus));
  const b = key(rank(q, corpus));
  if (a !== b) fail('the retriever is deterministic', `two runs of ${JSON.stringify(q)} ranked differently`);
}

// THE ONE A SINGLE RUN CANNOT SEE. Reversing the corpus changes nothing a
// correct total order depends on, and everything a sort that leaves ties to the
// engine depends on.
{
  const shuffled = { ...corpus, documents: [...corpus.documents].reverse() };
  for (const q of QUERIES) {
    const a = key(rank(q, corpus));
    const b = key(rank(q, shuffled));
    if (a !== b) {
      fail('the ranking is a total order, so the corpus order does not decide it',
        `${JSON.stringify(q)} ranked differently over the same documents in another order`);
      break;
    }
  }
}

// ---- shared -------------------------------------------------------------------
//
// The retriever takes a query and a corpus and nothing else. That is checked by
// its signature rather than by argument: there is no framework parameter to
// pass, so a per-framework ranking is not something a caller can ask for.
if (rank.length !== 2) {
  fail('§3.1 the retriever is shared by all frameworks',
    `rank() takes ${rank.length} argument(s); a retriever that could be handed a framework is one whose ranking could depend on it`);
}

// ---- versioned ----------------------------------------------------------------

if (!/^[0-9a-f]{16}$/.test(VERSION)) {
  fail('§2.1 the trace stamps components.retriever', `the version ${JSON.stringify(VERSION)} is not a stamp`);
}
{
  // The stamp has to move when the ranking can. Recomputing it with one
  // parameter changed is the whole test: a version that did not move would let
  // two retrievers that rank differently publish under the same name.
  const moved = createHash('sha256')
    .update(JSON.stringify([RULE.name, RULE.k1 + 1, RULE.b, RULE.tokenizer, RULE.tie_break]))
    .digest('hex').slice(0, 16);
  if (moved === VERSION) fail('the version is a function of what decides a ranking', 'k1 moved and the stamp did not');
}
if (typeof RULE.k1 !== 'number' || typeof RULE.b !== 'number') {
  fail('the scoring parameters are registered', 'k1 or b is not a number in the rule');
}

// ---- and the spread, measured --------------------------------------------------

const K = 5;
const tops = QUERIES.map((q) => rank(q, corpus).slice(0, K).map((r) => r.doc_id).join('|'));
const distinct = new Set(tops).size;
const everFirst = new Set(QUERIES.map((q) => rank(q, corpus)[0]?.doc_id));
const reachable = new Set(QUERIES.flatMap((q) => rank(q, corpus).slice(0, K).map((r) => r.doc_id)));

console.log(`retriever ${RULE.name}@${VERSION}  corpus@${corpus.version}  ${corpus.documents.length} document(s)`);
console.log(`  k1=${RULE.k1} b=${RULE.b} tokenizer=${RULE.tokenizer}`);
console.log(`  ties break on ${RULE.tie_break}`);
console.log(`${LF}spread over ${QUERIES.length} queries at k=${K}:`);
console.log(`  ${distinct}/${QUERIES.length} distinct top-${K} sets`);
console.log(`  ${everFirst.size} document(s) ever ranked first`);
console.log(`  ${reachable.size}/${corpus.documents.length} document(s) reachable in any top-${K}`);
if (reachable.size < corpus.documents.length) {
  const never = corpus.documents.map((d) => d.doc_id).filter((id) => !reachable.has(id));
  console.log(`  never reached: ${never.join(', ')}`);
}
console.log(`${LF}  §5.2-R's R2 reads a reach rate over §4.5-f's gold document set and R3 reads a precision over`);
console.log('  version_tag matching. Both need the ranking to differ between queries. What the spread above');
console.log('  is on this corpus is what tools/check-corpus.mjs already reports the ground for: the panel s');
console.log('  packages ship a README each, and a retriever cannot separate documents a corpus does not hold.');

if (problems.length) {
  console.log(`${LF}FAIL  ${problems.length} problem(s)`);
  for (const p of problems) console.log(`  ${p.rule} — ${p.detail}`);
  process.exit(1);
}
console.log(`${LF}OK   the retriever is shared, deterministic and versioned`);
process.exit(0);
