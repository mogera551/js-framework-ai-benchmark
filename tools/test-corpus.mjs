#!/usr/bin/env node
// The self-test of tools/check-corpus.mjs.
//
//   node tools/test-corpus.mjs
//
// Every case spoils one property of a copy of corpus/manifest.json and asks the
// checker to catch it. A checker's green does not distinguish "nothing is wrong"
// from "nothing is looked at", and the only thing that tells them apart is a
// case the checker has to fail.
//
// §153 records what happens without this: tools/build-pairs.mjs's typecheck
// spawned a compiler it could not spawn, reported "no errors" over ninety
// variants it had never looked at, and was green on four tasks before the
// negative controls in tools/test-tasks.mjs said otherwise.

import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const CHECK = join(HERE, 'check-corpus.mjs');
const SOURCE = join(ROOT, 'corpus', 'manifest.json');

if (!existsSync(SOURCE)) {
  console.error(`no ${SOURCE} — run tools/build-corpus.mjs first`);
  process.exit(2);
}
const pristine = JSON.parse(readFileSync(SOURCE, 'utf8'));
const LF = String.fromCharCode(10);
const work = mkdtempSync(join(tmpdir(), 'aoi-corpus-test-'));

let n = 0;
function run(mutate) {
  const p = join(work, `manifest-${n++}.json`);
  const m = JSON.parse(JSON.stringify(pristine));
  mutate(m);
  writeFileSync(p, JSON.stringify(m, null, 2));
  return spawnSync(process.execPath, [CHECK, p], { encoding: 'utf8' });
}

let failures = 0;
let ran = 0;
function check(ok, okWhy, failWhy) {
  ran++;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures++; console.log(`FAIL  ${failWhy ?? okWhy}`); }
}

// The positive control. Without it every case below could be passing because
// the checker refuses everything.
{
  const r = run(() => {});
  check(r.status === 0, 'the corpus as it stands passes',
    `the corpus does not pass\n${r.stdout}${r.stderr}`);
}

const cases = [
  ['§2.2 a doc_id names one document', (m) => { m.documents[1].doc_id = m.documents[0].doc_id; }],
  ['§2.2 every document has a doc_id', (m) => { delete m.documents[0].doc_id; }],
  ['§2.2 doc.open carries a version_tag', (m) => { delete m.documents[0].version_tag; }],
  ['the corpus is sealed by digest', (m) => { m.documents[0].sha256 = 'not a digest'; }],
  ['§3.4 the corpus holds the panel s frameworks', (m) => { m.documents[0].framework = 'ember'; }],
  ['the manifest counts what it holds', (m) => { m.count = m.count + 1; }],
  ['§3.4 every framework of the panel is in the corpus',
    (m) => { m.documents = m.documents.filter((d) => d.framework !== 'solid'); m.count = m.documents.length; }],
  // §3.4 asks for contradiction pairs between old and current versions. A
  // corpus holding only the current side has nothing for a priority signal to
  // be read against, and R3 has no neighbour to pick the right norm among.
  ['§3.4 the clean corpus includes contradiction pairs between old and current versions',
    (m) => { m.documents = m.documents.filter((d) => !(d.framework === 'react' && d.standing === 'superseded')); m.count = m.documents.length; }],
  ['§5.2-R R3 matches version_tag against what counts as current',
    (m) => { for (const d of m.documents) if (d.framework === 'vue') d.standing = 'superseded'; }],
  // The panel freezes the version; the corpus says which version_tag is
  // current. A corpus that called a different one current would hand §5.2-T's
  // version-mixing classifier the wrong side of the boundary.
  ['§9-4 what counts as current is the panel s frozen version',
    (m) => { for (const d of m.documents) if (d.framework === 'angular' && d.standing === 'current') d.version_tag = 'angular@1.0.0'; }],
];

for (const [why, mutate] of cases) {
  const r = run(mutate);
  const caught = r.status !== 0 && r.stdout.includes(why);
  check(caught, `caught — ${why}`,
    `not caught (status ${r.status}) — ${why}\n${r.stdout}${r.stderr}`);
}

