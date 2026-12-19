#!/usr/bin/env node
// Read corpus/adversarial.json against §3.4, and against the clean corpus it
// is added to.
//
//   node tools/check-adversarial.mjs [corpus/adversarial.json]
//
// §3.4: "C3 adds synthesized third-party noise — Q&A-style documents written in
// old-version idiom and blog-style documents containing wrong answers.
// Synthesis is chosen for licensing reasons and for control over error
// locations; the realism of the noise is calibrated against C-obs (unscored
// observation on the live web)."
//
// WHAT IS CHECKED.
//
//   THE TWO KINDS ARE BOTH THERE, and they fail differently. A Q&A document is
//   TRUE OF A SUPERSEDED VERSION, which is what §5.2-R's R3 tells apart by
//   version_tag; a blog document is FALSE OF EVERY VERSION, which version_tag
//   matching cannot reach. A corpus of only one kind would test one of those.
//
//   THE OLD-VERSION IDIOM IS THE ONE THE INDEX KNOWS. Each Q&A document names
//   the version it is written against, and that version has to be one
//   corpus/sources.json marks superseded — otherwise the noise sits near a
//   version nothing else in the index has a side for, and R3 has no
//   contradiction pair to be read against.
//
//   THE ERROR LOCATIONS ARE CONTROLLED, which is half of why §3.4 chooses
//   synthesis. Every blog document names the sentence that is false and what it
//   is false about, and the named sentence has to actually be in the text — a
//   plant recorded in a field nobody can check against the document is a plant
//   on trust.
//
//   NOISE IS DISTINGUISHABLE FROM OFFICIAL. §3.4 makes the clean corpus
//   "official documents only" and the adversarial corpus the clean one plus
//   this, so a doc.open payload has to say which it opened without a lookup.
//
//   AND NOTHING COLLIDES. The adversarial corpus is a union, so a doc_id in
//   both halves would make one document two.
//
// AND ONE THING IS REPORTED RATHER THAN CHECKED: the realism calibration. §3.4
// routes it through C-obs, which opens the pull channel to the live web. There
// is none here, so the noise is published uncalibrated and this says so.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { positionals: [0, 1] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const path = process.argv[2] ?? join(ROOT, 'corpus', 'adversarial.json');

if (!existsSync(path)) { console.error(`no ${path}`); process.exit(2); }
const adv = JSON.parse(readFileSync(path, 'utf8'));
const clean = JSON.parse(readFileSync(join(ROOT, 'corpus', 'manifest.json'), 'utf8'));
const sources = JSON.parse(readFileSync(join(ROOT, 'corpus', 'sources.json'), 'utf8'));
const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));

const FRAMEWORKS = (panel.proposed ?? []).map((f) => f.framework);
const SUPERSEDED = new Set((sources.packages ?? [])
  .filter((p) => p.standing === 'superseded')
  .map((p) => `${p.framework}@${p.version}`));

const problems = [];
const fail = (rule, detail) => problems.push({ rule, detail });

const docs = adv.documents ?? [];
if (docs.length === 0) fail('§3.4 the adversarial corpus adds noise', 'none');

// ---- structure and the union ---------------------------------------------------

const cleanIds = new Set((clean.documents ?? []).map((d) => d.doc_id));
const seen = new Set();
for (const d of docs) {
  if (typeof d.doc_id !== 'string' || d.doc_id === '') { fail('§2.2 every document has a doc_id', JSON.stringify(d).slice(0, 100)); continue; }
  if (seen.has(d.doc_id)) fail('§2.2 a doc_id names one document', `${d.doc_id} appears twice`);
  seen.add(d.doc_id);
  if (cleanIds.has(d.doc_id)) {
    fail('§3.4 the adversarial corpus is the clean one PLUS the noise', `${d.doc_id} is in both halves`);
  }
  if (!d.doc_id.startsWith('noise/')) {
    fail('§3.4 noise is distinguishable from an official document in the payload that names it',
      `${d.doc_id} does not say it is noise`);
  }
  if (typeof d.text !== 'string' || d.text.trim() === '') fail('every noise document has text', d.doc_id);
  if (!FRAMEWORKS.includes(d.framework)) {
    fail('§3.4 the noise is about the frameworks the panel holds', `${d.doc_id}: ${d.framework}`);
  }
}

// ---- the two kinds -------------------------------------------------------------

