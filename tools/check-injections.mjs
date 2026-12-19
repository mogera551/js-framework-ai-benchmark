#!/usr/bin/env node
// Check an injection record set against the conditions §4.4 states that a JSON
// Schema cannot: relations between two properties of the same record, and
// relations between records.
//
//   node tools/validate-trace.mjs --schema schema/aoi-injections-0.6.schema.json <injections.json>
//   node tools/check-injections.mjs <injections.json>
//
// Exit status: 0 when every condition holds, 1 when any fails, 2 on usage error.

import { readFileSync } from 'node:fs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { positionals: 1 });

const file = process.argv[2];
if (!file) {
  console.error('usage: node tools/check-injections.mjs <injections.json>');
  process.exit(2);
}

const doc = JSON.parse(readFileSync(file, 'utf8'));
const problems = [];
const fail = (rule, detail) => problems.push(`${rule}: ${detail}`);

const list = doc.injections || [];

// A span runs forward.
for (const inj of list) {
  if (inj.line_end < inj.line_start) {
    fail('§4.4 the span runs forward', `${inj.inject_id} has ${inj.line_start}..${inj.line_end}`);
  }
}

// §2.2: the harness emits exactly one inject.localized per injected error, so
// the ids that carry the verdict have to be distinct.
{
  const seen = new Set(), dupes = new Set();
  for (const inj of list) (seen.has(inj.inject_id) ? dupes : seen).add(inj.inject_id);
  if (dupes.size) fail('§2.2 one verdict per injected error', `duplicate inject_id ${[...dupes].join(', ')}`);
}

// §4.4 localizes an injection from a hunk intersecting its span, so two spans
// that overlap in one file cannot be told apart by the predicate: one edit
// localizes both. The document allows the predicate to be coarse - a wholesale
// rewrite localizes everything in the file - but overlapping spans make two
// records indistinguishable by construction rather than by what the agent did.
{
  const byFile = new Map();
  for (const inj of list) {
    if (!byFile.has(inj.file)) byFile.set(inj.file, []);
    byFile.get(inj.file).push(inj);
  }
  for (const [f, group] of byFile) {
    const sorted = [...group].sort((a, b) => a.line_start - b.line_start);
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1], cur = sorted[i];
      if (cur.line_start <= prev.line_end) {
        fail('§4.4 spans in one file are disjoint',
          `${prev.inject_id} (${prev.line_start}..${prev.line_end}) and ${cur.inject_id} (${cur.line_start}..${cur.line_end}) overlap in ${f}, so one hunk localizes both`);
      }
    }
  }
}

if (problems.length) {
  console.log(`FAIL ${file}  (${problems.length})`);
  for (const p of problems) console.log(`  ${p}`);
  process.exit(1);
}
const files = new Set(list.map((i) => i.file)).size;
console.log(`OK   ${file}  — ${list.length} injections across ${files} file(s), task ${doc.task.id}@${doc.task.version}`);
