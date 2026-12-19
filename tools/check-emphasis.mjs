#!/usr/bin/env node
// Find asterisk runs that will render as literal asterisks instead of as
// emphasis, and bold spans left open at the end of a line.
//
//   node tools/check-emphasis.mjs <file.md> ...
//
// This is the criterion §5.1-2 of docs/consistency-audit.md registers. The rule
// it applies lives in tools/lib/emphasis.mjs, shared with the repair tool so
// that a repair is never judged by a different rule than the check — which is
// how a document gets "fixed" into a worse state.
//
// Exit status: 0 when nothing will render literally, 1 when something will,
// 2 on usage error.

import { readFileSync } from 'node:fs';
import { analyzeLine, forEachLiveLine } from './lib/emphasis.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { positionals: [1, Infinity] });

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('usage: node tools/check-emphasis.mjs <file.md> ...');
  process.exit(2);
}

let defects = 0;

for (const file of files) {
  forEachLiveLine(readFileSync(file, 'utf8'), (raw, idx) => {
    const { stranded, open } = analyzeLine(raw);

    for (const s of stranded) {
      defects += 1;
      console.log(
        `${file}:${idx + 1}:${s.at + 1}  a run of ${s.length} asterisks leaves ${s.left} that can neither open nor close` +
        ` (before ${JSON.stringify(s.prev)}, after ${JSON.stringify(s.next)})`,
      );
      console.log(`    ${raw.slice(Math.max(0, s.at - 40), s.at + 40)}`);
    }
    if (open.length > 0) {
      defects += 1;
      const at = open.map((o) => `col ${o.at + 1} (before ${JSON.stringify(o.prev)}, after ${JSON.stringify(o.next)})`);
      console.log(`${file}:${idx + 1}  ${open.length} bold span(s) left open at the end of the line — opened at ${at.join(', ')}`);
      console.log(`    ${raw.slice(0, 120)}`);
    }
  });
}

console.log(defects === 0 ? `\nno asterisk will render literally (${files.length} file(s))` : `\n${defects} defect(s)`);
process.exit(defects === 0 ? 0 : 1);
