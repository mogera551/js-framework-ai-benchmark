#!/usr/bin/env node
// The push injector of §3.1: the C1 bundle.
//
//   node tools/push-bundle.mjs <task-id> <framework> [--variant v1] [--budget 2000] [--corpus f] [--json]
//
// It refuses an argument it does not know (#19; audit §317): 1.1 re-freezes the
// harness this module is part of, so the check moves no identifier 1.0 compared on.
//
// §3.1 (1.0): "The C1 push bundle is assembled by the harness, not the agent:
// the fixed retriever is applied to the run's own prompt over the WHOLE sealed
// corpus, and the documents are taken whole in rank order into the τ budget, one
// that does not fit in what is left of it being passed over and the next one
// tried. The agent performs no search under C1, so the identifiability argument
// of §3.3 is unaffected."
//
// AND WHAT "UNIFORM ACROSS FWS" MEANS, WHICH §3.1 SEPARATES BY HAND BECAUSE A
// CONSUMER READ IT THE OTHER WAY: "the retriever, the corpus it ranks over, the
// budget and the concatenation order are the same at every framework, which is
// what leaves no document-ordering variable under FW control — the BUNDLE is a
// function of (task, framework), since the corpus holds every framework's
// documentation and the prompt a run receives is the task as instantiated in
// that framework's starting repository, so what ranks into the top τ tokens
// differs".
//
// So this takes a framework and produces a different bundle for each, and that
// is the specification rather than a violation of it. What is the same
// everywhere is this file.
//
// THE BUDGET IS IN WORDS AND SAYS SO. §3.2's C1 runs at two push points, 8k and
// 32k TOKENS, and §6.4 registers a tokenizer this repository does not carry.
// Truncating by word count and calling the result a token budget would publish
// a number in the wrong unit, so the budget here is words, named as words, and
// the harness that has the tokenizer re-runs the same procedure in tokens.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rank, load, VERSION as RETRIEVER, RULE } from './retrieve.mjs';
import { memberPath } from './lib/withheld.mjs';
import { guardArgs } from './lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const words = (t) => (t.match(/\S+/g) ?? []);

/** The paths of a tree, sorted — what the framework contributes to the prompt. */
function treeShape(base, prefix = '') {
  const out = [];
  for (const e of readdirSync(base, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...treeShape(join(base, e.name), rel).split(LF).filter(Boolean));
    else if (e.isFile()) out.push(rel);
  }
  return out.sort().join(LF);
}

/**
 * The prompt a run receives: the task's paraphrase variant, and the framework's
 * own starting repository as the tree it is instantiated in.
 *
 * §3.1 makes the bundle a function of (task, framework) because "the prompt a
 * run receives is the task as instantiated in that framework's starting
 * repository". The variant is the task half; TASK.md and the SHAPE OF THE TREE
 * are the repository half, and the shape is where the framework actually
 * enters — src/App.tsx, src/routes/+page.svelte and src/app/app.ts are three
 * different repositories holding one task.
 */
export function promptFor(taskId, framework, variant = 'v1') {
  const dir = join(ROOT, 'tasks', taskId);
  const parts = [];
  // A held-out wording may live in the private repository (tools/lib/withheld.mjs).
  const variantPath = memberPath(ROOT, `tasks/${taskId}/variants/${variant}.md`);
  if (existsSync(variantPath)) parts.push(readFileSync(variantPath, 'utf8'));
  // The starting tree where the task hands one over, the reference otherwise —
  // §9-4 freezes "the starting repository each task is handed over in", and for
  // a Generation task that is the bare scaffold, whose TASK.md is the
  // reference's.
  //
  // AND THE SHAPE OF THAT TREE, WHICH IS WHERE THE FRAMEWORK ENTERS. §3.1 makes
  // the bundle a function of (task, framework) because "the prompt a run
  // receives is the task as instantiated in that framework s starting
  // repository". TASK.md is nearly the same file in all five trees, so a prompt
  // built from it alone is nearly a function of the task alone — and the
  // checker measured exactly that: two tasks of fifty-one had a bundle that
  // differed between frameworks. The paths themselves are what differ
  // (src/App.tsx, src/routes/+page.svelte, src/app/app.ts), and they are part of
  // the repository the task is instantiated in.
  for (const where of ['start', 'reference']) {
    const base = join(dir, where, framework, 'files');
    if (!existsSync(base)) continue;
    const task = join(base, 'TASK.md');
    if (existsSync(task)) parts.push(readFileSync(task, 'utf8'));
    parts.push(treeShape(base));
    break;
  }
  return parts.join(LF);
}

