#!/usr/bin/env node
// Put split sections into the three files — step 1 of
// docs/AOI-spec-1.0-draft.md (audit §276, §279).
//
//   node tools/consolidate/land.mjs <workdir> <label> [...]     e.g. wave1 7.2 10
//
// <workdir>/<label>/ holds new.md (the normative text, opening with 0.9's
// heading), and optionally rationale.md and editing.md, each opening with the
// same heading. The normative section is replaced; a rationale or editing entry
// is inserted in 0.9's order, or replaced where the section already has one. An
// entry that holds only its heading adds nothing. Run check-consolidation after.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sections } from '../check-consolidation.mjs';
import { guardArgs } from '../lib/cli.mjs';

guardArgs(import.meta.url, { positionals: [2, Infinity] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DOC = (n) => join(ROOT, 'docs', `AOI-spec-0.9${n}.md`);
const rd = (p) => readFileSync(p, 'utf8').split('\r\n').join('\n');
const [dir, ...labels] = process.argv.slice(2);
if (!dir || !labels.length) {
  console.error('usage: node tools/consolidate/land.mjs <workdir> <label> [...]');
  process.exit(2);
}
const stop = (why) => { console.error(`NOT LANDED: ${why}`); process.exit(1); };
const order = sections(rd(DOC(''))).map((s) => s.heading);
const old = new Map(sections(rd(DOC(''))).map((s) => [s.heading, s.body]));

const files = {
  new: { path: DOC('-consolidated'), secs: sections(rd(DOC('-consolidated'))) },
  rationale: { path: DOC('-rationale'), secs: sections(rd(DOC('-rationale'))) },
  editing: { path: DOC('-editing'), secs: sections(rd(DOC('-editing'))) },
};
for (const label of labels) {
  const heading = order.find((h) => new RegExp(`^#{2,3} ${label.replace('.', '\\.')}[ .]`).test(h));
  if (!heading) stop(`0.9 has no section ${label}`);
  for (const [kind, f] of Object.entries(files)) {
    const p = join(dir, label, `${kind}.md`);
    if (!existsSync(p)) { if (kind === 'new') stop(`${p} is missing`); continue; }
    const text = rd(p).replace(/^﻿/, '');
    if (text.split('\n')[0] !== heading) stop(`${p} does not open with "${heading}"`);
    if (text.split('\n').slice(1).some((l) => /^#{1,3} /.test(l))) stop(`${p} holds a second heading`);
    if (kind === 'new') {
      // the section ends as 0.9's does: the same blank line or rule before the next
      const tail = /(\n+(?:---\n+)?)$/.exec(old.get(heading) + '\n')[1];
      const body = text.replace(/\s*(?:\n---)?\s*$/, '') + tail;
      const i = f.secs.findIndex((s) => s.heading === heading);
      f.secs[i] = { heading, body: body.replace(/\n$/, '') };
      console.log(`${heading}: normative ${(Buffer.byteLength(body) / 1024).toFixed(1)} KB`);
      continue;
    }
    if (!text.split('\n').slice(1).join('').trim()) continue;
    const body = `${text.trimEnd()}\n`;
    const at = f.secs.findIndex((s) => s.heading === heading);
    if (at >= 0) f.secs[at] = { heading, body };
    else {
      // after the last entry whose heading comes earlier in 0.9
      let k = f.secs.length;
      for (let i = 0; i < f.secs.length; i++) {
        const o = order.indexOf(f.secs[i].heading);
        if (o > order.indexOf(heading)) { k = i; break; }
      }
      f.secs.splice(k, 0, { heading, body });
    }
    console.log(`${heading}: ${kind} ${(Buffer.byteLength(body) / 1024).toFixed(1)} KB`);
  }
}
for (const f of Object.values(files)) {
  // sections() opens with an entry for the text before the first heading, empty here
  const parts = f.secs.map((s) => s.body);
  if (parts[0] === '') parts.shift();
  writeFileSync(f.path, `${parts.join('\n').replace(/^\n+|\n+$/g, '')}\n`);
}
