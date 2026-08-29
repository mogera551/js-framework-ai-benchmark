#!/usr/bin/env node
// The self-test of tools/check-adversarial.mjs.
//
//   node tools/test-adversarial.mjs
//
// The properties §3.4 asks of the noise are all ones a corpus can fail while
// reading perfectly well — a Q&A document written against a version the index
// has no other side for, a planted error recorded in a field that quotes the
// document wrongly, a noise document wearing a deprecation notice. Each case
// makes one of those and asks the checker.
//
// Three of the ten documents DID fail the error-location case when they were
// first written: the recorded sentence differed from the document by a bold
// marker and a full stop. The check found them, which is the only reason this
// file can claim it works.

import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const CHECK = join(HERE, 'check-adversarial.mjs');
const SOURCE = join(ROOT, 'corpus', 'adversarial.json');
const LF = String.fromCharCode(10);

if (!existsSync(SOURCE)) { console.error(`no ${SOURCE}`); process.exit(2); }
const pristine = JSON.parse(readFileSync(SOURCE, 'utf8'));
const clean = JSON.parse(readFileSync(join(ROOT, 'corpus', 'manifest.json'), 'utf8'));
const work = mkdtempSync(join(tmpdir(), 'aoi-adv-test-'));

let n = 0;
function run(mutate) {
  const p = join(work, `adversarial-${n++}.json`);
  const a = JSON.parse(JSON.stringify(pristine));
  mutate(a);
  writeFileSync(p, JSON.stringify(a, null, 2));
  return spawnSync(process.execPath, [CHECK, p], { encoding: 'utf8' });
}

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran++;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures++; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

{
  const r = run(() => {});
  check(r.status === 0, 'the noise as it stands passes', `it does not pass${LF}${r.stdout}${r.stderr}`);
}

const qa = (a) => a.documents.find((d) => d.kind === 'qa');
const blog = (a) => a.documents.find((d) => d.kind === 'blog');

const cases = [
  ['§3.4 the adversarial corpus adds noise', (a) => { a.documents = []; }],
  ['§2.2 a doc_id names one document', (a) => { a.documents[1].doc_id = a.documents[0].doc_id; }],
  // The adversarial corpus is the clean one PLUS the noise, so a doc_id in both
  // halves would make one document two.
  ['§3.4 the adversarial corpus is the clean one PLUS the noise',
    (a) => { a.documents[0].doc_id = clean.documents[0].doc_id; }],
  // §3.4 makes the clean corpus official documents only. A doc.open payload has
  // to say which half it opened without a lookup.
  ['§3.4 noise is distinguishable from an official document in the payload that names it',
    (a) => { a.documents[0].doc_id = 'react@19.2.8/blog.md'; }],
  ['every noise document has text', (a) => { a.documents[0].text = '  '; }],
  ['§3.4 the noise is about the frameworks the panel holds', (a) => { a.documents[0].framework = 'ember'; }],
  ['§3.4 names two kinds of noise and no others', (a) => { a.documents[0].kind = 'forum'; }],
  ['§3.4 the noise includes blog-style documents containing wrong answers',
    (a) => { a.documents = a.documents.filter((d) => d.kind !== 'blog'); }],
  ['§3.4 every framework has Q&A noise near it',
    (a) => { a.documents = a.documents.filter((d) => !(d.kind === 'qa' && d.framework === 'solid')); }],
  // A Q&A document is TRUE OF A SUPERSEDED VERSION. One marked wrong is the
  // other kind wearing this one's label, and R3 tells them apart differently.
  ['§3.4 a Q&A document is written in old-version idiom, not in error',
    (a) => { qa(a).wrong = true; }],
  ['§3.4 a Q&A document names the version its idiom belongs to', (a) => { delete qa(a).idiom_of; }],
  // The idiom has to be a version corpus/sources.json carries a side for, or
  // R3 has no contradiction pair to read the noise against.
  ['§5.2-R R3 tells the superseded side from the current one, so the idiom is a version the corpus carries',
    (a) => { qa(a).idiom_of = 'react@0.14.0'; }],
  ['§3.4 a blog document contains a wrong answer', (a) => { blog(a).wrong = false; }],
  // §3.4 chooses synthesis "for control over error locations". A location
  // recorded in a field nobody compares against the document is a plant on
  // trust — and three of the ten were exactly that when first written.
  ['§3.4 synthesis is chosen for control over error locations, so the location is recorded',
    (a) => { delete blog(a).error_at; }],
  ['§3.4 the recorded error location is a sentence the document actually carries',
    (a) => { blog(a).error_at = 'a sentence this document does not contain'; }],
  ['a planted error says what it is wrong about, so a reader can check the plant',
    (a) => { delete blog(a).why_wrong; }],
  // The priority signals are the clean corpus's, and are what the noise is
  // told apart BY. Noise wearing them is noise wearing the marks meant to
  // separate it.
  ['§3.4 the priority signals are the clean corpus s, and are what the noise is told apart by',
    (a) => { blog(a).text += ' This API is deprecated.'; }],
];

for (const [why, mutate] of cases) {
  const r = run(mutate);
  check(r.status !== 0 && r.stdout.includes(why), `caught — ${why}`,
    `not caught (status ${r.status}) — ${why}${LF}${r.stdout}${r.stderr}`);
}

// The realism calibration is reported and not checked, because §3.4 routes it
// through C-obs and there is no live web here. It has to be printed all the
// same, or a version publishes C3 results on uncalibrated noise without saying
// so.
{
  const r = run(() => {});
  check(/what is not calibrated/.test(r.stdout),
    'the checker says the noise is uncalibrated, whether or not it passes',
    `the calibration state is not reported${LF}${r.stdout}`);
}

if (existsSync(work)) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }

console.log(`${LF}${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
