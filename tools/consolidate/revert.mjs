#!/usr/bin/env node
// Put 0.9's text back for named sections of the consolidated file — step 1
// (docs/AOI-spec-1.0-draft.md, audit §276). Used when a section is to be redone
// from 0.9 rather than from an earlier attempt.
//
//   node tools/consolidate/revert.mjs <heading substring> [...]
//
// The rationale file is not touched: remove a reverted section's entry there by
// hand, or check-consolidation will count the section as consolidated.

import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sections } from '../check-consolidation.mjs';
import { guardArgs } from '../lib/cli.mjs';

guardArgs(import.meta.url, { positionals: [1, Infinity] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const rd = (p) => readFileSync(join(ROOT, p), 'utf8').split('\r\n').join('\n');
const a = sections(rd('docs/AOI-spec-0.9.md'));
const b = sections(rd('docs/AOI-spec-0.9-consolidated.md'));
for (const w of process.argv.slice(2)) {
  const i = a.findIndex((s) => s.heading.includes(w));
  if (i < 0 || b[i].heading !== a[i].heading) {
    console.error(`no section ${w}`);
    process.exit(1);
  }
  b[i] = { ...b[i], body: a[i].body };
  console.log(`reverted ${a[i].heading}`);
}
// sections() keeps the text before the first heading as its own entry and each
// heading line inside its body, so the bodies joined with LF are the file.
writeFileSync(join(ROOT, 'docs', 'AOI-spec-0.9-consolidated.md'), b.map((s) => s.body).join('\n'));
