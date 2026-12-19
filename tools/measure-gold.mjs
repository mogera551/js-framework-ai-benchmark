#!/usr/bin/env node
// Measure whether the sealed corpus states the core norms — which is what a
// §4.5-f gold document set has to point at.
//
//   node tools/measure-gold.mjs [--out corpus/gold-reachability.json]
//
// §4.5-f: a gold document set is "the doc_ids in the sealed corpus that state
// the norm the task turns on, together with the version_tag that counts as
// current". Four quantities read it — R2's recall denominator, R3's precision
// criterion (§5.2-R), T's version-mixing rate (§5.2-T), and the push-bundle gold
// coverage of §7.5. §12 fixes gold sets at Stage 3 for exactly the reason this
// file measures: they name doc_ids in a corpus, so the corpus decides whether
// they can exist.
//
// WHAT IT MEASURES, AND WHICH DIRECTION IS DECISIVE. Whether a document STATES
// a norm is a reading, and this tool does not read. It bounds the question from
// below, on PHRASES: a document that shares no two-word sequence with the norm's
// own words is not stating that norm. A zero is decisive. A positive number is
// not — "on the" is a phrase two English sentences share by being English.
//
// TWO EARLIER VERSIONS OF THIS FILE DID NOT BIND, and the record is worth more
// than the result. The first called a term distinctive when it appeared in at
// most half a twelve-document corpus, which admits "its" and "after": 12 of 12
// norms shared one, the decisive side never fired, and the answer said nothing.
// The second graded rarity at a quarter and got 12 of 12 again, because "list"
// and "state" are rare in twelve documents too. A bound whose decisive side
// cannot fire is not a weak bound — it is not a bound, and two of them in a row
// is what it took to stop counting single words and start counting phrases.

import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rank, load, terms, RULE, VERSION } from './retrieve.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--corpus', '--out'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const admission = JSON.parse(readFileSync(join(ROOT, 'catalog', 'admission.json'), 'utf8'));
const classification = JSON.parse(readFileSync(join(ROOT, 'catalog', 'classification.json'), 'utf8'));
const corpus = load(flag('--corpus', join(ROOT, 'corpus', 'manifest.json')));

const core = [...new Set((classification.measured ?? []).map((r) => r.norm_id))].sort();
const byId = Object.fromEntries((admission.candidates ?? []).map((c) => [c.id, c]));

/** Two-word sequences, in order, as a set. */
function bigrams(text) {
  const w = terms(text);
  const out = new Set();
  for (let i = 0; i + 1 < w.length; i++) out.add(`${w[i]} ${w[i + 1]}`);
  return out;
}

// Document frequency, for reporting what a shared phrase is worth. A phrase in
// most of the corpus is grammar; a phrase in one document might be a subject.
const PHRASE_DF = new Map();
for (const d of corpus.documents) for (const b of bigrams(d._text ?? '')) PHRASE_DF.set(b, (PHRASE_DF.get(b) ?? 0) + 1);
const N = corpus.documents.length;

const rows = [];
for (const norm of core) {
  const c = byId[norm];
  // The norm's own words: the theme and the observed behaviour the catalog
  // records. NOT the id — its hyphens would hand the query the answer's
  // vocabulary by construction.
  const query = [c?.theme ?? '', c?.observed ?? ''].join(' ').trim();
  if (!query) { rows.push({ norm, query: null, why: 'the catalog records no theme or observed behaviour for it' }); continue; }

  const wanted = bigrams(query);
  const shared = [...wanted].filter((b) => PHRASE_DF.has(b)).map((b) => ({ phrase: b, df: PHRASE_DF.get(b) }));

  // Where they land, so a reader can see the retriever is not the thing that
  // failed. The ranking works; there is nothing under it to rank.
  const top = rank(query, corpus).slice(0, 8).map((r) => {
    const doc = corpus.documents.find((d) => d.doc_id === r.doc_id);
    const mine = bigrams(doc?._text ?? '');
    const sharedHere = [...wanted].filter((b) => mine.has(b));
    return {
      doc_id: r.doc_id,
      standing: doc?.standing ?? null,
      score: Number(r.score.toFixed(4)),
      shared_phrases: sharedHere,
      // A phrase in less than a quarter of the corpus might be a subject; one
      // in more is grammar. Reported so a reader authoring a gold set can see
      // which candidates share something other than English.
      distinctive_phrases: sharedHere.filter((b) => (PHRASE_DF.get(b) ?? 0) <= N / 4),
    };
  });

  rows.push({
    norm,
    theme: c?.theme ?? null,
    observed: c?.observed ?? null,
    phrases_asked: wanted.size,
    phrases_shared: shared,
    // The bound, one way. No shared phrase anywhere in the corpus means no
    // document is stating this norm. The other way stays open and always will:
    // "on the" is a phrase two sentences share by being English.
    states_nothing: shared.length === 0,
    top,
  });
}

