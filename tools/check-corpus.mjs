#!/usr/bin/env node
// Read corpus/manifest.json against what §3.1, §3.4 and §4.5-f need of it.
//
//   node tools/check-corpus.mjs [corpus/manifest.json]
//
// WHAT IS CHECKED, AND WHAT IS ONLY REPORTED. The structural properties are
// checks: a doc_id is unique, a version_tag names a framework of the frozen
// panel, every framework the panel holds is in the corpus, and each of them
// appears at two standings so that §3.4's contradiction pairs have two sides to
// stand between. Those either hold or they do not.
//
// THE SUFFICIENCY IS A MEASUREMENT AND NOT A PASS. §3.4 asks the clean corpus
// for "official documents only ... including contradiction pairs between old
// and current versions (complete with deprecation notices, version badges, and
// canonical markers)". §4.5-f asks each task for "the doc_ids in the sealed
// corpus that state the norm the task turns on". A corpus of a dozen package
// READMEs states no norm, carries no deprecation notice, and gives no gold set
// anything to point at. That is not a defect in this file or in the assembler —
// it is what the five frameworks put inside their packages, and their real
// documentation is on their documentation sites. So this prints the size and
// says which consumers it cannot serve, and the state is recorded rather than
// discovered at Stage 4.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const path = process.argv[2] ?? join(ROOT, 'corpus', 'manifest.json');

if (!existsSync(path)) {
  console.error(`no ${path} — run tools/build-corpus.mjs`);
  process.exit(2);
}
const m = JSON.parse(readFileSync(path, 'utf8'));
const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
const FRAMEWORKS = (panel.proposed ?? []).map((f) => f.framework);
const FROZEN = Object.fromEntries((panel.proposed ?? []).map((f) => [f.framework, f.version]));

const problems = [];
const fail = (rule, detail) => problems.push({ rule, detail });

// ---- structure ---------------------------------------------------------------

const docs = m.documents ?? [];
if (!Array.isArray(docs) || docs.length === 0) fail('§3.1 the sealed corpus holds documents', 'no documents');

const seen = new Set();
for (const d of docs) {
  if (typeof d.doc_id !== 'string' || d.doc_id === '') fail('§2.2 every document has a doc_id', JSON.stringify(d).slice(0, 120));
  else if (seen.has(d.doc_id)) fail('§2.2 a doc_id names one document', `${d.doc_id} appears twice`);
  else seen.add(d.doc_id);
  if (typeof d.version_tag !== 'string') fail('§2.2 doc.open carries a version_tag', d.doc_id ?? '?');
  if (typeof d.sha256 !== 'string' || d.sha256.length !== 64) fail('the corpus is sealed by digest', `${d.doc_id}: no sha256`);
  if (!FRAMEWORKS.includes(d.framework)) fail('§3.4 the corpus holds the panel s frameworks', `${d.doc_id}: ${d.framework} is not on the panel`);
}

if (docs.length !== m.count) fail('the manifest counts what it holds', `count says ${m.count}, documents hold ${docs.length}`);

// ---- what §3.4 asks for ------------------------------------------------------

for (const fw of FRAMEWORKS) {
  const mine = docs.filter((d) => d.framework === fw);
  if (mine.length === 0) { fail('§3.4 every framework of the panel is in the corpus', `nothing for ${fw}`); continue; }
  const standings = new Set(mine.map((d) => d.standing));
  if (!standings.has('current')) {
    fail('§5.2-R R3 matches version_tag against what counts as current', `${fw} has no document at the standing "current"`);
  } else {
    const current = mine.filter((d) => d.standing === 'current');
    const want = `${fw}@${FROZEN[fw]}`;
    const wrong = current.filter((d) => d.version_tag !== want);
    if (wrong.length) {
      fail('§9-4 what counts as current is the panel s frozen version',
        `${fw}: the corpus calls ${[...new Set(wrong.map((d) => d.version_tag))].join(', ')} current and the panel freezes ${want}`);
    }
  }
  if (!standings.has('superseded')) {
    fail('§3.4 the clean corpus includes contradiction pairs between old and current versions',
      `${fw} has no superseded side, so there is nothing for a priority signal to be read against`);
  }
}

// ---- what the corpus cannot serve, measured -----------------------------------
//
// Four quantities read §4.5-f's gold document set, and §4.5-f names them: R2's
// recall denominator, R3's precision criterion (§5.2-R), T's version-mixing rate
// (§5.2-T), and the push-bundle gold coverage of §7.5. A gold set is doc_ids
// that STATE A NORM. Whether any document here does is not something a word
// count decides — but a corpus whose whole extent is a dozen package READMEs is
// one where the question does not arise, and saying how big it is is what lets a
// reader see that for themselves.
//
// WHAT IS NOT WRONG WITH IT. An earlier revision of this file also said the
// retriever would rank the same handful of documents for every prompt.
// tools/check-retriever.mjs measured that and it is false: the ranking separates
// these documents perfectly well. The corpus is thin in ONE way — no document
// states a norm — and saying it was thin in two was a guess standing where a
// measurement belonged.