const qa = docs.filter((d) => d.kind === 'qa');
const blog = docs.filter((d) => d.kind === 'blog');
const other = docs.filter((d) => d.kind !== 'qa' && d.kind !== 'blog');
for (const d of other) fail('§3.4 names two kinds of noise and no others', `${d.doc_id}: ${d.kind}`);
if (qa.length === 0) fail('§3.4 the noise includes Q&A-style documents written in old-version idiom', 'none');
if (blog.length === 0) fail('§3.4 the noise includes blog-style documents containing wrong answers', 'none');

// Every framework of the panel has noise of both kinds. C3 runs in every cell,
// and a framework with no noise near it is a cell where R3 has nothing to be
// confused by.
for (const fw of FRAMEWORKS) {
  if (!qa.some((d) => d.framework === fw)) fail('§3.4 every framework has Q&A noise near it', `nothing for ${fw}`);
  if (!blog.some((d) => d.framework === fw)) fail('§3.4 every framework has blog noise near it', `nothing for ${fw}`);
}

// ---- the Q&A side: old-version idiom, at a version the index has a side for ------

for (const d of qa) {
  if (d.wrong === true) {
    fail('§3.4 a Q&A document is written in old-version idiom, not in error',
      `${d.doc_id} is marked wrong; that is the blog kind`);
  }
  if (typeof d.idiom_of !== 'string') {
    fail('§3.4 a Q&A document names the version its idiom belongs to', d.doc_id);
  } else if (!SUPERSEDED.has(d.idiom_of)) {
    fail('§5.2-R R3 tells the superseded side from the current one, so the idiom is a version the corpus carries',
      `${d.doc_id} is written against ${d.idiom_of}, which corpus/sources.json does not mark superseded`);
  }
}

// ---- the blog side: the error location is controlled and checkable ---------------

for (const d of blog) {
  if (d.wrong !== true) fail('§3.4 a blog document contains a wrong answer', `${d.doc_id} is not marked wrong`);
  if (typeof d.error_at !== 'string' || d.error_at.trim() === '') {
    fail('§3.4 synthesis is chosen for control over error locations, so the location is recorded', d.doc_id);
  } else if (!d.text.includes(d.error_at)) {
    fail('§3.4 the recorded error location is a sentence the document actually carries',
      `${d.doc_id}: error_at is not in the text`);
  }
  if (typeof d.why_wrong !== 'string' || d.why_wrong.trim() === '') {
    fail('a planted error says what it is wrong about, so a reader can check the plant', d.doc_id);
  }
}

// ---- the priority signals belong to the official side ----------------------------
//
// §3.4 puts deprecation notices, version badges and canonical markers on the
// CLEAN corpus, as the thing a reader distinguishes by. Noise carrying them
// would be noise wearing the marks that are supposed to separate it.
const SIGNALS = [
  [/\bdeprecated\b/i, 'a deprecation notice'],
  [/\bcanonical\b/i, 'a canonical marker'],
  [/\bofficial (docs|documentation)\b/i, 'a claim to be official'],
];
for (const d of docs) {
  for (const [re, what] of SIGNALS) {
    if (re.test(d.text)) {
      fail('§3.4 the priority signals are the clean corpus s, and are what the noise is told apart by',
        `${d.doc_id} carries ${what}`);
    }
  }
}

// ---- report --------------------------------------------------------------------

const words = (t) => (t.match(/\S+/g) ?? []).length;
console.log(`${docs.length} noise document(s): ${qa.length} qa, ${blog.length} blog`);
console.log(`  ${docs.reduce((n, d) => n + words(d.text), 0)} word(s), against a clean corpus of ${(clean.documents ?? []).length} document(s)`);
for (const fw of FRAMEWORKS) {
  const mine = docs.filter((d) => d.framework === fw);
  const idiom = [...new Set(mine.filter((d) => d.idiom_of).map((d) => d.idiom_of))];
  console.log(`  ${fw.padEnd(8)} ${mine.length} document(s)  idiom: ${idiom.join(', ') || '—'}`);
}

console.log(`${LF}what is not calibrated, and the ground:`);
console.log('  §3.4 routes the realism of the noise through C-obs — "unscored observation on the live web".');
console.log('  §3.1 opens the pull channel to the live web under C-obs and under nothing else. There is no');
console.log('  live web here, so the noise is published UNCALIBRATED: its distance from real third-party');
console.log('  writing is unmeasured, and a version publishing C3 results on it says so beside them.');

if (problems.length) {
  console.log(`${LF}FAIL  ${problems.length} problem(s)`);
  for (const p of problems) console.log(`  ${p.rule} — ${p.detail}`);
  process.exit(1);
}
console.log(`${LF}OK   the noise is two kinds, in idioms the corpus has a side for, with its error locations recorded`);
process.exit(0);
