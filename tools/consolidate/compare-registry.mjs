#!/usr/bin/env node
// Compare §6.4's rows in a consolidated text with 0.9's, row by row — step 1 of
// docs/AOI-spec-1.0-draft.md (audit §276, §277).
//
//   node tools/consolidate/compare-registry.mjs [--old docs/AOI-spec-0.9.md]
//        [--new docs/AOI-spec-0.9-consolidated.md] [--rationale <file>]
//        [--allow "<row>:<number>"]... [--cut-name "<row>:<exact text>"]...
//
// Exit status: 0 when every check passes, 1 when any fails, 2 on usage error.
//
// WHY. §6.4 holds every registered value, and its rows are edited one at a time,
// so the section-level check (tools/check-consolidation.mjs) is too coarse: a
// digit that moved inside a 15 KB cell is not a heading, a reference or a quote.
// Meaning is the reviewer's. What fails here is what a machine can decide:
//
//   rows       the same rows in the same order, four cells each, and the name
//              cell unchanged — other rows and sections cite a row by its name.
//              A history mark inside a name is cut only with --cut-name, which
//              names the exact text: the cell must be 0.9's without it.
//   values     the value cell keeps 0.9's numbers: none added, none dropped
//              unless 0.9 names it only in a clause about an earlier form, which
//              is listed and fails until the caller allows it with --allow.
//   markers    the sequence of (ii) / (iii) / (iv) markers is 0.9's. §0.4 counts
//              them and says which rows owe which.
//   additions  no number and no §-reference that the same row of 0.9 does not
//              have, and no phrase that narrates 0.9's revisions.
//
// Listed and not failed, for the reviewer: numbers, references and registered
// names 0.9's row has and neither the new row nor the rationale file has.
// A row byte-identical to 0.9's has not been consolidated and is not compared.

import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { refs, HISTORY, sections } from '../check-consolidation.mjs';
import { guardArgs } from '../lib/cli.mjs';

const HEAD = '### 6.4 ';
const MARK = /\*\*\((i{2,3}|iv)\)/g;
// A number standing for a quantity: not part of a §-reference, of a condition or
// level name (C1, L3, R4), or an item label in parentheses. A version number is
// not excluded: κ_R's value is 0.7, and an exclusion that lets "0.7" through as
// a version lets a moved value through with it.
export function numbers(s) {
  const t = s
    .replace(/§\d+(?:\.\d+)?(?:-[A-Za-z0-9]+)?/g, ' ')
    .replace(/\((?:\d|[ivx]+|[A-Z]\d)\)/g, ' ');
  return [...t.matchAll(/(?<![A-Za-z₀-₉_])\d[\d,]*(?:\.\d+)?/g)].map((m) => m[0].replace(/,$/, ''));
}
export const markers = (s) => [...s.matchAll(MARK)].map((m) => m[1]);
export const cells = (line) => line.replace(/^\|\s*/, '').replace(/\s*\|\s*$/, '').split(/ \| /);
const nameOf = (line) => cells(line)[0];

/** §6.4's table rows, header and rule excluded. */
export function rows(text) {
  const s = sections(text).find((x) => x.heading.startsWith(HEAD));
  if (!s) return null;
  return s.body.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Parameter |'));
}

