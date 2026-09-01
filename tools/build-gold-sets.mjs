#!/usr/bin/env node
// Derive corpus/gold-sets.json from corpus/gold-readings.json and the sealed
// corpus, refusing a reading the corpus does not bear out.
//
//   node tools/build-gold-sets.mjs [--out corpus/gold-sets.json]
//
// §4.5-f: a gold document set is "the doc_ids in the sealed corpus that state
// the norm the task turns on, together with the version_tag that counts as
// current". Whether a document STATES a norm is a reading, and a reading is a
// judgment — so corpus/gold-readings.json records, per norm and framework, the
// page read and the SENTENCE it was read in. This tool holds each reading to
// the corpus: the page must be a document of the sealed corpus at the current
// standing, and the sentence must be in it, byte for byte after whitespace is
// collapsed. A reading that fails either is refused, and the file is not
// written — because a gold set naming a page that does not say the thing is a
// gold set the retriever would be graded against for nothing.
//
// WHAT A SET IS, AND FOR WHOM. The norm a task turns on is the one its
// manifest names as targets_norm — the trap tasks of §4.3 name one each. A
// set is per task AND per framework, since the pages that state a norm are the
// framework's own; the version_tag is the framework's frozen version. A task
// whose manifest names no norm gets no set here, and that state is recorded
// beside the sets rather than filled by a guess.
//
// THE SUPERSEDED COUNTERPART IS RECORDED AND IS NOT THE SET. §3.4 wants the
// corpus to carry the old version beside the current one, and §5.2-T's
// version-mixing rate is decided against the version_tag a task's gold set
// carries. So each set also names the page at the superseded standing that
// corresponds to a gold page — the same path where the documentation kept its
// layout, a path the reading names where it did not — as the stale neighbour a
// mixed-version run would open. Nothing here claims that neighbour STATES the
// norm; it is the page a reader of the old version would have read instead.

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const outPath = flag('--out', join(ROOT, 'corpus', 'gold-sets.json'));

const manifest = JSON.parse(readFileSync(join(ROOT, 'corpus', 'manifest.json'), 'utf8'));
const readings = JSON.parse(readFileSync(join(ROOT, 'corpus', 'gold-readings.json'), 'utf8'));
const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
const FRAMEWORKS = (panel.proposed ?? []).map((f) => f.framework);
const CURRENT = Object.fromEntries((panel.proposed ?? []).map((f) => [f.framework, `${f.framework}@${f.version}`]));

const docs = manifest.documents ?? [];
const byId = new Map(docs.map((d) => [d.doc_id, d]));
/** The document of a framework at a standing whose repository path is `path`. */
const find = (framework, standing, path) => docs.find((d) => d.framework === framework && d.standing === standing && d.source === 'repository' && d.path === path);

const collapse = (s) => s.replace(/\s+/g, ' ').trim();
const textOf = (d) => {
  const p = join(ROOT, 'corpus', d.text);
  if (!existsSync(p)) throw new Error(`${d.doc_id}: not on disk — run tools/build-corpus.mjs`);
  return readFileSync(p, 'utf8');
};

const problems = [];
const refuse = (what) => problems.push(what);

/** Hold one cited sentence to the corpus; return the document it is in. */
function cite(framework, c, where) {
  const d = find(framework, 'current', c.doc);
  if (!d) { refuse(`${where}: ${c.doc} is not a current-standing document of ${framework} in the sealed corpus`); return null; }
  const text = collapse(textOf(d));
  if (!text.includes(collapse(c.sentence))) { refuse(`${where}: the sentence is not in ${d.doc_id} — "${c.sentence.slice(0, 60)}"`); return null; }
  return d;
}

const norms = [];
for (const r of readings.readings ?? []) {
  const where = `${r.norm} / ${r.framework}`;
  if (!FRAMEWORKS.includes(r.framework)) { refuse(`${where}: ${r.framework} is not on the panel`); continue; }
  if (r.none) {
    // An empty reading is held to the corpus too: the nearest page it names
    // must exist and say what the reading says it says, or the emptiness is
    // an assertion about a page nobody looked at.
    const near = r.nearest ? cite(r.framework, r.nearest, `${where} (nearest)`) : null;
    norms.push({
      norm: r.norm, framework: r.framework, version_tag: CURRENT[r.framework],
      doc_ids: [], evidence: [],
      none: true, why: r.why ?? null, searched: r.searched ?? [],
      nearest: near ? { doc_id: near.doc_id, line: r.nearest.line, sentence: r.nearest.sentence } : null,
      superseded_doc_ids: [],
    });
    continue;
  }
  const cited = [{ doc: r.doc, line: r.line, sentence: r.sentence }, ...(r.also ?? [])];
  const evidence = [];
  const ids = [];
  for (const c of cited) {
    const d = cite(r.framework, c, where);
    if (!d) continue;
    evidence.push({ doc_id: d.doc_id, line: c.line, sentence: c.sentence });
    if (!ids.includes(d.doc_id)) ids.push(d.doc_id);
  }
  // The stale neighbour: the same path at the superseded standing, or the
  // path the reading names where the old documentation was laid out otherwise.
  const superseded = [];
  for (const c of cited) {
    const path = c.superseded ?? r.superseded ?? c.doc;
    const s = find(r.framework, 'superseded', path);
    if (s && !superseded.includes(s.doc_id)) superseded.push(s.doc_id);
  }
  norms.push({
    norm: r.norm, framework: r.framework, version_tag: CURRENT[r.framework],
    kind: r.kind ?? null, doc_ids: ids, evidence, superseded_doc_ids: superseded,
  });
}

