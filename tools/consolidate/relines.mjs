#!/usr/bin/env node
// Replace lines of a file by their prefix — the working tool of step 1
// (docs/AOI-spec-1.0-draft.md, audit §276).
//
//   node tools/consolidate/relines.mjs <target.md> <patch.txt>
//
// Patch format:
//   @@@ <prefix of the one line to replace>
//   <replacement line(s)>        (none: the line is deleted)
//   @@@ <next prefix>
//   ...
// Each prefix must match the start of exactly one line of the target, so a
// paragraph of 0.9 — one line in that file — is addressed by its opening words
// and never by a line number that moves as sections change length.

import { readFileSync, writeFileSync } from 'node:fs';
import { guardArgs } from '../lib/cli.mjs';

guardArgs(import.meta.url, { positionals: 2 });

const LF = '\n';
const [target, patchFile] = process.argv.slice(2);
if (!target || !patchFile) {
  console.error('usage: node tools/consolidate/relines.mjs <target.md> <patch.txt>');
  process.exit(2);
}
let lines = readFileSync(target, 'utf8').split('\r\n').join(LF).split(LF);
const patch = readFileSync(patchFile, 'utf8').split('\r\n').join(LF).split(LF);
const hunks = [];
for (const l of patch) {
  if (l.startsWith('@@@ ')) hunks.push({ prefix: l.slice(4), repl: [] });
  else if (hunks.length) hunks[hunks.length - 1].repl.push(l);
}
for (const h of hunks) {
  while (h.repl.length && h.repl[h.repl.length - 1] === '') h.repl.pop();
  const hits = lines.map((l, i) => (l.startsWith(h.prefix) ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) {
    console.error(`prefix matches ${hits.length} lines: ${h.prefix}`);
    process.exit(1);
  }
  const i = hits[0];
  lines = [...lines.slice(0, i), ...h.repl, ...lines.slice(i + 1)];
  console.log(`replaced line ${i + 1} (${h.prefix.slice(0, 50)}) with ${h.repl.length} line(s)`);
}
writeFileSync(target, lines.join(LF));
