#!/usr/bin/env node
// The self-test of tools/check-retriever.mjs and of the retriever itself.
//
//   node tools/test-retriever.mjs
//
// The checker's cases are properties of code rather than of a file, so they
// cannot be spoiled by editing a manifest. They are spoiled by handing the
// checker's own predicates a retriever that breaks them — a ranking whose ties
// fall to the engine, a version that does not move with its parameters, a
// ranking that depends on the corpus order. Each case rebuilds that predicate
// here and asks whether it fails.
//
// That makes this a test of the CHECKS and not of the checker's plumbing, which
// is the half that matters: §153 records an instrument that ran none of its own
// branches and reported no errors over ninety variants.

import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync, mkdirSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { RULE, VERSION, rank, scoreAll, load, terms } from './retrieve.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const CHECK = join(HERE, 'check-retriever.mjs');
const work = mkdtempSync(join(tmpdir(), 'aoi-retriever-test-'));

let failures = 0;
let ran = 0;
function check(ok, okWhy, failWhy) {
  ran++;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures++; console.log(`FAIL  ${failWhy ?? okWhy}`); }
}

const corpus = load(join(ROOT, 'corpus', 'manifest.json'));
const key = (r) => r.map((x) => x.doc_id).join('|');
const Q = 'reactive state that derives from other state';

// ---- the positive control ------------------------------------------------------
{
  const r = spawnSync(process.execPath, [CHECK], { encoding: 'utf8' });
  check(r.status === 0, 'the retriever as it stands passes its conformance test',
    `it does not pass\n${r.stdout}${r.stderr}`);
}

// ---- determinism, and the half a single run cannot see --------------------------
check(key(rank(Q, corpus)) === key(rank(Q, corpus)),
  'the same query twice returns the same ranking',
  'two runs of one query ranked differently');

{
  const reversed = { ...corpus, documents: [...corpus.documents].reverse() };
  check(key(rank(Q, corpus)) === key(rank(Q, reversed)),
    'the corpus order does not decide the ranking',
    'reversing the corpus changed the ranking, so the order is not total');
}

// A ranking WITHOUT the tie-break, to show the case above is not vacuous. On a
// corpus where several documents score zero for a query, a sort on score alone
// leaves them in input order — so reversing the corpus reverses them.
{
  // scoreAll() and NOT rank(). Re-sorting what rank() has already ordered shows
  // nothing: Array.prototype.sort is stable, so the doc_id order the first sort
  // put there survives the second one and the control passes by being vacuous.
  // That is what this case did before, and it is the reason scoreAll exists.
  const untied = (query, c) => {
    const scored = scoreAll(query, c).map((r) => ({ ...r }));
    scored.sort((a, b) => b.score - a.score); // score alone, in corpus order
    return scored;
  };
  const q = 'zzzz nothing in this corpus says this word';
  const a = key(untied(q, corpus));
  const b = key(untied(q, { ...corpus, documents: [...corpus.documents].reverse() }));
  check(a !== b,
    'without the tie-break the corpus order DOES decide the ranking, so the case above is not vacuous',
    'a score-only sort was stable across a reversed corpus, so the tie-break case proves nothing');
}

// ---- the version moves with what decides a ranking ------------------------------
{
  const stamp = (rule) => createHash('sha256')
    .update(JSON.stringify([rule.name, rule.k1, rule.b, rule.tokenizer, rule.tie_break]))
    .digest('hex').slice(0, 16);
  check(stamp(RULE) === VERSION, 'the published version is the stamp of the rule it publishes',
    'the version does not match the rule it is derived from');
  for (const [field, value] of [['k1', 2.5], ['b', 0.4], ['name', 'tfidf'], ['tokenizer', 'other'], ['tie_break', 'input order']]) {
    check(stamp({ ...RULE, [field]: value }) !== VERSION,
      `the version moves when ${field} moves`,
      `${field} moved and the stamp did not`);
  }
}

// ---- the retriever is handed a query and a corpus and nothing else --------------
check(rank.length === 2,
  'rank() takes a query and a corpus, so a per-framework ranking is not something a caller can ask for',
  `rank() takes ${rank.length} arguments`);

// ---- the seal is read on the way in ---------------------------------------------
//
// §3.1 makes every scored condition operate on the sealed corpus. A corpus whose
// bytes no longer match its digest is a different corpus under the same version
// stamp, and load() has to refuse it rather than rank it.
{
  const dir = join(work, 'tampered');
  mkdirSync(dir, { recursive: true });
  cpSync(join(ROOT, 'corpus'), dir, { recursive: true });
  const mp = join(dir, 'manifest.json');
  const m = JSON.parse(readFileSync(mp, 'utf8'));
  const victim = m.documents[0];
  writeFileSync(join(dir, victim.text), 'this is not what the corpus was sealed with');
  writeFileSync(mp, JSON.stringify(m, null, 2));
  let refused = false;
  try { load(mp); } catch (e) { refused = /do not match the digest/.test(e.message); }
  check(refused, 'a document whose bytes no longer match its digest is refused',
    'the retriever ranked a corpus whose bytes had moved under it');
}

// ---- and a document that is not there is refused, not read as empty -----------------
//
// The documentation sites are fetched and not committed (corpus/sources.json),
// so a fresh checkout holds the manifest and none of their bytes. The first
// form of load() read a missing document as '' and went on — which would have
// ranked an empty corpus under the sealed version's stamp, a green that looked
// at nothing. This is the control for the refusal.
{
  const dir = join(work, 'unfetched');
  mkdirSync(dir, { recursive: true });
  cpSync(join(ROOT, 'corpus'), dir, { recursive: true });
  const mp = join(dir, 'manifest.json');
  const m = JSON.parse(readFileSync(mp, 'utf8'));
  const victim = m.documents.find((d) => d.source === 'repository') ?? m.documents[0];
  rmSync(join(dir, victim.text), { force: true });
  let refused = false;
  try { load(mp); } catch (e) { refused = /not on disk/.test(e.message); }
  check(refused, 'a document the manifest names and the disk does not hold is refused',
    'the retriever read a missing document as empty and ranked the corpus anyway');
}

// ---- the tokenizer is the ranking one and says so --------------------------------
check(terms('Hello, World-2!').join(' ') === 'hello world 2',
  'terms() lowercases and splits on runs of letters and digits',
  `terms() returned ${JSON.stringify(terms('Hello, World-2!'))}`);
check(/NOT the tokenizer of §6.4/.test(RULE._tokenizer_why),
  'the rule says its tokenizer is not §6.4 s',
  'nothing separates the ranking tokenizer from the one that prices τ budgets');

if (existsSync(work)) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
