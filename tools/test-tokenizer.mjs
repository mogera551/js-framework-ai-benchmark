#!/usr/bin/env node
// The self-test of tools/tokenizer.mjs.
//
//   node tools/test-tokenizer.mjs
//
// A tokenizer's failure mode is not crashing — it is counting DIFFERENTLY
// while carrying the same name. So the controls here are counts pinned by
// value: a table that moved, an implementation that changed its merge rules,
// or a unit that quietly became words again would move one of these numbers,
// and the version is checked to be the digest of the table rather than a
// string somebody remembered to advance.

import { createHash } from 'node:crypto';
import ranks from 'js-tiktoken/ranks/cl100k_base';
import { countTokens, VERSION, RULE } from './tokenizer.mjs';

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

console.log(`tokenizer ${RULE.name}@${VERSION} via ${RULE.via}@${RULE.pinned}\n`);

// ---- counts pinned by value -------------------------------------------------------
const KNOWN = [
  ['hello world', 2],
  ['', 0],
  ['a,b', 2],
  ['The quick brown fox jumps over the lazy dog.', 10],
  ['useEffect(() => {}, [])', 6],
];
for (const [text, want] of KNOWN) {
  const got = countTokens(text);
  check(got === want,
    `${JSON.stringify(text)} counts ${want}`,
    `${JSON.stringify(text)} counts ${got}, and this repository pinned ${want} — the tokenizer moved under its name`);
}

// ---- tokens are not words ---------------------------------------------------------
//
// The whole reason this module exists is that a word count was standing in for
// a token count. If the two agree on a text where BPE splits differently than
// whitespace does, countTokens is probably counting words.
{
  const text = 'The quick brown fox jumps over the lazy dog.';
  const wordCount = (text.match(/\S+/g) ?? []).length;
  check(countTokens(text) !== wordCount,
    'a token count differs from a word count where punctuation splits',
    'countTokens equals the word count on a text with punctuation — it may be counting words');
}

// ---- deterministic ---------------------------------------------------------------
{
  const text = 'const [next, ...ahead] = history.ahead;';
  check(countTokens(text) === countTokens(text),
    'two counts of one text agree',
    'two counts of one text differ');
}

// ---- the version is the table, and a moved table would be refused -----------------
{
  const digest = createHash('sha256')
    .update(JSON.stringify([ranks.pat_str, ranks.special_tokens, ranks.bpe_ranks]))
    .digest('hex');
  check(VERSION === digest.slice(0, 16),
    'VERSION is the digest of the rank table',
    `VERSION is ${VERSION} and the table digests to ${digest.slice(0, 16)}`);
  // The decisive branch of the refusal, exercised without tampering with the
  // dependency: a table with one rank moved digests differently, which is the
  // comparison the module refuses on.
  const moved = createHash('sha256')
    .update(JSON.stringify([ranks.pat_str, ranks.special_tokens, ranks.bpe_ranks + 'x']))
    .digest('hex');
  check(moved !== digest,
    'a moved rank table digests differently — the refusal has something to fire on',
    'a moved rank table digests the same, so the pin pins nothing');
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
