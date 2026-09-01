#!/usr/bin/env node
// The tokenizer §6.4 registers, carried here as a design target.
//
// §3.2 runs C1 at 8k and 32k TOKENS, and §6.4 registers "the tokenizer" as a
// frozen member — in the calibration registry, which this repository does not
// carry. Until this file existed, every budget here was measured in WORDS and
// said so, and §7.5's push-bundle gold coverage was a statement about a
// 2,000-word stand-in rather than about the registered budgets.
//
// WHY THIS ONE, AND ON WHAT AUTHORITY. cl100k_base: an open BPE ranking,
// implemented by a pure-JavaScript library pinned to an exact version, with no
// network and no native module. The choice is a DESIGN TARGET carried the way
// tools/judge.mjs carries THRESHOLDS (§159's precedent): no source supplies
// it, the instrument that uses it names it, and a registry that later
// registers a different tokenizer replaces it and re-measures.
//
// THE DATA IS PINNED BY DIGEST, NOT BY NAME. A tokenizer is its rank table:
// the same package name serving different ranks is a different tokenizer, and
// a version that counted with it would publish numbers under the wrong stamp.
// So this module digests the table it loaded and REFUSES to serve if the
// digest is not the one pinned below — a moved dependency is a different
// tokenizer, not a newer one. VERSION is that digest, truncated, so the trace
// stamp moves exactly when the counting would.

import { Tiktoken } from 'js-tiktoken/lite';
import ranks from 'js-tiktoken/ranks/cl100k_base';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export const RULE = {
  name: 'cl100k_base',
  via: 'js-tiktoken',
  pinned: '1.0.21',
  _why: "§6.4 registers a tokenizer and no registry here supplies one; this is a design target the instrument carries and names, on §159's THRESHOLDS precedent. An open ranking, a pure-JS implementation pinned exactly, the rank table pinned by digest below.",
  _unit: 'What this counts is TOKENS under cl100k_base. It is not the token count of any particular model endpoint, and a registry that registers one replaces this file and re-measures what read it.',
};

// The digest of [pat_str, special_tokens, bpe_ranks] as JSON, computed from
// the table js-tiktoken@1.0.21 ships. Recomputed on every import; a mismatch
// refuses rather than counts.
const PINNED_RANKS = '3e3644762e322beb21090e2b0ad58cff83807592774b0704ffa2a1c6f2a078c9';

const installed = JSON.parse(readFileSync(join(ROOT, 'node_modules', 'js-tiktoken', 'package.json'), 'utf8')).version;
if (installed !== RULE.pinned) {
  throw new Error(`js-tiktoken is ${installed} and this repository pins ${RULE.pinned} — an upgraded implementation is re-pinned deliberately or not at all`);
}
const got = createHash('sha256')
  .update(JSON.stringify([ranks.pat_str, ranks.special_tokens, ranks.bpe_ranks]))
  .digest('hex');
if (got !== PINNED_RANKS) {
  throw new Error(`the tokenizer's rank table digests to ${got.slice(0, 12)} and this repository pinned ${PINNED_RANKS.slice(0, 12)} — a moved rank table is a different tokenizer, not a newer one`);
}

export const VERSION = got.slice(0, 16);

const enc = new Tiktoken(ranks);

/** The token count of a text under the pinned ranking. */
export function countTokens(text) {
  return enc.encode(text ?? '').length;
}