const nothing = rows.filter((r) => r.states_nothing);
const something = rows.filter((r) => r.phrases_shared && r.phrases_shared.length > 0);
const onlyGlue = something.filter((r) => r.phrases_shared.every((p) => p.df > N / 4));

const out = {
  _what: "Whether the sealed corpus says anything about the core norms — the question §4.5-f's gold document sets stand or fall on.",
  _measured_not_judged: 'Whether a document STATES a norm is a reading and this tool does not read. It bounds the question from below, on phrases: a corpus sharing no two-word sequence with a norm s own words is not stating it. A zero is decisive; a positive number is not.',
  _two_earlier_versions_did_not_bind: 'The first two counted single words — distinctive at half the corpus, then rare at a quarter — and both returned 12 of 12, because every English sentence shares words with every English document. A bound whose decisive side cannot fire is not a bound.',
  corpus: { version: corpus.version, documents: corpus.documents.length },
  retriever: { rule: RULE.name, version: VERSION },
  norms: core.length,
  norms_the_corpus_states_nothing_about: nothing.length,
  norms_sharing_only_grammatical_phrases: onlyGlue.length,
  rows,
};

const outPath = flag('--out', join(ROOT, 'corpus', 'gold-reachability.json'));
writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);

console.log(`corpus@${corpus.version}  ${N} document(s)  ${core.length} core norm(s)`);
console.log(`${LF}norm                                    shared phrases`);
for (const r of rows) {
  const ps = (r.phrases_shared ?? []).map((p) => `${p.phrase} (${p.df})`);
  console.log(`  ${r.norm.padEnd(38)} ${ps.length ? ps.join(', ') : '—'}`);
}
console.log(`${LF}${nothing.length}/${core.length} norm(s) share NO phrase with any document in the corpus.`);
console.log(`${core.length - nothing.length}/${core.length} share one or more, and ${onlyGlue.length} of those share only phrases the corpus holds`);
console.log(`  in more than a quarter of its documents — "on the", "instead of", "top of".`);
// THE VERDICT IS READ OFF THE COUNT, not printed as a sentence. An earlier form
// of this tail said "§4.5-f cannot be filled against this corpus" whatever the
// numbers above it were — true of twelve READMEs, and a literal.
if (nothing.length === core.length) {
  console.log(`${LF}  §4.5-f cannot be filled against this corpus: no core norm shares a phrase with any document,`);
  console.log('  which is decisive. tools/check-corpus.mjs carries the same ground.');
} else if (nothing.length > 0) {
  console.log(`${LF}  §4.5-f can be filled for at most ${core.length - nothing.length} of ${core.length} core norm(s) against this corpus; the`);
  console.log(`  ${nothing.length} sharing no phrase cannot be stated here, which is decisive. For the rest the bound is open:`);
  console.log('  whether a candidate STATES the norm is a reading, recorded in corpus/gold-sets.json with the sentence.');
} else {
  console.log(`${LF}  Every core norm shares a phrase with some document here, so the decisive side fires for none of`);
  console.log('  them and this measurement rules nothing out. Whether a candidate STATES the norm is a reading,');
  console.log('  recorded in corpus/gold-sets.json with the sentence each set rests on.');
}
console.log(`${LF}wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(corpus\/)/, '$1')}`);
