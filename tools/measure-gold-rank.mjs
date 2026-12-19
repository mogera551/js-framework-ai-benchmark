#!/usr/bin/env node
// Measure where the fixed retriever RANKS the gold pages — the fact under
// §162's finding that the C1 bundle almost never carries one.
//
//   node tools/measure-gold-rank.mjs [--out corpus/gold-rank.json]
//
// §7.5's push-bundle gold coverage and §5.2-R's R2 both stand on the same
// event: a gold page ranked high enough to be taken or opened. §162 measured
// the coverage at the registered budgets and got 0/189 and 2/189, and named
// the ranking rather than the budget as the cause. This tool measures the
// cause itself, three ways, so that any change to how the bundle's query is
// built — a design decision §3.1 owns — is argued from ranks and not from one
// coverage number.
//
//   PROMPT RANK — for each (task, framework) with a filled gold set, the best
//   rank any gold page reaches under the ranking the push injector actually
//   uses: rank(promptFor(task, framework), corpus). This is the number the
//   coverage is downstream of.
//
//   NORM-WORDS RANK — the same, under the query tools/measure-gold.mjs asks:
//   the norm's own theme and observed behaviour. This is the ceiling a
//   query-construction change could reach WITHOUT touching the retriever: if
//   even the norm's own words do not rank the gold page, the obstacle is the
//   corpus-wide competition, not the prompt.
//
//   COMPETITION — what occupies the top-10 a gold page loses to: how much of
//   it is another framework's documentation, which §3.1's whole-corpus rule
//   admits deliberately.
//
// Nothing here changes what the injector does. It is a measurement of the
// design as frozen, recorded so a decision about it reads its own evidence.

import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rank, load } from './retrieve.mjs';
import { promptFor } from './push-bundle.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--out'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const outPath = flag('--out', join(ROOT, 'corpus', 'gold-rank.json'));

const corpus = load();
const gold = JSON.parse(readFileSync(join(ROOT, 'corpus', 'gold-sets.json'), 'utf8'));
if (gold.corpus?.version !== corpus.version) {
  console.error(`corpus/gold-sets.json is for corpus@${gold.corpus?.version} and the corpus is corpus@${corpus.version} — re-derive it first`);
  process.exit(1);
}
const admission = JSON.parse(readFileSync(join(ROOT, 'catalog', 'admission.json'), 'utf8'));
const normWords = Object.fromEntries((admission.candidates ?? []).map((c) => [c.id, [c.theme ?? '', c.observed ?? ''].join(' ').trim()]));

const frameworkOf = new Map((corpus.documents ?? []).map((d) => [d.doc_id, d.framework]));

/** 1-based best position of any of `ids` in `ranked`, and every position. */
function positionsOf(ranked, ids) {
  const want = new Set(ids);
  const positions = [];
  ranked.forEach((r, i) => { if (want.has(r.doc_id)) positions.push(i + 1); });
  return positions;
}

// ---- prompt rank, per (task, framework) with a filled set -------------------------
const cells = [];
const normQueryCache = new Map();
for (const s of gold.sets ?? []) {
  if (!(s.doc_ids ?? []).length) continue;
  const prompt = promptFor(s.task, s.framework, 'v1');
  if (!prompt.trim()) continue;
  const ranked = rank(prompt, corpus);
  const positions = positionsOf(ranked, s.doc_ids);
  const topTen = ranked.slice(0, 10);
  const cell = {
    task: s.task,
    framework: s.framework,
    basis: s.basis ?? 'norm',
    gold: s.doc_ids.length,
    best_prompt_rank: positions[0] ?? null,
    prompt_ranks: positions,
    top10_same_framework: topTen.filter((r) => frameworkOf.get(r.doc_id) === s.framework).length,
  };
  // The norm-words ceiling, computed once per (norm, framework) and read from
  // the SAME full ranking: both the best rank of the gold pages overall and
  // their best rank among this framework's own documents, since a run for one
  // framework competing with four others' pages is §3.1's whole-corpus rule
  // working as declared.
  if (s.norm && normWords[s.norm]) {
    const key = s.norm;
    let rankedNorm = normQueryCache.get(key);
    if (!rankedNorm) { rankedNorm = rank(normWords[s.norm], corpus); normQueryCache.set(key, rankedNorm); }
    cell.best_norm_words_rank = positionsOf(rankedNorm, s.doc_ids)[0] ?? null;
    const sameFw = rankedNorm.filter((r) => frameworkOf.get(r.doc_id) === s.framework);
    cell.best_norm_words_rank_within_framework = positionsOf(sameFw, s.doc_ids)[0] ?? null;
  }
  cells.push(cell);
}

