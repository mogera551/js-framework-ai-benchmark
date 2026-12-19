#!/usr/bin/env node
// Cut the collation material for step 1's reviewer (docs/AOI-spec-1.0-draft.md,
// audit §276): for each section, 0.9's text, the normative restatement and the
// rationale entry, as NN-old.md / NN-new.md / NN-rationale.md, with INDEX.txt.
//
//   node tools/consolidate/extract-review.mjs <outdir> [heading substring ...]
//
// With no heading named, every section that differs from 0.9 or has a rationale
// entry is written. The reviewer is given these files and the rules, and not the
// writer's account of them.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sections } from '../check-consolidation.mjs';
import { guardArgs } from '../lib/cli.mjs';

guardArgs(import.meta.url, { positionals: [1, Infinity] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const [out, ...want] = process.argv.slice(2);
if (!out) {
  console.error('usage: node tools/consolidate/extract-review.mjs <outdir> [heading substring ...]');
  process.exit(2);
}
mkdirSync(out, { recursive: true });
const rd = (p) => readFileSync(join(ROOT, p), 'utf8').split('\r\n').join('\n');
const a = sections(rd('docs/AOI-spec-0.9.md'));
const b = sections(rd('docs/AOI-spec-0.9-consolidated.md'));
const ratPath = 'docs/AOI-spec-0.9-rationale.md';
const rat = existsSync(join(ROOT, ratPath)) ? sections(rd(ratPath)).filter((s) => s.heading !== '(before the first heading)') : [];
const ratTitle = rat[0];
const ratBy = new Map(rat.slice(1).map((s) => [s.heading, s.body]));
let n = 0;
const index = [];
for (let i = 0; i < a.length; i++) {
  const r = ratBy.get(a[i].heading) ?? '';
  const pick = want.length ? want.some((w) => a[i].heading.includes(w)) : a[i].body !== b[i].body || r;
  if (!pick) continue;
  n++;
  const k = String(n).padStart(2, '0');
  writeFileSync(join(out, `${k}-old.md`), a[i].body);
  writeFileSync(join(out, `${k}-new.md`), b[i].body);
  // the title block's reasons sit in the rationale file's own preamble
  writeFileSync(join(out, `${k}-rationale.md`), i === 1 && ratTitle ? ratTitle.body : r || '(no rationale entry for this section)\n');
  index.push(`${k}: ${a[i].heading}`);
}
writeFileSync(join(out, 'INDEX.txt'), index.join('\n') + '\n');
console.log(index.join('\n'));
