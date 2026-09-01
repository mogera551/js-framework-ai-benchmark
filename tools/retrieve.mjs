#!/usr/bin/env node
// The fixed retriever of §3.1, over the sealed corpus of corpus/manifest.json.
//
//   node tools/retrieve.mjs "<query>" [--k 5] [--corpus corpus/manifest.json] [--json]
//
// §0's glossary: "A retriever (BM25 or similar) shared by all FWs, fixed so that
// search-engine rankings and per-site search implementations are not measured by
// accident." §3.1: the pull channel is search over the sealed corpus through
// this, and the C1 push bundle is this applied to the run's own prompt over the
// WHOLE corpus with the top-ranked documents concatenated to the τ budget.
//
// FIXED MEANS THREE THINGS AND THEY ARE SEPARABLE.
//
//   1. SHARED. One retriever for every framework. §3.1 says what uniform means
//      here — "the procedure and not the result" — so the same code, corpus,
//      budget and concatenation order at every framework, and a bundle that
//      still differs per (task, framework) because the corpus holds every
//      framework's prose and the prompt is the task in that framework's tree.
//
//   2. DETERMINISTIC. The same query over the same corpus returns the same
//      ranking, every time, on any machine. That needs a TOTAL order: BM25
//      scores tie, and a sort that leaves ties to the engine returns a ranking
//      that depends on input order. Ties break on doc_id, byte-wise — the same
//      ground §4.1 gives for comparing norm IDs byte-wise, that a
//      locale-sensitive collation is an instrument and this one has to be
//      reproducible from published data alone.
//
//   3. VERSIONED. §2.1 stamps components.retriever in every trace. The version
//      here is derived from what decides a ranking — the scoring rule and its
//      parameters — so two retrievers that rank differently cannot carry the
//      same stamp.
//
// WHAT IT WORKS ON. A dozen package READMEs. tools/check-retriever.mjs measures
// what it can tell apart there and the answer is: more than expected — eight
// queries give eight distinct top-five sets. What the corpus lacks is not
// separation but a document that STATES A NORM, which is what §4.5-f's gold
// sets point at. The instrument and the corpus are two findings and this file
// is only the first of them.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

// ---- the scoring rule, and its registered parameters --------------------------
//
// Okapi BM25. k1 and b are the values the literature reports as the usual
// defaults; they are written here because a retriever whose parameters live in
// somebody's memory is not fixed, and they go into the version below because a
// retriever whose parameters move without its stamp moving is not versioned.
export const RULE = {
  name: 'bm25',
  k1: 1.2,
  b: 0.75,
  tokenizer: 'lowercase-ascii-word-runs',
  _tokenizer_why: "NOT the tokenizer of §6.4. That one prices τ budgets and this repository does not carry it; this one only decides what counts as a term for ranking, and calling them by the same name would let a reader take a ranking parameter for a budget one.",
  tie_break: 'doc_id, byte-wise ascending',
  _tie_break_why: 'BM25 scores tie, and a sort that leaves ties to the engine returns a ranking that depends on the order the documents were read in. §4.1 gives the same ground for comparing norm IDs byte-wise: a locale-sensitive collation is an instrument, and this one has to be reproducible from published data alone.',
};

/** The retriever's version. Derived from what decides a ranking. */
export const VERSION = createHash('sha256')
  .update(JSON.stringify([RULE.name, RULE.k1, RULE.b, RULE.tokenizer, RULE.tie_break]))
  .digest('hex').slice(0, 16);

/** Terms. Lowercase runs of ASCII letters and digits, in order. */
export function terms(text) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? []);
}

/**
 * Score every document, IN THE ORDER THE CORPUS HOLDS THEM.
 *
 * Separated from rank() so that the ordering can be tested apart from the
 * scoring. A self-test that showed the tie-break mattered by re-sorting what
 * rank() had already ordered showed nothing at all: Array.prototype.sort is
 * stable, so a second sort on score alone kept the doc_id order the first one
 * had put there, and the control passed by being vacuous.
 */