/**
 * The bundle: the documents taken whole in rank order into the budget.
 *
 * A document that does not fit whole is NOT truncated: half a document is a
 * document whose meaning the budget decided. It is passed over and the next one
 * tried, as §3.1 says and as take() below has always done (this comment said the
 * assembler stopped at the first that did not fit; carry-forward's instruments
 * list), and what was left behind is recorded. A harness
 * that cut mid-document would hand two frameworks different halves of the same
 * page for reasons that have nothing to do with either.
 */
/**
 * The taking half of assemble, split out so that a caller measuring in another
 * unit — tools/check-push.mjs measures the gold coverage at §3.2's TOKEN
 * budgets — reuses THIS loop rather than writing its own copy of "whole
 * documents, in rank order, up to the budget". Two copies of that rule is the
 * duplicated-definition shape §0 names, and the pair-digest had to be unified
 * once already for exactly that reason.
 *
 * measure(doc) returns the cost of a document in the caller's unit; by default
 * it is the word count, and every entry carries words either way so a reader
 * of a bundle always sees the same field. size is the cost that was budgeted.
 */
export function take(ranked, corpus, budget, measure = null) {
  const taken = [];
  const left = [];
  let used = 0;
  for (const r of ranked) {
    const doc = corpus.documents.find((d) => d.doc_id === r.doc_id);
    const w = words(doc?._text ?? '').length;
    const n = measure ? measure(doc) : w;
    if (used + n <= budget) { taken.push({ ...r, words: w, size: n }); used += n; }
    else left.push({ ...r, words: w, size: n });
  }
  return { taken, left, used, budget, ranked: ranked.length };
}

export function assemble(prompt, corpus, budget) {
  return take(rank(prompt, corpus), corpus, budget);
}

// ---- as a command ---------------------------------------------------------------

const RUN_AS_COMMAND = process.argv[1]
  && import.meta.url === new URL(`file:///${process.argv[1].split(String.fromCharCode(92)).join('/')}`).href;

if (RUN_AS_COMMAND) {
  guardArgs(import.meta.url, { string: ['--variant', '--budget', '--corpus'], boolean: ['--json'], positionals: 2 });
  const positional = args.filter((a, i) => !a.startsWith('--') && !['--variant', '--budget', '--corpus'].includes(args[i - 1]));
  const [taskId, framework] = positional;
  if (!taskId || !framework) {
    console.error('usage: node tools/push-bundle.mjs <task-id> <framework> [--variant v1] [--budget 2000] [--json]');
    process.exit(2);
  }
  const corpus = load(flag('--corpus', join(ROOT, 'corpus', 'manifest.json')));
  const budget = Number(flag('--budget', '2000'));
  const variant = flag('--variant', 'v1');
  const prompt = promptFor(taskId, framework, variant);
  if (!prompt.trim()) {
    console.error(`no prompt for ${taskId}/${framework}/${variant}`);
    process.exit(1);
  }
  const bundle = assemble(prompt, corpus, budget);

  if (args.includes('--json')) {
    process.stdout.write(JSON.stringify({
      _what: "§3.1's C1 push bundle: the fixed retriever applied to the run's own prompt over the whole sealed corpus, top-ranked documents concatenated up to the budget.",
      _budget_is_words: '§3.2 runs C1 at 8k and 32k TOKENS. This budget is in WORDS and is named as words; tools/check-push.mjs also measures the gold coverage at the registered token budgets, with the tokenizer tools/tokenizer.mjs carries as a design target',
      retriever: { rule: RULE.name, version: RETRIEVER },
      corpus: { version: corpus.version, documents: corpus.documents.length },
      task: taskId, framework, variant,
      budget, used: bundle.used,
      documents: bundle.taken.map((t) => ({ doc_id: t.doc_id, version_tag: t.version_tag, standing: t.standing, words: t.words, score: Number(t.score.toFixed(4)) })),
      left_out: bundle.left.map((t) => ({ doc_id: t.doc_id, words: t.words, score: Number(t.score.toFixed(4)) })),
    }, null, 2) + LF);
  } else {
    console.log(`${taskId} / ${framework} / ${variant}   retriever ${RULE.name}@${RETRIEVER}  corpus@${corpus.version}`);
    console.log(`budget ${budget} word(s), used ${bundle.used}`);
    for (const t of bundle.taken) {
      console.log(`  ${t.score.toFixed(4).padStart(8)}  ${String(t.words).padStart(5)}w  ${t.standing.padEnd(10)} ${t.doc_id}`);
    }
    if (bundle.left.length) {
      console.log(`left out (${bundle.left.length}):`);
      for (const t of bundle.left.slice(0, 4)) {
        console.log(`  ${t.score.toFixed(4).padStart(8)}  ${String(t.words).padStart(5)}w  ${t.doc_id}`);
      }
    }
  }
}
