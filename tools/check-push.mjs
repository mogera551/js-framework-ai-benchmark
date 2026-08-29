#!/usr/bin/env node
// Check the push injector against §3.1, over every task and framework.
//
//   node tools/check-push.mjs [--budget 2000]
//
// §3.1 fixes five things about the C1 bundle and each is checkable.
//
//   ASSEMBLED BY THE HARNESS. "The agent performs no search under C1." The
//   assembler takes a prompt and a corpus and returns a bundle; there is no
//   agent in the signature, so a search the agent performed is not something a
//   caller can supply.
//
//   OVER THE WHOLE CORPUS. "the fixed retriever is applied to the run's own
//   prompt over the WHOLE sealed corpus". So every document is a candidate in
//   every cell — nothing is filtered to the framework first, and the check is
//   that a document of one framework can and does rank into another's bundle.
//
//   THE PROCEDURE IS UNIFORM AND THE RESULT IS NOT. §3.1 separates them by
//   hand. The checked half is that one bundle is a function of its prompt: the
//   same prompt gives the same bundle, and the corpus order does not decide it.
//   The other half is REPORTED — how much the bundles differ between
//   frameworks — because a procedure that gave every framework the same bundle
//   would satisfy every check here and measure nothing.
//
//   THE CONCATENATION ORDER IS THE RANK ORDER, which is what leaves no
//   document-ordering variable under framework control.
//
//   AND NO DOCUMENT IS CUT. §3.1 concatenates documents up to the budget; half
//   a document is a document whose meaning the budget decided.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load, rank, VERSION as RETRIEVER } from './retrieve.mjs';
import { assemble, promptFor } from './push-bundle.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const BUDGET = Number(flag('--budget', '2000'));

const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
const FRAMEWORKS = (panel.proposed ?? []).map((f) => f.framework);
const corpus = load();

const problems = [];
const fail = (rule, detail) => problems.push({ rule, detail });

// The tasks that carry a paraphrase variant, which is what a prompt is built
// from. Every selected task does.
const tasks = readdirSync(join(ROOT, 'tasks')).filter((id) =>
  existsSync(join(ROOT, 'tasks', id, 'variants', 'v1.md')));

// ---- the signature says the agent does not search --------------------------------
if (assemble.length !== 3) {
  fail('§3.1 the C1 bundle is assembled by the harness and the agent performs no search',
    `assemble() takes ${assemble.length} arguments; a bundle a caller could hand a search result to is not one the harness assembled`);
}

// ---- one bundle per (task, framework) ---------------------------------------------

const bundles = [];
for (const id of tasks) {
  for (const fw of FRAMEWORKS) {
    const prompt = promptFor(id, fw, 'v1');
    if (!prompt.trim()) continue;
    const b = assemble(prompt, corpus, BUDGET);
    bundles.push({ task: id, framework: fw, prompt, bundle: b });

    // Deterministic, and not decided by the corpus order.
    const again = assemble(prompt, corpus, BUDGET);
    const key = (x) => x.taken.map((t) => t.doc_id).join('|');
    if (key(b) !== key(again)) fail('the bundle is a function of its prompt', `${id}/${fw} assembled differently twice`);
    const reversed = assemble(prompt, { ...corpus, documents: [...corpus.documents].reverse() }, BUDGET);
    if (key(b) !== key(reversed)) {
      fail('§3.1 the corpus the retriever ranks over is the same at every framework, and its order decides nothing',
        `${id}/${fw} assembled differently over the same documents in another order`);
    }

    // The order is the rank order.
    const ranked = rank(prompt, corpus).map((r) => r.doc_id);
    const positions = b.taken.map((t) => ranked.indexOf(t.doc_id));
    for (let i = 1; i < positions.length; i++) {
      if (positions[i] < positions[i - 1]) {
        fail('§3.1 the concatenation order is the rank order', `${id}/${fw}: ${b.taken[i].doc_id} is concatenated after a document it outranks`);
        break;
      }
    }

    // Nothing is cut. Every taken document's whole word count is in the budget.
    if (b.used > BUDGET) fail('§3.1 the bundle is concatenated UP TO the budget', `${id}/${fw}: ${b.used} > ${BUDGET}`);
    for (const t of b.taken) {
      const doc = corpus.documents.find((d) => d.doc_id === t.doc_id);
      const whole = (doc?._text ?? '').match(/\S+/g)?.length ?? 0;
      if (t.words !== whole) fail('§3.1 a document is taken whole or not at all', `${id}/${fw}: ${t.doc_id} was cut`);
    }
  }
}

