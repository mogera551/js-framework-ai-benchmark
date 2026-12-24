#!/usr/bin/env node
// Build 1.1's text from 1.0's and a record of every change — Step 3, 9 of
// docs/AOI-spec-1.1-draft.md (the user's decision, audit §313).
//
//   node tools/consolidate/build-1.1.mjs            build docs/AOI-spec-1.1.md and
//                                                   docs/AOI-spec-1.1-rationale.md
//   node tools/consolidate/build-1.1.mjs --check    fail if a file is not what the
//                                                   record builds
//   node tools/consolidate/build-1.1.mjs --dry      apply and report, write nothing
//   node tools/consolidate/build-1.1.mjs --open     list the items no change closes,
//                                                   with the changes that touch each
//   [--base f] [--rationale f] [--changes dir] [--ledger f] [--out f] [--out-rationale f]
//
// Exit status: 0 when it passes, 1 when a change is refused, 2 on usage error.
//
// WHY. As for 1.0 (build-1.0.mjs): 1.1 is 1.0 with a diff that can be reviewed, and a
// change that is not in the record cannot be in the text. 1.1 was adopted on 2026-12-25
// (audit §341) and is not edited, nor is 1.0: --check shows that it is still what the
// record makes.
//
// A CHANGE is build-1.0.mjs's — id, kind, settled, ground, edits or no_edit, applied by
// its build() with every refusal it makes, a moved §6.4 value among them — and the
// file docs/AOI-spec-1.1-changes/*.json, read in the order of the file names. Two
// fields are added:
//
//   items    the items of the draft's disposition the change bears on: an issue
//            ("#23"), a carried item ("carry-forward 20") or "instruments list"
//   closes   { item: "settled" | "carried" | "declined" } for each item the change
//            closes, in one of the three ways the draft's definition of done names.
//            "carried" needs `open`: what stays open for a later version. "declined"
//            gives its reason in `ground`. An item closes once.
//
// THE LEDGER is the draft's two disposition tables, "The issues" and "The carried
// items". An item none of whose changes closes it is open; --open lists it.
//
// A §6.4 ROW'S NAME CELL may move, by an edit marked "cell": "name" that reaches nothing
// else of the row: 1.1 measures, and what a row registers may change with it (N_idle's
// unit, audit §294). Its value cell stays under build-1.0.mjs's rule.
//
// WHAT IS REFUSED, beyond build-1.0.mjs's: an item the ledger does not have; an item
// closed twice, or in a way that is not one of the three; an item closed that the
// change does not list; "carried" without what stays open.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as build10, loadChanges } from './build-1.0.mjs';
import { guardArgs } from '../lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LF = '\n';
const rd = (p) => readFileSync(p, 'utf8').split('\r\n').join(LF);
export const DISPOSITIONS = ['settled', 'carried', 'declined'];

/** The items of the draft's disposition: its issues and its carried items. */
export function ledgerItems(draft) {
  const out = [];
  let table = null;
  for (const l of draft.split(LF)) {
    if (/^#{2,3} /.test(l)) { table = /^### The issues\b/.test(l) ? 'issues' : /^### The carried items\b/.test(l) ? 'carried' : null; continue; }
    if (!table) continue;
    const cell = (/^\| ([^|]+?) \|/.exec(l) ?? [])[1];
    if (!cell || /^(Issue|Item|-+)$/.test(cell)) continue;
    if (table === 'issues') {
      const m = /^#(\d+)\b/.exec(cell);
      if (m) out.push(`#${m[1]}`);
    } else if (/^\d+(, \d+)*$/.test(cell)) out.push(...cell.split(', ').map((n) => `carry-forward ${n}`));
    else if (/instruments list/i.test(cell)) out.push('instruments list');
  }
  return out;
}

/** Apply the changes and settle the ledger. Returns build-1.0's result with closed and open. */
export function build(base, changes, items, rationale = '') {
  const r = build10(base, changes, [], rationale, { names: true });
  const ledger = new Set(items);
  const closed = new Map();
  const touched = new Map();
  for (const c of changes) {
    const name = `${c.file ?? ''} ${c.id ?? '(no id)'}`.trim();
    const bad = (why) => r.problems.push(`${name}: ${why}`);
    const listed = c.items ?? [];
    if (!Array.isArray(listed)) { bad('items is not a list'); continue; }
    for (const i of listed) {
      if (!ledger.has(i)) bad(`the ledger has no item "${i}"`);
      touched.set(i, [...(touched.get(i) ?? []), c.id]);
    }
    for (const [i, how] of Object.entries(c.closes ?? {})) {
      if (!ledger.has(i)) { bad(`closes "${i}", which the ledger does not have`); continue; }
      if (!listed.includes(i)) bad(`closes "${i}" without listing it in items`);
      if (!DISPOSITIONS.includes(how)) bad(`closes "${i}" as "${how}", not one of ${DISPOSITIONS.join(', ')}`);
      if (how === 'carried' && !c.open?.trim()) bad(`carries "${i}" without saying what stays open`);
      if (closed.has(i)) bad(`closes "${i}" again, first closed in ${closed.get(i).id}`);
      else closed.set(i, { id: c.id, how });
    }
  }
  const open = items.filter((i) => !closed.has(i));
  return { ...r, closed, open, touched };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  guardArgs(import.meta.url, { string: ['--out', '--out-rationale', '--changes', '--base', '--ledger', '--rationale'], boolean: ['--open', '--check', '--dry'] });
  const args = process.argv.slice(2);
  const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : join(ROOT, 'docs', d); };
  const out = flag('--out', 'AOI-spec-1.1.md');
  const outR = flag('--out-rationale', 'AOI-spec-1.1-rationale.md');
  let r, changes;
  try {
    changes = loadChanges(flag('--changes', 'AOI-spec-1.1-changes'));
    r = build(rd(flag('--base', 'AOI-spec-1.0.md')), changes, ledgerItems(rd(flag('--ledger', 'AOI-spec-1.1-draft.md'))), rd(flag('--rationale', 'AOI-spec-1.0-rationale.md')));
  } catch (e) { console.error(e.message); process.exit(2); }
  const kinds = {};
  for (const c of changes) kinds[c.kind] = (kinds[c.kind] ?? 0) + 1;
  console.log(`${changes.length} change(s), ${r.applied} edit(s): ${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}`);
  const hows = {};
  for (const { how } of r.closed.values()) hows[how] = (hows[how] ?? 0) + 1;
  console.log(`items closed: ${r.closed.size} of ${r.closed.size + r.open.length}${r.closed.size ? ` (${Object.entries(hows).map(([k, n]) => `${k} ${n}`).join(', ')})` : ''}`);
  if (args.includes('--open')) for (const i of r.open) console.log(`  ${i}${r.touched.has(i) ? ` — touched by ${r.touched.get(i).join('; ')}` : ''}`);
  for (const p of r.problems) console.log(`  REFUSED ${p}`);
  if (r.problems.length) process.exit(1);
  if (args.includes('--check')) {
    const same = existsSync(out) && rd(out) === r.text && existsSync(outR) && rd(outR) === r.rationale;
    console.log(same ? 'both texts are what the record builds' : 'DIFFERS: a text is not what the record builds');
    process.exit(same ? 0 : 1);
  }
  if (args.includes('--dry')) process.exit(0);
  writeFileSync(out, r.text);
  writeFileSync(outR, r.rationale);
  console.log(`written: ${(Buffer.byteLength(r.text) / 1024).toFixed(1)} KB, and ${(Buffer.byteLength(r.rationale) / 1024).toFixed(1)} KB of reasons`);
}