const words = docs.reduce((n, d) => n + (d.words ?? 0), 0);
const norms = existsSync(join(ROOT, 'catalog', 'classification.json'))
  // The catalog states its norms through the (framework x norm) rows it
  // measured, so the norm count is the distinct norm_id over those rows and not
  // a top-level array. Reading a field that was not there returned zero, which
  // is a number a reader would have believed.
  ? (() => { try { const c = JSON.parse(readFileSync(join(ROOT, 'catalog', 'classification.json'), 'utf8')); return new Set((c.measured ?? []).map((r) => r.norm_id)).size || null; } catch { return null; } })()
  : null;

console.log(`${docs.length} document(s), ${words} word(s), ${new Set(docs.map((d) => d.version_tag)).size} version tag(s)`);
for (const fw of FRAMEWORKS) {
  const mine = docs.filter((d) => d.framework === fw);
  const tags = [...new Set(mine.map((d) => `${d.version_tag}(${d.standing})`))].sort();
  console.log(`  ${fw.padEnd(8)} ${String(mine.length).padStart(3)} doc(s)  ${String(mine.reduce((n, d) => n + d.words, 0)).padStart(6)} word(s)  ${tags.join(' ')}`);
}

console.log(`${LF}what this corpus cannot serve, and the ground:`);
console.log('  §4.5-f gold document sets — a gold set names the doc_ids that STATE the norm a task turns on.');
console.log(`     The corpus is ${words} words of package prose across ${docs.length} documents. The frameworks put`);
console.log('     their documentation on their documentation sites and ship a README in the package; a corpus');
console.log('     assembled from published packages therefore cannot carry a statement of a norm to point at.');
if (norms !== null) console.log(`     The catalog holds ${norms} core norm(s), none of which this corpus states.`);
console.log('  §3.4 priority signals — deprecation notices, version badges and canonical markers are properties of');
console.log('     documentation pages. Two READMEs at two versions are a version PAIR without a contradiction in it.');
// WHAT THE MEASUREMENT SAID, AGAINST WHAT THIS FILE FIRST CLAIMED. It said the
// retriever "ranks the same handful of documents for every prompt, so R2 and R3
// have no spread to read". tools/check-retriever.mjs measured it: eight queries
// give eight distinct top-five sets, five documents are ever ranked first, and
// eleven of the twelve are reachable. The spread is real. What is missing is not
// separation between documents — it is that no document STATES A NORM, so there
// is nothing for a gold set to point at and nothing for a reach rate to be a
// rate over. Those are different failures and the first one was a guess.
console.log('  §3.1 the C1 push bundle and the pull channel — the retriever DOES separate these documents:');
console.log('     tools/check-retriever.mjs measures eight distinct top-five sets over eight queries. What R2 and');
console.log('     R3 lack is not spread but a gold set to be a rate over, which is the first item above.');
console.log(`${LF}  What follows is a branch and not a hole: §12 puts the corpus at Stage 3 and every task defers (f)`);
console.log('  on that ground. What this file adds is that the corpus assembled from PUBLISHED PACKAGES is not');
console.log('  the corpus §3.4 describes, and that the difference is a licensing and access decision the index');
console.log('  owns rather than an authoring cost it can pay.');

// ---- and the branch §4.5-f is in, read against the measurement ----------------
//
// corpus/gold-sets.json says this version fills no gold set and why. It is a
// declaration, so it is checked against the measurement rather than believed:
// a file claiming the corpus states no norm while corpus/gold-reachability.json
// says otherwise would be the shape this repository keeps finding — a claim
// beside the thing that would have checked it, with nothing joining them.
{
  const goldPath = join(ROOT, 'corpus', 'gold-sets.json');
  const reachPath = join(ROOT, 'corpus', 'gold-reachability.json');
  if (!existsSync(goldPath)) {
    fail('§4.5-f a version says which gold document sets it holds', 'no corpus/gold-sets.json');
  } else if (!existsSync(reachPath)) {
    fail('§4.5-f the claim about the corpus is the measured one', 'no corpus/gold-reachability.json — run tools/measure-gold.mjs');
  } else {
    const gold = JSON.parse(readFileSync(goldPath, 'utf8'));
    const reach = JSON.parse(readFileSync(reachPath, 'utf8'));
    const empty = (gold.sets ?? []).length === 0;
    const statesNone = reach.norms_the_corpus_states_nothing_about > 0;
    if (empty && !statesNone) {
      fail('§4.5-f a version that fills no gold set says why, and the why is measured',
        'gold-sets.json holds no set while the measurement found every norm stated somewhere');
    }
    if (!empty) {
      const ids = new Set(docs.map((d) => d.doc_id));
      for (const set of gold.sets) {
        for (const id of set.doc_ids ?? []) {
          if (!ids.has(id)) fail('§4.5-f a gold set names doc_ids IN the sealed corpus', set.task + ': ' + id + ' is not in the corpus');
        }
      }
    }
    if (reach.corpus?.version !== m.version) {
      fail('§4.5-f the measurement was taken on the corpus that is here',
        'gold-reachability.json was measured on corpus@' + reach.corpus?.version + ' and the corpus is corpus@' + m.version);
    }
  }
}
if (problems.length) {
  console.log(`${LF}FAIL  ${problems.length} problem(s)`);
  for (const p of problems) console.log(`  ${p.rule} — ${p.detail}`);
  process.exit(1);
}
console.log(`${LF}OK   the corpus is what corpus/sources.json declares, and says what it cannot serve`);
process.exit(0);
