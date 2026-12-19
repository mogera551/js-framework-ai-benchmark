#!/usr/bin/env node
// Run §3.5's machine verification over the C-mix document set.
//
//   node tools/check-c-mix.mjs [corpus/c-mix.json]
//
// §3.5 asks for "a generic entry-point document set truncated to τ_mix
// (registry §6.4), machine-verified to contain none of the trap-target norms,
// frozen and published per version". This is that verification.
//
// TWO THINGS ABOUT IT ARE EASY TO GET WRONG AND §3.5 STATES BOTH.
//
//   IT IS TAKEN AGAINST A UNION. "the verification is re-run after Stage 4
//   entry's re-selection and is taken against a union rather than one
//   framework's targets ... under the fallback below C-mix runs for every
//   framework of the panel, so the set has to contain none of the trap-target
//   norms of ANY framework it will be run against." So the target set here is
//   the union over the panel of catalog/trap-selection.json's selections, and a
//   verification against one framework's would pass a set that carries another
//   framework's target.
//
//   IT IS RE-RUN. "either of §5.2-I's catalog acceptance checks ... re-runs or
//   re-fills the trap selection before any scored run (§4.1, §12) ... so on
//   either route a norm not trapped at Stage 3 can be trapped at Stage 4 entry
//   and a set verified once at freeze time would carry it." Which makes this a
//   tool and not a one-off: it reads the selection as it stands, so a
//   re-selection makes it answer differently without being edited.
//
// WHAT "CONTAINS A NORM" MEANS HERE, AND WHY THE BOUND RUNS THIS WAY. Whether a
// document states a norm is a reading. This bounds it from above on phrases: a
// document sharing a two-word sequence with a trap-target norm's own words is
// REFUSED, whether or not it was stating the norm. That is the strict
// direction, and it is the right one for this check — §3.5's set exists to be
// generic, so a false refusal costs a sentence rewritten and a false acceptance
// costs a contaminated condition. tools/measure-gold.mjs runs the same
// arithmetic in the other direction and says why single words could not carry
// it.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { positionals: [0, 1] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const path = process.argv[2] ?? join(ROOT, 'corpus', 'c-mix.json');

if (!existsSync(path)) { console.error(`no ${path}`); process.exit(2); }
const set = JSON.parse(readFileSync(path, 'utf8'));
const admission = JSON.parse(readFileSync(join(ROOT, 'catalog', 'admission.json'), 'utf8'));
const selection = JSON.parse(readFileSync(join(ROOT, 'catalog', 'trap-selection.json'), 'utf8'));
const byNorm = Object.fromEntries((admission.candidates ?? []).map((c) => [c.id, c]));

const problems = [];
const fail = (rule, detail) => problems.push({ rule, detail });

const terms = (t) => (t.toLowerCase().match(/[a-z0-9]+/g) ?? []);
function bigrams(text) {
  const w = terms(text);
  const out = new Set();
  for (let i = 0; i + 1 < w.length; i++) out.add(`${w[i]} ${w[i + 1]}`);
  return out;
}

// ---- the union, over the panel --------------------------------------------------

const targets = new Set();
const perFramework = {};
for (const [fw, row] of Object.entries(selection.by_framework ?? {})) {
  const mine = (row.selection ?? []).map((s) => s.norm);
  perFramework[fw] = mine;
  for (const n of mine) targets.add(n);
}
if (targets.size === 0) {
  fail('§3.5 the verification is taken against the trap-target norms', 'the trap selection names none');
}

// ---- structure -------------------------------------------------------------------

const docs = set.documents ?? [];
if (docs.length === 0) fail('§3.5 the C-mix set holds documents', 'none');
const seen = new Set();
for (const d of docs) {
  if (!d.id) fail('every C-mix document has an id', JSON.stringify(d).slice(0, 100));
  else if (seen.has(d.id)) fail('a C-mix id names one document', `${d.id} appears twice`);
  else seen.add(d.id);
  if (typeof d.text !== 'string' || d.text.trim() === '') fail('every C-mix document has text', d.id ?? '?');
}
if (!set.concatenation_order) {
  fail('§3.1 the order documents are concatenated in is declared', 'no concatenation_order');
}