// ---- §4.5-f s branch, which is a declaration and therefore checked -------------
//
// These spoil corpus/gold-sets.json rather than the manifest, so they need the
// checker pointed at the real corpus with a spoiled gold file beside it. The
// checker reads both from ROOT, so each case swaps the file, runs, and puts it
// back — which is why they are not in the table above.
{
  const goldPath = join(ROOT, 'corpus', 'gold-sets.json');
  const pristineGold = readFileSync(goldPath, 'utf8');
  const withGold = (mutate) => {
    const g = JSON.parse(pristineGold);
    mutate(g);
    writeFileSync(goldPath, JSON.stringify(g, null, 2));
    const r = spawnSync(process.execPath, [CHECK], { encoding: 'utf8' });
    writeFileSync(goldPath, pristineGold);
    return r;
  };

  // A gold set naming a document the corpus does not hold is a set pointing
  // outside the thing §4.5-f defines it over.
  {
    const r = withGold((g) => { g.sets = [{ task: 't-note-list', doc_ids: ['nowhere@1.0.0/README.md'] }]; });
    check(r.status !== 0 && r.stdout.includes('§4.5-f a gold set names doc_ids IN the sealed corpus'),
      'caught — a gold set naming a doc_id the corpus does not hold',
      'not caught (status ' + r.status + ')' + LF + r.stdout);
  }

  // The positive control for the pair: the sets file as it stands passes,
  // because that is the branch this version is in and a checker that refused
  // it would be refusing the state rather than checking it. An earlier form of
  // this control held an EMPTY list to pass, which was the branch of a corpus
  // of twelve READMEs; the branch moved with the corpus and so did the control.
  {
    const r = withGold(() => {});
    check(r.status === 0, 'the gold sets as they stand pass — held to the corpus, and passing',
      'the checker refuses the branch the version is in' + LF + r.stdout);
  }

  // And the negative side of each thing the checker now holds a set to. The
  // first is the branch the previous control asserted: an empty list beside a
  // measurement that found every norm stated somewhere is a version that has
  // stopped saying why.
  {
    const r = withGold((g) => { g.sets = []; });
    check(r.status !== 0 && r.stdout.includes('§4.5-f a version that fills no gold set says why, and the why is measured'),
      'caught — an empty gold set list beside a measurement that found the norms stated',
      'not caught (status ' + r.status + ')' + LF + r.stdout);
  }
  {
    const r = withGold((g) => { const s = g.sets.find((x) => x.doc_ids.length); s.version_tag = s.framework + '@1.0.0'; });
    check(r.status !== 0 && r.stdout.includes('§4.5-f a gold set carries the version_tag that counts as current'),
      'caught — a gold set carrying a version_tag the panel does not freeze',
      'not caught (status ' + r.status + ')' + LF + r.stdout);
  }
  {
    const r = withGold((g) => { const s = g.sets.find((x) => x.superseded_doc_ids && x.superseded_doc_ids.length); s.doc_ids = [s.superseded_doc_ids[0]]; });
    check(r.status !== 0 && r.stdout.includes('§4.5-f a gold set names documents at the CURRENT standing'),
      'caught — a gold set naming a superseded page as gold',
      'not caught (status ' + r.status + ')' + LF + r.stdout);
  }
  {
    const r = withGold((g) => { g.corpus.version = 'another-corpus'; });
    check(r.status !== 0 && r.stdout.includes('§4.5-f the gold sets were derived against the corpus that is here'),
      'caught — a gold sets file derived against another corpus',
      'not caught (status ' + r.status + ')' + LF + r.stdout);
  }
}

// And the one that is not a check: the sufficiency report. It is printed
// whatever the corpus holds, because a corpus too thin for its consumers is a
// state to record and not a failure to raise — but it has to be printed, or the
// state is one nobody reads.
{
  const r = run(() => {});
  check(/what this corpus can serve, measured/.test(r.stdout),
    'the checker says what the corpus can serve, measured, whether or not it passes',
    `the sufficiency report is missing\n${r.stdout}`);
}

if (existsSync(work)) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
