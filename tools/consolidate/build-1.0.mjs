#!/usr/bin/env node
// Build 1.0's text from the consolidated 0.9 text and a record of every change —
// step 2 of docs/AOI-spec-1.0-draft.md (audit §283).
//
//   node tools/consolidate/build-1.0.mjs            build docs/AOI-spec-1.0.md and
//                                                   docs/AOI-spec-1.0-rationale.md
//   node tools/consolidate/build-1.0.mjs --check    fail if the file is not what the
//                                                   record builds
//   node tools/consolidate/build-1.0.mjs --dry      apply and report, write nothing
//   node tools/consolidate/build-1.0.mjs --open     list the ledger entries no change
//                                                   settles yet
//   [--base f] [--rationale f] [--changes dir] [--ledger f] [--out f] [--out-rationale f]
//
// Exit status: 0 when it passes, 1 when a change is refused, 2 on usage error.
//
// WHY. 1.0 is 0.9 with a diff small enough to review, and no change may move a
// published value. A text edited by hand cannot show that: a sentence changed in
// passing looks like every other. So until 1.0 is adopted the text is a product of
// this tool, and a change that is not in the record cannot be in the text.
//
// A CHANGE is one object in docs/AOI-spec-1.0-changes/*.json, read in the order of the
// file names and then of the list:
//
//   id       what it answers: a ledger entry ("§2.2, 1"; "first list, 12"), a carried
//            item ("carry-forward 16"), a hole ("hole 15"), or a name for the rest
//   kind     instrument   0.9's harness, scorer or a registered tool runs this side
//            owner        the section §0.4 names as the rule's owner says this
//            correction   a quotation, count, name or direction word pointed wrong
//            user         the user decided it; `ground` cites the audit section
//            reading      a reading 0.9 decided before the results and applied
//            limitation   what the first measurement is or lacks
//            later        a rule for the versions after the first measurement
//   settled  one sentence: what 1.0 says
//   ground   why, naming the file, the owning section or the audit section
//   edits    [{ in, find, replace }]: `in` is the section's number ("6.4") or "title";
//            `find` must occur exactly once in that section as it then stands.
//            With "file": "rationale" the edit is to the reasons and not the rules.
//            With "cell": "prose" it may touch a §6.4 row's value cell, whose
//            numbers must then stand as they were, in order: some value cells carry
//            paragraphs of rules beside the value. With "cell": "settled" it states,
//            beside the registered figures and leaving them in place, a value the
//            registry object settled; `ground` then names that object. In a row with both,
//            the registered numbers must stand first and in order.
//            With "cell": "name", allowed only where the caller passes { names: true }
//            (build-1.1.mjs does: 1.1 measures, and what a row registers may change),
//            it moves a §6.4 row's name cell and nothing else of the row.
//   no_edit  in place of edits: why the text needs none
//
// WHAT IS REFUSED: a find that is absent or not unique; a change without a ground; a
// ledger entry settled twice or that the ledger does not have; a moved name or value
// cell of §6.4, since a registered value is not this step's to move.

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sections } from '../check-consolidation.mjs';
import { rows, cells, numbers } from './compare-registry.mjs';
import { guardArgs } from '../lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LF = '\n';
const rd = (p) => readFileSync(p, 'utf8').split('\r\n').join(LF);
export const KINDS = ['instrument', 'owner', 'correction', 'user', 'reading', 'limitation', 'later'];