export function scoreAll(query, corpus) {
  const docs = corpus.documents ?? [];
  const bodies = docs.map((d) => terms(d._text ?? ''));
  const N = docs.length;
  const avgdl = N ? bodies.reduce((n, b) => n + b.length, 0) / N : 0;

  const df = new Map();
  for (const b of bodies) for (const t of new Set(b)) df.set(t, (df.get(t) ?? 0) + 1);

  const q = [...new Set(terms(query))];
  const scored = docs.map((d, i) => {
    const body = bodies[i];
    const len = body.length;
    const tf = new Map();
    for (const t of body) tf.set(t, (tf.get(t) ?? 0) + 1);
    let score = 0;
    for (const t of q) {
      const n = df.get(t) ?? 0;
      if (n === 0) continue;
      // The BM25 idf, in the form that stays positive for a term in most of the
      // corpus. A corpus of twelve documents has terms in eleven of them, and
      // the unsmoothed form goes negative there — which would rank a document
      // DOWN for holding a query term.
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      const f = tf.get(t) ?? 0;
      score += idf * (f * (RULE.k1 + 1)) / (f + RULE.k1 * (1 - RULE.b + RULE.b * (len / (avgdl || 1))));
    }
    return { doc_id: d.doc_id, version_tag: d.version_tag, framework: d.framework, standing: d.standing, words: d.words, score };
  });

  return scored;
}

/**
 * The ranking: the scores in a TOTAL order.
 *
 * Score descending, then doc_id byte-wise ascending. Without the second key a
 * sort leaves ties to the engine and the ranking depends on the order the
 * documents were read in.
 */
export function rank(query, corpus) {
  const scored = scoreAll(query, corpus);
  scored.sort((a, b) => (b.score - a.score) || (a.doc_id < b.doc_id ? -1 : a.doc_id > b.doc_id ? 1 : 0));
  return scored;
}

/** Load the corpus with its text, which is what ranking needs. */
export function load(path = join(ROOT, 'corpus', 'manifest.json')) {
  if (!existsSync(path)) throw new Error(`no ${path} — run tools/build-corpus.mjs`);
  const m = JSON.parse(readFileSync(path, 'utf8'));
  const base = dirname(path);
  for (const d of m.documents ?? []) {
    const p = join(base, d.text ?? '');
    // A DOCUMENT NOT ON DISK IS REFUSED, not read as empty. The documentation
    // sites are fetched and not committed (corpus/sources.json), so a fresh
    // checkout holds the manifest and none of their bytes — and a load() that
    // read those as '' would rank an empty corpus under the sealed version's
    // stamp, which is a green that looked at nothing.
    if (d.text && !existsSync(p)) {
      throw new Error(`${d.doc_id}: the document is not on disk — run node tools/build-corpus.mjs to fetch the sealed corpus`);
    }
    d._text = d.text ? readFileSync(p, 'utf8') : '';
    // The seal is checked on the way in rather than taken on trust. A corpus
    // whose bytes no longer match its digest is not the corpus a gold set was
    // written against, and a retriever that ranked it anyway would be answering
    // about a different corpus under the same version stamp.
    if (d._text && d.sha256) {
      const got = createHash('sha256').update(readFileSync(p)).digest('hex');
      if (got !== d.sha256) throw new Error(`${d.doc_id}: the bytes do not match the digest the corpus was sealed with`);
    }
  }
  return m;
}

// ---- as a command ------------------------------------------------------------

if (process.argv[1] && process.argv[1].endsWith('retrieve.mjs')) {
  const query = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--k' && args[args.indexOf(a) - 1] !== '--corpus');
  if (!query) {
    console.error('usage: node tools/retrieve.mjs "<query>" [--k 5] [--corpus corpus/manifest.json] [--json]');
    process.exit(2);
  }
  const corpus = load(flag('--corpus', join(ROOT, 'corpus', 'manifest.json')));
  const k = Number(flag('--k', '5'));
  const ranked = rank(query, corpus);
  if (args.includes('--json')) {
    process.stdout.write(JSON.stringify({
      retriever: { rule: RULE, version: VERSION },
      corpus: { version: corpus.version, documents: (corpus.documents ?? []).length },
      query,
      results: ranked.slice(0, k),
    }, null, 2) + String.fromCharCode(10));
  } else {
    console.log(`retriever ${RULE.name}@${VERSION}  corpus@${corpus.version}  ${(corpus.documents ?? []).length} document(s)`);
    for (const r of ranked.slice(0, k)) {
      console.log(`  ${r.score.toFixed(4).padStart(8)}  ${r.standing.padEnd(10)} ${r.doc_id}`);
    }
  }
}