const dist = (xs) => {
  const present = xs.filter((x) => x !== null && x !== undefined);
  const at = (n) => present.filter((x) => x <= n).length;
  const sorted = [...present].sort((a, b) => a - b);
  return {
    cells: xs.length,
    top5: at(5), top10: at(10), top20: at(20), top50: at(50), top100: at(100),
    median: sorted.length ? sorted[Math.floor(sorted.length / 2)] : null,
  };
};

const promptDist = dist(cells.map((c) => c.best_prompt_rank));
const normDist = dist(cells.filter((c) => c.best_norm_words_rank !== undefined).map((c) => c.best_norm_words_rank));
const normFwDist = dist(cells.filter((c) => c.best_norm_words_rank_within_framework !== undefined).map((c) => c.best_norm_words_rank_within_framework));
const sameFwShare = cells.length ? cells.reduce((n, c) => n + c.top10_same_framework, 0) / (cells.length * 10) : 0;

const out = {
  _what: "Where the fixed retriever ranks the gold pages — the fact under §7.5's gold coverage and §5.2-R's R2. Measured on the design as frozen; nothing here changes what the injector does.",
  _three_numbers: 'best_prompt_rank is what the C1 bundle is downstream of; best_norm_words_rank is the ceiling a query-construction change could reach without touching the retriever; best_norm_words_rank_within_framework is that ceiling with the cross-framework competition read out, which §3.1 admits deliberately.',
  corpus: { version: corpus.version, documents: (corpus.documents ?? []).length },
  measured_by: 'tools/measure-gold-rank.mjs',
  cells: cells.length,
  under_the_prompt: promptDist,
  under_the_norm_words: normDist,
  under_the_norm_words_within_framework: normFwDist,
  top10_same_framework_share: Number(sameFwShare.toFixed(3)),
  rows: cells,
};

writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);

console.log(`corpus@${corpus.version}  ${cells.length} cell(s) with a filled gold set`);
console.log(`${LF}best gold rank under the PROMPT (what the bundle is downstream of):`);
console.log(`  top-5 ${promptDist.top5}  top-10 ${promptDist.top10}  top-20 ${promptDist.top20}  top-50 ${promptDist.top50}  top-100 ${promptDist.top100}  of ${promptDist.cells}; median ${promptDist.median}`);
console.log(`best gold rank under the NORM'S OWN WORDS (the query-construction ceiling):`);
console.log(`  top-5 ${normDist.top5}  top-10 ${normDist.top10}  top-20 ${normDist.top20}  top-50 ${normDist.top50}  top-100 ${normDist.top100}  of ${normDist.cells}; median ${normDist.median}`);
console.log(`the same, within the run's own framework (the cross-framework competition read out):`);
console.log(`  top-5 ${normFwDist.top5}  top-10 ${normFwDist.top10}  top-20 ${normFwDist.top20}  top-50 ${normFwDist.top50}  top-100 ${normFwDist.top100}  of ${normFwDist.cells}; median ${normFwDist.median}`);
console.log(`${LF}${(sameFwShare * 100).toFixed(1)}% of the prompt-ranking's top-10 is the run's own framework's documentation.`);
console.log(`${LF}wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(corpus\/)/, '$1')}`);
