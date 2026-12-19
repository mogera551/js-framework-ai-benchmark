#!/usr/bin/env node
// Copy what corpus/gold-sets.json holds for a task into that task's manifest.
//
//   node tools/record-gold-sets.mjs [<task-id> ...]
//
// §4.5-f's (f) is a deliverable and "this task ships its gold document set" is
// a claim about doc_ids in the sealed corpus. The sets live in one derived
// file, corpus/gold-sets.json, and a manifest that said "shipped" beside it
// with nothing joining them is the shape this repository keeps finding — a
// claim next to the thing that would have checked it. So the block a manifest
// carries is written FROM the sets, by this tool, and names the corpus version
// the sets were derived against; tools/check-tasks.mjs can then hold the block
// to the file, and the file to the corpus.
//
// This is tools/record-pair-measurement.mjs for gold sets, and it exists for
// the same reason. A task the sets file holds no set for is left as it is:
// "deferred" is a state a later stage owes and "shipped" is not a state this
// tool invents.

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { positionals: [0, Infinity] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const TASKS = join(ROOT, 'tasks');
const gold = JSON.parse(readFileSync(join(ROOT, 'corpus', 'gold-sets.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(ROOT, 'corpus', 'manifest.json'), 'utf8'));
if (gold.corpus?.version !== manifest.version) {
  console.error(`corpus/gold-sets.json was derived against corpus@${gold.corpus?.version} and the corpus is corpus@${manifest.version} — run tools/build-gold-sets.mjs first`);
  process.exit(1);
}

const wanted = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const all = readdirSync(TASKS).filter((d) => statSync(join(TASKS, d)).isDirectory()).sort();
const ids = wanted.length ? wanted : all;

let written = 0;
let left = 0;
for (const id of ids) {
  const mp = join(TASKS, id, 'task.json');
  if (!existsSync(mp)) { console.error(`${id}: no task.json`); process.exit(1); }
  const sets = (gold.sets ?? []).filter((s) => s.task === id);
  const ex = (gold.exempt ?? []).find((e) => e.task === id);
  if (sets.length === 0 && !ex) { left += 1; continue; }
  const raw = readFileSync(mp, 'utf8');
  const m = JSON.parse(raw);
  if (sets.length === 0) {
    // EXEMPT, ON THE FILE'S GROUND. §4.5-f defines a gold set over the norm a
    // task turns on; a task on neither basis has none by definition, and the
    // block says so in the words the sets file gives, naming the corpus the
    // decision was taken against.
    m.ships ??= {};
    m.ships.f = {
      state: 'exempt',
      why: ex.why,
      where: 'corpus/gold-sets.json',
      corpus_version: gold.corpus.version,
      recorded_by: 'tools/record-gold-sets.mjs',
    };
    const crlfX = raw.includes(String.fromCharCode(13, 10));
    let textX = JSON.stringify(m, null, 2) + LF;
    if (crlfX) textX = textX.split(LF).join(String.fromCharCode(13, 10));
    writeFileSync(mp, textX);
    written += 1;
    console.log(`${id}: (f) exempt — ${ex.type} task on neither basis`);
    continue;
  }
  const byFramework = {};
  for (const s of sets) {
    byFramework[s.framework] = {
      version_tag: s.version_tag,
      doc_ids: s.doc_ids,
      superseded_doc_ids: s.superseded_doc_ids ?? [],
      ...(s.basis === 'api-form' ? { current_form: s.current_form, previous_form: s.previous_form } : {}),
      ...(s.none ? { none: true, why: s.why } : {}),
    };
  }
  const filled = sets.filter((s) => s.doc_ids.length > 0).length;
  m.ships ??= {};
  const basis = sets[0].basis ?? 'norm';
  m.ships.f = {
    state: 'shipped',
    why: `corpus/gold-sets.json holds a set for this task on every framework of the panel — ${filled} of ${sets.length} filled, on the ${basis} basis, derived from corpus/gold-readings.json against corpus@${gold.corpus.version} by tools/build-gold-sets.mjs; an empty set is a framework whose documentation states the norm nowhere, and says so.`,
    where: 'corpus/gold-sets.json',
    basis,
    ...(basis === 'norm' ? { norm: sets[0].norm, named_by: sets[0].named_by } : {}),
    corpus_version: gold.corpus.version,
    recorded_by: 'tools/record-gold-sets.mjs',
    frameworks: byFramework,
  };
  const crlf = raw.includes(String.fromCharCode(13, 10));
  let text = JSON.stringify(m, null, 2) + LF;
  if (crlf) text = text.split(LF).join(String.fromCharCode(13, 10));
  writeFileSync(mp, text);
  written += 1;
  console.log(`${id}: (f) shipped — ${filled}/${sets.length} framework(s) filled`);
}
console.log(`${written} manifest(s) written, ${left} left as they were (no set in corpus/gold-sets.json)`);