// Every (norm, framework) the catalog holds has to be read, one way or the other.
const classification = JSON.parse(readFileSync(join(ROOT, 'catalog', 'classification.json'), 'utf8'));
const core = [...new Set((classification.measured ?? []).map((r) => r.norm_id))].sort();
for (const n of core) for (const fw of FRAMEWORKS) {
  if (!norms.some((x) => x.norm === n && x.framework === fw)) refuse(`${n} / ${fw}: no reading, empty or otherwise`);
}
for (const x of norms) if (!core.includes(x.norm)) refuse(`${x.norm}: read, but not a core norm of the catalog`);

if (problems.length) {
  console.error(`REFUSED — ${problems.length} reading(s) the corpus does not bear out:`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}

// ---- the sets, per task and framework -----------------------------------------------
const TASKS = join(ROOT, 'tasks');
const sets = [];
const without = [];
for (const id of readdirSync(TASKS).filter((d) => statSync(join(TASKS, d)).isDirectory()).sort()) {
  const mp = join(TASKS, id, 'task.json');
  if (!existsSync(mp)) continue;
  const m = JSON.parse(readFileSync(mp, 'utf8'));
  const norm = m.targets_norm;
  if (!norm) { without.push({ task: id, type: m.type }); continue; }
  for (const fw of FRAMEWORKS) {
    const x = norms.find((y) => y.norm === norm && y.framework === fw);
    sets.push({
      task: id, norm, framework: fw, version_tag: x.version_tag,
      doc_ids: x.doc_ids, superseded_doc_ids: x.superseded_doc_ids,
      ...(x.none ? { none: true, why: x.why } : {}),
    });
  }
}

const filled = sets.filter((s) => s.doc_ids.length > 0).length;
const out = {
  schema: 'aoi-gold-sets/0.6',
  _what: "§4.5-f's gold document sets: for each task that names the norm it turns on, and for each framework of the panel, the doc_ids of the sealed corpus at the CURRENT standing that state that norm, with the version_tag that counts as current. Derived by tools/build-gold-sets.mjs from corpus/gold-readings.json, where the sentence each set rests on is recorded, and held to the corpus on the way: a reading whose page is not in the corpus or whose sentence is not on the page is refused.",
  _built_not_written: 'tools/build-gold-sets.mjs writes this from corpus/gold-readings.json and corpus/manifest.json. The readings are authored; this file is derived, and editing it by hand puts a doc_id in a second place.',
  _the_unit: 'A set is per task and per framework. The norm is the one the task manifest names as targets_norm; the pages are the framework s own; the version_tag is the panel s frozen version of that framework.',
  _empty_sets_are_measured: 'A set with no doc_ids is a framework whose documentation, at the pinned commit, states the norm nowhere the reader could find — the reading says what was searched and names the nearest page. It is a state of that documentation and not a gap in the authoring, and it is a statement a page that did state the norm would refute.',
  _superseded_doc_ids: 'the page at the superseded standing that corresponds to a gold page — the stale neighbour §5.2-T s version-mixing reads a run against. Recorded, and not claimed to state the norm.',
  _tasks_without_a_set: without.length
    ? `${without.length} task(s) name no norm in their manifest (targets_norm) and get no set here: the framework-independent code-producing tasks of §4.5-d. What norm such a task turns on is not something this file guesses.`
    : 'every task names a norm',
  corpus: { version: manifest.version, documents: docs.length },
  readings: 'corpus/gold-readings.json',
  measured_by: 'tools/measure-gold.mjs',
  measurement: 'corpus/gold-reachability.json',
  norms_read: norms.length,
  norms_stated_somewhere: norms.filter((x) => x.doc_ids.length > 0).length,
  norms_stated_nowhere: norms.filter((x) => x.none).length,
  sets_count: sets.length,
  sets_filled: filled,
  tasks_without_a_set: without,
  norms,
  sets,
};

writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);
console.log(`corpus@${manifest.version}  ${norms.length} reading(s): ${out.norms_stated_somewhere} state the norm somewhere, ${out.norms_stated_nowhere} nowhere`);
console.log(`${sets.length} set(s) over ${new Set(sets.map((s) => s.task)).size} task(s) x ${FRAMEWORKS.length} framework(s); ${filled} filled, ${sets.length - filled} empty`);
console.log(`${without.length} task(s) name no norm and get no set: ${without.map((w) => w.task).join(', ')}`);
console.log(`wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(corpus\/)/, '$1')}`);