// ---- over the WHOLE corpus --------------------------------------------------------
//
// Every framework's documentation is a candidate in every cell. Checked by
// asking whether a bundle ever holds a document of another framework — if none
// ever did, the retriever would be ranking a per-framework slice whatever the
// code said.
{
  const crossed = bundles.filter((b) => b.bundle.taken.some((t) => t.framework !== b.framework));
  if (bundles.length && crossed.length === 0) {
    fail('§3.1 the retriever is applied over the WHOLE sealed corpus',
      'no bundle in any cell holds a document of another framework, so the corpus being whole is not observable');
  }
}

// ---- and the half that is reported ------------------------------------------------

const byTask = new Map();
for (const b of bundles) {
  const key = b.bundle.taken.map((t) => t.doc_id).join('|');
  byTask.set(b.task, [...(byTask.get(b.task) ?? []), key]);
}
let differing = 0;
for (const [, keys] of byTask) if (new Set(keys).size > 1) differing += 1;

// THE RESULT HAS TO DIFFER SOMEWHERE. §3.1 says the bundle IS a function of
// (task, framework), so a push injector whose bundles were the same in every
// cell would be one whose framework argument did nothing — and every check
// above would still pass. It nearly was: with the prompt built from the
// paraphrase variant and TASK.md alone, two tasks of fifty-one had a bundle
// that differed between frameworks, because TASK.md is nearly one file in all
// five trees. What differs is the SHAPE of the repository the task is
// instantiated in, and tools/push-bundle.mjs puts it in the prompt.
if (bundles.length && differing === 0) {
  fail('§3.1 the bundle is a function of (task, framework)',
    'no task has a bundle that differs between any two frameworks, so the framework argument decides nothing');
}

console.log(`push injector over ${tasks.length} task(s) and ${FRAMEWORKS.length} framework(s), budget ${BUDGET} word(s)`);
console.log(`  retriever@${RETRIEVER}  corpus@${corpus.version}  ${corpus.documents.length} document(s)`);
console.log(`  ${bundles.length} bundle(s) assembled`);
console.log(`${LF}the procedure is uniform and the result is not:`);
console.log(`  ${differing}/${byTask.size} task(s) whose bundle differs between at least two frameworks`);
{
  const sizes = bundles.map((b) => b.bundle.taken.length);
  const cross = bundles.filter((b) => b.bundle.taken.some((t) => t.framework !== b.framework)).length;
  console.log(`  ${Math.min(...sizes)}–${Math.max(...sizes)} document(s) per bundle`);
  console.log(`  ${cross}/${bundles.length} bundle(s) hold a document of a framework other than their own`);
}
console.log(`${LF}what the bundle cannot carry, and the ground:`);
console.log('  §7.5 publishes a push-bundle GOLD COVERAGE — the share of a bundle that is gold. §4.5-f s gold');
console.log('  document sets are empty for this version and corpus/gold-sets.json says why, so the coverage is');
console.log('  undefined rather than zero. A version publishing it as zero would be reporting that the bundle');
console.log('  missed documents that do not exist.');
console.log('  §3.2 runs C1 at 8k and 32k TOKENS. The budget above is WORDS, because §6.4 registers a tokenizer');
console.log('  this repository does not carry, and a word count published as a token budget is a number in the');
console.log('  wrong unit.');

if (problems.length) {
  console.log(`${LF}FAIL  ${problems.length} problem(s)`);
  for (const p of problems) console.log(`  ${p.rule} — ${p.detail}`);
  process.exit(1);
}
console.log(`${LF}OK   every bundle is a function of its prompt, in rank order, whole documents, over the whole corpus`);
process.exit(0);