const labelOf = (h) => (/^#{2,3} (\d+(?:\.\d+)?|Appendix [A-Z])/.exec(h) ?? [])[1] ?? (h.startsWith('# ') ? 'title' : null);

/** Every entry of the contradictions ledger, by the id a change names it with. */
export function ledgerEntries(text) {
  const out = [];
  let sec = null;
  for (const l of text.split(LF)) {
    const h = /^## (.*)$/.exec(l);
    if (h) { sec = h[1].startsWith('Logged up to') ? 'first list' : (/^§[\d.]+/.exec(h[1]) ?? [null])[0]; continue; }
    const m = /^(\d+)\. /.exec(l);
    if (sec && m) out.push(`${sec}, ${m[1]}`);
  }
  return out;
}

/** Apply the changes in order. Returns { text, problems, applied }. */
export function build(base, changes, ledgerIds, rationale = '', opts = {}) {
  const problems = [];
  const secs = sections(base);
  const reasons = sections(rationale);
  const ledger = new Set(ledgerIds);
  const seen = new Map();
  let applied = 0;
  const prose = []; // edits that say they touch a value cell's prose
  const settledAt = []; // and that state a settled value beside the registered one
  const renamed = []; // and, where opts.names allows it (1.1), that move a row's name cell
  for (const c of changes) {
    const name = `${c.file ?? ''} ${c.id ?? '(no id)'}`.trim();
    const bad = (why) => problems.push(`${name}: ${why}`);
    if (!c.id) bad('no id');
    if (!KINDS.includes(c.kind)) bad(`kind "${c.kind}" is not one of ${KINDS.join(', ')}`);
    if (!c.settled?.trim()) bad('nothing settled');
    if (!c.ground?.trim()) bad('no ground');
    if (c.kind === 'user' && !/audit §\d+/.test(c.ground ?? '')) bad('a decision of the user names no audit section');
    if (/^(§[\d.]+|first list), \d+$/.test(c.id ?? '')) {
      if (!ledger.has(c.id)) bad('the ledger has no such entry');
      if (seen.has(c.id)) bad(`settled twice, first in ${seen.get(c.id)}`);
      seen.set(c.id, c.file ?? '(here)');
    }
    const edits = c.edits ?? [];
    if (!edits.length && !c.no_edit?.trim()) bad('neither an edit nor a reason for none');
    if (edits.length && c.no_edit) bad('both edits and no_edit');
    for (const e of edits) {
      if (e.file && e.file !== 'rationale') { bad(`no file "${e.file}"`); continue; }
      const s = (e.file ? reasons : secs).find((x) => labelOf(x.heading) === e.in);
      if (!s) { bad(`no section "${e.in}"${e.file ? ' in the rationale file' : ''}`); continue; }
      if (!e.find || typeof e.replace !== 'string') { bad('an edit without a find or a replace'); continue; }
      if (e.find === e.replace) { bad(`an edit of §${e.in} that changes nothing`); continue; }
      const n = s.body.split(e.find).length - 1;
      if (n !== 1) { bad(`§${e.in}: found ${n} times: "${e.find.slice(0, 90)}"`); continue; }
      if (e.cell && (!['prose', 'settled', ...(opts.names ? ['name'] : [])].includes(e.cell) || e.in !== '6.4' || e.file)) { bad(`"cell": "${e.cell}" is for the prose of a §6.4 value cell, or a settled value stated in one${opts.names ? ", or a row's name cell" : ''}`); continue; }
      if (e.cell === 'name') {
        const at = s.body.split(LF).findIndex((l) => l.includes(e.find));
        if (!(cells(s.body.split(LF)[at] ?? '')[0] ?? '').includes(e.find)) { bad('a name-cell edit reaches outside the name cell'); continue; }
        renamed.push(at);
      }
      if (e.cell === 'settled' && !/registry@[0-9a-f]{16}/.test(c.ground ?? '')) { bad('a settled value names no registry object'); continue; }
      if (e.cell === 'settled' && !e.replace.startsWith(e.find)) { bad('a settled value is stated after the registered one, which stays'); continue; }
      if (e.cell === 'settled') settledAt.push(s.body.split(LF).findIndex((l) => l.includes(e.find)));
      if (e.cell === 'prose') prose.push(s.body.split(LF).findIndex((l) => l.includes(e.find)));
      s.body = s.body.replace(e.find, () => e.replace);
      applied += 1;
    }
  }
  const join_ = (xs) => {
    const parts = xs.map((s) => s.body);
    if (parts[0] === '') parts.shift();
    return `${parts.join(LF).replace(/^\n+|\n+$/g, '')}${LF}`;
  };
  const text = join_(secs);
  // a registered value is not this step's to move
  const a = rows(base), b = rows(text);
  const reg = secs.find((x) => labelOf(x.heading) === '6.4');
  const named = (xs) => new Set(xs.map((i) => cells(reg.body.split(LF)[i] ?? '')[0]));
  const proseRows = named(prose), settledRows = named(settledAt), renamedRows = named(renamed);
  if (a && b) {
    if (a.length !== b.length) problems.push(`§6.4: ${b.length} rows against ${a.length}`);
    else a.forEach((l, i) => {
      const x = cells(l), y = cells(b[i]);
      const row = x[0].split(' (')[0].replace(/\*\*/g, '');
      if (x[0] !== y[0] && !renamedRows.has(y[0])) problems.push(`§6.4 ${row}: the name cell moved`);
      if (x[1] !== y[1]) {
        if (settledRows.has(y[0]) && proseRows.has(y[0])) {
          const n = numbers(x[1]);
          if (numbers(y[1]).slice(0, n.length).join(' ') !== n.join(' ')) problems.push(`§6.4 ${row}: the registered figures moved`);
        } else if (settledRows.has(y[0])) { if (!y[1].startsWith(x[1])) problems.push(`§6.4 ${row}: the registered figures moved`); }
        else if (!proseRows.has(y[0])) problems.push(`§6.4 ${row}: the value cell moved`);
        else if (numbers(x[1]).join(' ') !== numbers(y[1]).join(' ')) problems.push(`§6.4 ${row}: a number of the value cell moved`);
      }
      if (x.length !== y.length) problems.push(`§6.4 ${row}: ${y.length} cells against ${x.length}`);
    });
  }
  return { text, rationale: join_(reasons), problems, applied, settled: seen, open: ledgerIds.filter((x) => !seen.has(x)) };
}

/** The recorded changes, in the order they are applied. */
export function loadChanges(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.json')).sort().flatMap((f) => {
    let list;
    try { list = JSON.parse(readFileSync(join(dir, f), 'utf8')); } catch (e) { throw new Error(`${f}: ${e.message}`); }
    if (!Array.isArray(list)) throw new Error(`${f}: not a list of changes`);
    return list.map((c) => ({ ...c, file: f }));
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  guardArgs(import.meta.url, { string: ['--out', '--out-rationale', '--changes', '--base', '--ledger', '--rationale'], boolean: ['--open', '--check', '--dry'] });
  const args = process.argv.slice(2);
  const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : join(ROOT, 'docs', d); };
  const out = flag('--out', 'AOI-spec-1.0.md');
  const outR = flag('--out-rationale', 'AOI-spec-1.0-rationale.md');
  let r, changes;
  try {
    changes = loadChanges(flag('--changes', 'AOI-spec-1.0-changes'));
    r = build(rd(flag('--base', 'AOI-spec-0.9-consolidated.md')), changes, ledgerEntries(rd(flag('--ledger', 'AOI-spec-0.9-contradictions.md'))), rd(flag('--rationale', 'AOI-spec-0.9-rationale.md')));
  } catch (e) { console.error(e.message); process.exit(2); }
  const kinds = {};
  for (const c of changes) kinds[c.kind] = (kinds[c.kind] ?? 0) + 1;
  console.log(`${changes.length} change(s), ${r.applied} edit(s): ${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}`);
  console.log(`ledger entries settled: ${r.settled.size} of ${r.settled.size + r.open.length}`);
  if (args.includes('--open')) {
    const by = new Map();
    for (const x of r.open) { const i = x.lastIndexOf(', '); by.set(x.slice(0, i), [...(by.get(x.slice(0, i)) ?? []), x.slice(i + 2)]); }
    for (const [s, ns] of by) console.log(`  ${s}: ${ns.join(', ')}`);
  }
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
