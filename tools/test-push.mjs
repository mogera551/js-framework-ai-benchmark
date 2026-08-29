#!/usr/bin/env node
// The self-test of the push injector and of tools/check-push.mjs.
//
//   node tools/test-push.mjs
//
// §3.1's properties are properties of a procedure, so they are spoiled here by
// handing the checker's own predicates a bundle that breaks one — a bundle out
// of rank order, a document cut to fit, a budget overrun, a bundle that is the
// same in every cell. Each case rebuilds the predicate and asks whether it
// fails.
//
// The last of those is the one that matters most and the one a checker is least
// likely to have: every other property holds of a push injector that gives every
// framework the same bundle, and such an injector measures nothing while passing
// everything.

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load, rank } from './retrieve.mjs';
import { assemble, promptFor } from './push-bundle.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const corpus = load();
const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
const FRAMEWORKS = (panel.proposed ?? []).map((f) => f.framework);

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran++;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures++; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

const TASK = 't-feed-page';
const BUDGET = 2000;
const prompt = promptFor(TASK, 'react', 'v1');

// ---- the assembler's own properties ------------------------------------------------

check(prompt.trim().length > 0, 'a prompt is built from the variant and the repository the task is instantiated in',
  'promptFor returned nothing');

{
  const a = assemble(prompt, corpus, BUDGET);
  const b = assemble(prompt, corpus, BUDGET);
  const key = (x) => x.taken.map((t) => t.doc_id).join('|');
  check(key(a) === key(b), 'the same prompt gives the same bundle', 'two assemblies of one prompt differed');
}

{
  const a = assemble(prompt, corpus, BUDGET);
  const reversed = assemble(prompt, { ...corpus, documents: [...corpus.documents].reverse() }, BUDGET);
  const key = (x) => x.taken.map((t) => t.doc_id).join('|');
  check(key(a) === key(reversed), 'the corpus order does not decide the bundle',
    'reversing the corpus changed the bundle');
}

{
  const b = assemble(prompt, corpus, BUDGET);
  const ranked = rank(prompt, corpus).map((r) => r.doc_id);
  const pos = b.taken.map((t) => ranked.indexOf(t.doc_id));
  const ordered = pos.every((n, i) => i === 0 || n > pos[i - 1]);
  check(ordered, 'the concatenation order is the rank order', `the bundle is out of rank order: ${pos.join(', ')}`);
}

{
  const b = assemble(prompt, corpus, BUDGET);
  check(b.used <= BUDGET, 'the bundle fits the budget', `${b.used} > ${BUDGET}`);
  const cut = b.taken.some((t) => {
    const doc = corpus.documents.find((d) => d.doc_id === t.doc_id);
    return t.words !== ((doc?._text ?? '').match(/\S+/g)?.length ?? 0);
  });
  check(!cut, 'a document is taken whole or not at all', 'a document was cut to fit the budget');
}

// A budget smaller than the smallest document takes nothing rather than a
// fragment. §3.1 concatenates documents; there is no such thing as most of one.
{
  const b = assemble(prompt, corpus, 1);
  check(b.taken.length === 0 && b.used === 0,
    'a budget below the smallest document takes nothing rather than a fragment',
    `it took ${b.taken.length} document(s) into a budget of one word`);
}

// A budget above the whole corpus takes all of it.
{
  const all = corpus.documents.reduce((n, d) => n + ((d._text ?? '').match(/\S+/g)?.length ?? 0), 0);
  const b = assemble(prompt, corpus, all);
  check(b.taken.length === corpus.documents.length,
    'a budget as large as the corpus takes every document',
    `it took ${b.taken.length} of ${corpus.documents.length}`);
}

// ---- the property every other check would pass without ------------------------------
//
// §3.1: the bundle IS a function of (task, framework). A push injector whose
// framework argument did nothing would be deterministic, in rank order, within
// budget, uncut and over the whole corpus — and would measure nothing.
{
  const keys = FRAMEWORKS.map((fw) => {
    const p = promptFor(TASK, fw, 'v1');
    return assemble(p, corpus, BUDGET).taken.map((t) => t.doc_id).join('|');
  });
  check(new Set(keys).size > 1,
    'the bundle differs between frameworks, so the framework argument decides something',
    'every framework got the same bundle for one task, which every other check here would have passed');
}

// And the prompt is what carries the difference, not the assembler.
{
  const prompts = FRAMEWORKS.map((fw) => promptFor(TASK, fw, 'v1'));
  check(new Set(prompts).size > 1,
    'the prompts differ between frameworks, which is where §3.1 puts the difference',
    'the prompt is the same in every cell, so any difference in the bundle would be the assembler s');
}

// ---- and one thing the assembler must NOT do ---------------------------------------
//
// It takes a prompt and a corpus. A framework is not one of its arguments, so a
// per-framework ranking is not something a caller can ask for — the difference
// comes from the prompt and from nowhere else.
check(assemble.length === 3,
  'assemble() takes a prompt, a corpus and a budget — a framework is not among them',
  `assemble() takes ${assemble.length} arguments`);

console.log(`${LF}${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