const historyIn = (body) => {
  const quoted = [...body.matchAll(/"[^"\n]*"|“[^”\n]*”/g)].map((m) => [m.index, m.index + m[0].length]);
  const out = [];
  for (const re of HISTORY) {
    for (const m of body.matchAll(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'))) {
      if (!quoted.some(([a, b]) => m.index > a && m.index < b)) out.push(m[0]);
    }
  }
  return out;
};

export function compare(oldText, newText, rationale = '', allow = new Set(), cutName = new Map()) {
  const a = rows(oldText), b = rows(newText);
  if (!a || !b) return { fatal: 'no §6.4 in one of the texts' };
  const names = a.map((l) => nameOf(l).split(' (')[0].replace(/\*\*/g, '').trim());
  const fails = [], listed = [], done = [];
  const unused = new Set(cutName.keys());
  if (a.length !== b.length) fails.push(`rows: ${b.length} against 0.9's ${a.length}`);
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] === b[i]) continue;
    const name = names[i];
    const ca = cells(a[i]), cb = cells(b[i]);
    done.push({ name, old_bytes: Buffer.byteLength(a[i]), new_bytes: Buffer.byteLength(b[i]) });
    if (ca[0] !== cb[0]) {
      const cut = cutName.get(name);
      const once = cut && ca[0].split(cut).length === 2;
      if (once && ca[0].replace(cut, () => '') === cb[0]) {
        unused.delete(name);
        listed.push(`${name}: cut from the name cell: ${cut.trim()}`);
      } else fails.push(`${name}: the name cell moved`);
    }
    if (cb.length !== ca.length) { fails.push(`${name}: ${cb.length} cells against ${ca.length}`); continue; }
    const va = numbers(ca[1]), vb = numbers(cb[1]);
    const addedV = vb.filter((x) => !va.includes(x)), goneV = va.filter((x) => !vb.includes(x));
    if (addedV.length) fails.push(`${name}: the value cell adds ${addedV.join(', ')}`);
    for (const g of new Set(goneV)) (allow.has(`${name}:${g}`) ? listed : fails).push(`${name}: the value cell drops ${g}`);
    const ma = markers(a[i]).join(' '), mb = markers(b[i]).join(' ');
    if (ma !== mb) fails.push(`${name}: markers ${mb || '(none)'} against ${ma || '(none)'}`);
    const na = new Set(numbers(a[i])), nb = new Set(numbers(b[i]));
    const addedN = [...nb].filter((x) => !na.has(x));
    if (addedN.length) fails.push(`${name}: numbers 0.9's row does not have: ${addedN.join(', ')}`);
    const ra = refs(a[i]), rb = refs(b[i]);
    const addedR = [...rb].filter((x) => !ra.has(x));
    if (addedR.length) fails.push(`${name}: references 0.9's row does not have: ${addedR.join(', ')}`);
    const h = historyIn(b[i]);
    if (h.length) fails.push(`${name}: history left: ${h.join(' | ')}`);
    const both = b[i] + '\n' + rationale;
    const nBoth = new Set(numbers(both)), rBoth = refs(both);
    const goneN = [...na].filter((x) => !nBoth.has(x)), goneR = [...ra].filter((x) => !rBoth.has(x));
    const goneS = names.filter((s) => s !== name && s.length > 2 && a[i].includes(s) && !both.includes(s));
    if (goneN.length) listed.push(`${name}: numbers in neither file: ${goneN.join(', ')}`);
    if (goneR.length) listed.push(`${name}: references in neither file: ${goneR.join(', ')}`);
    if (goneS.length) listed.push(`${name}: registered names in neither file: ${goneS.join(', ')}`);
  }
  for (const n of unused) fails.push(`--cut-name ${n}: names no cut that was made`);
  return { rows: a.length, done, fails, listed };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  guardArgs(import.meta.url, { string: ['--old', '--new', '--rationale', '--allow', '--cut-name'], multiple: ['--allow', '--cut-name'] });
  const args = process.argv.slice(2);
  const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
  const rd = (p) => readFileSync(p, 'utf8').split('\r\n').join('\n');
  const ratPath = flag('--rationale', 'docs/AOI-spec-0.9-rationale.md');
  const allow = new Set(args.filter((x, i) => args[i - 1] === '--allow'));
  const cutName = new Map(args.filter((x, i) => args[i - 1] === '--cut-name').map((x) => [x.slice(0, x.indexOf(':')), x.slice(x.indexOf(':') + 1)]));
  let r;
  try {
    r = compare(rd(flag('--old', 'docs/AOI-spec-0.9.md')), rd(flag('--new', 'docs/AOI-spec-0.9-consolidated.md')), existsSync(ratPath) ? rd(ratPath) : '', allow, cutName);
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
  if (r.fatal) { console.error(r.fatal); process.exit(2); }
  const kb = (n) => (n / 1024).toFixed(1);
  const sum = (k) => r.done.reduce((t, d) => t + d[k], 0);
  console.log(`§6.4: ${r.done.length} of ${r.rows} rows consolidated; ${kb(sum('old_bytes'))} KB → ${kb(sum('new_bytes'))} KB`);
  for (const d of r.done) console.log(`  ${d.name.padEnd(16)} ${kb(d.old_bytes).padStart(6)} → ${kb(d.new_bytes).padStart(5)} KB`);
  console.log(`listed for the reviewer: ${r.listed.length || 'none'}`);
  for (const l of r.listed) console.log(`  ${l}`);
  for (const f of r.fails) console.log(`  FAIL ${f}`);
  console.log(r.fails.length ? `FAILED: ${r.fails.length} finding(s)` : 'passed');
  process.exit(r.fails.length ? 1 : 0);
}
