#!/usr/bin/env node
// List what OTHER sections of 0.9 name inside a section — step 1's pointer check
// (docs/AOI-spec-1.0-draft.md, audit §276).
//
//   node tools/consolidate/pointers.mjs <label> [...]      e.g. 7.4 3.1 0.3
//
// Every "§<label>'s <phrase>" outside the section itself is listed, the phrase
// cut at the first punctuation, with the sections that use it. What a phrase
// points at stays in the normative text: §0.4's registry-value list names
// "§7.4's interval coarseness disclosure", and §6.4 prices the B knots "at §6.3's
// stated price", so those clauses are rules however much they read as reasons.
// The list is noisy — fragments, and pointers from history sentences — and is
// read, not counted.

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sections } from '../check-consolidation.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const labels = process.argv.slice(2);
if (!labels.length) {
  console.error('usage: node tools/consolidate/pointers.mjs <label> [...]');
  process.exit(2);
}
const text = readFileSync(join(ROOT, 'docs', 'AOI-spec-0.9.md'), 'utf8').split('\r\n').join('\n');
const secs = sections(text);
const esc = (s) => s.replace(/\./g, '\\.');
for (const label of labels) {
  const own = secs.find((s) => new RegExp(`^#{2,3} ${esc(label)}[ .]`).test(s.heading));
  const re = new RegExp(`§${esc(label)}(?:-[A-Za-z0-9]+)?'s\\s+([^.;:,()—]{3,90})`, 'g');
  const found = new Map();
  for (const s of secs) {
    if (s === own) continue;
    for (const m of s.body.matchAll(re)) {
      const phrase = m[1].replace(/\*\*/g, '').trim().split(/\s+/).slice(0, 9).join(' ');
      const key = phrase.toLowerCase();
      if (!found.has(key)) found.set(key, { phrase, from: new Set() });
      found.get(key).from.add(s.heading.replace(/^#+\s*/, '').slice(0, 24));
    }
  }
  console.log(`== §${label}: ${found.size} named phrase(s)`);
  for (const { phrase, from } of found.values()) console.log(`  "${phrase}"  <- ${[...from].join(' | ')}`);

  // Citations of a reason do not always take the possessive: "for the reason §3.6
  // and §5.2-I both give", "the inversion §3.1's removal exists to close", "the two
  // running the degeneracy in opposite directions, which §6.3 states". Every
  // mention of the section that has such a word near it is listed with its
  // context (audit §276: three cited reasons had gone to the rationale file
  // because only the possessive form was listed).
  const mention = new RegExp(`§${esc(label)}(?![.\\d])(?:-[A-Za-z0-9]+)?`, 'g');
  const CITE = /\b(reason|ground|grounds|states|stated|gives|give|given|price|disclos\w*|exists to|argues|argument|why|prevent\w*|close|closes|closure)\b/i;
  const cited = [];
  for (const s of secs) {
    if (s === own) continue;
    for (const m of s.body.matchAll(mention)) {
      const before = s.body.slice(Math.max(0, m.index - 110), m.index);
      const after = s.body.slice(m.index, m.index + 110);
      if (!CITE.test(before.slice(-60) + after)) continue;
      cited.push(`  [${s.heading.replace(/^#+\s*/, '').slice(0, 20)}] …${(before + after).replace(/\s+/g, ' ').replace(/\*\*/g, '')}…`);
    }
  }
  console.log(`   mentions of §${label} near a citing word: ${cited.length}`);
  for (const c of cited) console.log(c);
}