// THE VARIANT IS FROZEN WITH THE SET (§3.5's Execution clause, audit §239):
// "one paraphrase variant per task — the variant carrying the smallest
// published variant ID, frozen and published with the C-mix document set".
// The file names one variant, so it has to be the smallest published ID of
// EVERY task C-mix runs — the Generation tasks and the selected Trap tasks —
// and a task whose smallest differed would need a per-task map this file does
// not carry. IDs are ordered by their number (v2 before v10), not as strings.
const TASKS_DIR = process.env.AOI_TASKS_DIR || join(ROOT, 'tasks');
const variantNumber = (id) => Number((/^v(\d+)$/.exec(id) ?? [])[1] ?? NaN);
const cmixTasks = existsSync(TASKS_DIR) ? readdirSync(TASKS_DIR)
  .filter((id) => existsSync(join(TASKS_DIR, id, 'task.json')))
  .filter((id) => {
    const m = JSON.parse(readFileSync(join(TASKS_DIR, id, 'task.json'), 'utf8'));
    return m.type === 'Generation' || (m.type === 'Trap' && m.selected === true);
  })
  .sort() : [];
if (typeof set.variant !== 'string' || !set.variant) {
  fail('§3.5 the C-mix variant is frozen with the set', 'no variant');
} else {
  for (const id of cmixTasks) {
    const dir = join(TASKS_DIR, id, 'variants');
    const ids = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)).filter((v) => Number.isFinite(variantNumber(v))) : [];
    const smallest = ids.sort((a, b) => variantNumber(a) - variantNumber(b))[0];
    if (smallest !== set.variant) {
      fail('§3.5 the C-mix variant is the smallest published variant ID of every task C-mix runs',
        `${id} publishes ${ids.join(', ') || 'no variant'}, so its smallest is ${smallest ?? 'none'}, and the set freezes ${set.variant}`);
    }
  }
}

// τ_mix is a token budget and §6.4's tokenizer is not carried here. A file that
// pre-truncated with a word count would be publishing a token budget it had
// measured in the wrong unit — the same error tools/build-corpus.mjs refuses by
// reporting words and saying so.
if (JSON.stringify(set).includes('"tau_mix"') || JSON.stringify(set).includes('"τ_mix"')) {
  fail('§6.4 τ_mix is the registry s and the truncation is the harness s',
    'the C-mix file carries a τ_mix value');
}

// ---- the verification --------------------------------------------------------------

const hits = [];
for (const norm of [...targets].sort()) {
  const c = byNorm[norm];
  if (!c) { fail('§4.3 a trap-target norm is one the catalog admits', `${norm} is not in the catalog`); continue; }
  const words = [c.theme ?? '', c.observed ?? ''].join(' ').trim();
  const wanted = bigrams(words);
  for (const d of docs) {
    const mine = bigrams(d.text);
    const shared = [...wanted].filter((b) => mine.has(b));
    if (shared.length) hits.push({ norm, doc: d.id, shared });
  }
}

for (const h of hits) {
  fail('§3.5 the C-mix set contains none of the trap-target norms',
    `${h.doc} shares "${h.shared.join('", "')}" with ${h.norm}`);
}

// ---- report ------------------------------------------------------------------------

const frameworks = Object.keys(perFramework);
const union = [...targets].sort();
console.log(`${docs.length} document(s), ${docs.reduce((n, d) => n + terms(d.text).length, 0)} word(s)`);
console.log(`variant ${set.variant ?? "(none)"}, frozen with the set — checked as the smallest published ID of ${cmixTasks.length} task(s) C-mix runs`);
console.log(`verified against the UNION over ${frameworks.length} framework(s): ${union.length} trap-target norm(s)`);
for (const fw of frameworks) {
  const mine = perFramework[fw];
  const extra = mine.filter((n) => !union.includes(n));
  console.log(`  ${fw.padEnd(8)} ${mine.length} target(s)${extra.length ? ` (${extra.length} outside the union — impossible, and a bug if seen)` : ''}`);
}
if (frameworks.length && union.length === (perFramework[frameworks[0]] ?? []).length) {
  console.log(`  the panel selects the same norms in every cell, so the union is one framework's set —`);
  console.log('  which is true of THIS selection and not of the rule. §3.5 asks for the union because a');
  console.log('  re-selection at Stage 4 entry can make them differ, and a check written against one');
  console.log('  framework would pass a set carrying another s target the day they do.');
}
console.log(`${LF}${hits.length} contamination(s) found`);

if (problems.length) {
  console.log(`${LF}FAIL  ${problems.length} problem(s)`);
  for (const p of problems) console.log(`  ${p.rule} — ${p.detail}`);
  process.exit(1);
}
console.log(`${LF}OK   the C-mix set carries none of the trap-target norms of any framework on the panel`);
process.exit(0);
