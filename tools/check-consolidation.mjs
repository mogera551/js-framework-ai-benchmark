#!/usr/bin/env node
// Compare the consolidated 0.9 text with 0.9 on what a machine can decide.
//
//   node tools/check-consolidation.mjs [--old docs/AOI-spec-0.9.md]
//                                      [--new docs/AOI-spec-0.9-consolidated.md]
//                                      [--json]
//
// Exit status: 0 when every check passes, 1 when any fails, 2 on usage error.
//
// WHY (audit §274, step 1 of docs/AOI-spec-1.0-draft.md). The consolidated text
// claims to mean what 0.9 means without 0.9's revision history. Whether a
// sentence kept its meaning is a reader's judgment, and a reviewer independent
// of the writer makes it section by section. What a machine can decide is
// checked here, so the reviewer's attention goes to meaning:
//
//   headings     the two texts carry the same headings in the same order. Every
//                §-reference in either text, and every frozen object that reads
//                a section by its heading (tools/lib/frozen-digest.mjs reads
//                §6.4 that way), depends on them.
//   references   every §-reference in the new text is one 0.9 makes somewhere,
//                so a restatement cannot point at a section 0.9 never named.
//                Per section, a reference the 0.9 section makes and the new
//                section does not is listed for the reviewer. Dropping one can be
//                right, since a restatement replaced by a pointer moves it, but
//                it is the commonest trace of a lost clause.
//   history      a consolidated section carries none of the phrases 0.9 used to
//                narrate its own revisions ("the earlier form", "at this
//                revision", "withdrawn", ...). A section byte-identical to 0.9's
//                has not been consolidated yet and is not checked.
//   quotations   a quoted span that resolves in 0.9 (it occurs elsewhere in the
//                text) still resolves in the new text. 0.9's sections quote one
//                another, and rewording the quoted sentence breaks the quote
//                without a word. Spans that do not resolve in 0.9 either (a
//                prompt, an external string) are left alone.
//
// What this does not check: meaning. A section can pass all four and say
// something else.

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};
const OLD = flag('--old', 'docs/AOI-spec-0.9.md');
const NEW = flag('--new', 'docs/AOI-spec-0.9-consolidated.md');
const JSON_OUT = args.includes('--json');
const LF = String.fromCharCode(10), CR = String.fromCharCode(13);

const read = (p) => {
  try {
    return readFileSync(p, 'utf8').split(CR + LF).join(LF);
  } catch (e) {
    console.error(`cannot read ${p}: ${e.message}`);
    process.exit(2);
  }
};

/** The text split at every heading of level 1 to 3; the part before the first heading is the preamble. */
export function sections(text) {
  const out = [];
  let cur = { heading: '(before the first heading)', lines: [] };
  for (const line of text.split(LF)) {
    if (/^#{1,3} /.test(line)) {
      out.push(cur);
      cur = { heading: line, lines: [line] };
    } else cur.lines.push(line);
  }
  out.push(cur);
  return out.map((s) => ({ heading: s.heading, body: s.lines.join(LF) }));
}

// A §-reference: §7, §6.4, §5.2-R, §9-4, §0.2-4, §4.5-c. The suffix after a
// hyphen is a paragraph or item label. "audit §274" names a section of the
// audit record, not of the specification, and is not one.
const REF = /§\d+(?:\.\d+)?(?:-[A-Za-z0-9]+)?/g;
export function refs(s) {
  const out = new Set();
  for (const m of s.matchAll(REF)) {
    if (/audits?\s+$/i.test(s.slice(Math.max(0, m.index - 8), m.index))) continue;
    out.add(m[0]);
  }
  return out;
}

// Phrases 0.9 narrates its own revisions with. Matched case-insensitively.
export const HISTORY = [
  /\bthe earlier (?:form|sentence|clause|text|table|reading|list|version)/i,
  /\ban earlier form\b/i,
  /\b(?:at|by) this revision\b/i,
  /\bthis revision\b/i,
  /\bthe previous revision\b/i,
  /\bis withdrawn\b|\bare withdrawn\b|\bwithdrawn here\b|\bwithdrawn at\b/i,
  /\bused to (?:say|read|carry|name|end|give|assert|count|list|write|state)\b/i,
  /\bhad (?:been|named|said|read|carried|listed|written|left|stated|counted|given|pointed)\b/i,
  /\b(?:is|was) (?:repaired|corrected) here\b/i,
  /\bremoved at this\b/i,
  /\bwhat this (?:said|clause said|sentence said|bullet said)\b/i,
  /\bwhich is the change this\b/i,
  /\(0\.[6-9]\)/,
  /\bat 0\.[6-9]\b(?!'s)/,
  /\bthis (?:section|clause|sentence|bullet|row|table|list|cell|paragraph) having\b/i,
  /\bwas (?:false|wrong) (?:of|at|when|while|in)\b/i,
];

/** Quoted spans of 15 characters or more, in straight or curly double quotes. */
export function quotes(text) {
  const out = [];
  for (const m of text.matchAll(/"([^"\n]{15,400}?)"|“([^”\n]{15,400}?)”/g)) out.push(m[1] ?? m[2]);
  return out;
}
/** A quoted span resolves where it occurs in the text at some place other than the quotation itself. */
export function resolves(text, span) {
  let n = 0, i = text.indexOf(span);
  while (i >= 0) {
    n++;
    i = text.indexOf(span, i + 1);
  }
  return n >= 2;
}

export function check(oldText, newText) {
  const a = sections(oldText), b = sections(newText);
  const findings = { headings: [], references: { invented: [], dropped: [] }, history: [], quotations: [], sections: [] };

  // headings
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i]?.heading !== b[i]?.heading) findings.headings.push({ index: i, old: a[i]?.heading ?? null, new: b[i]?.heading ?? null });
  }

  // references: invented anywhere, dropped per section
  const oldRefs = refs(oldText);
  for (const r of refs(newText)) if (!oldRefs.has(r)) findings.references.invented.push(r);

  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const same = a[i].body === b[i].body;
    const row = {
      heading: a[i].heading,
      consolidated: !same,
      old_bytes: Buffer.byteLength(a[i].body),
      new_bytes: Buffer.byteLength(b[i].body),
    };
    findings.sections.push(row);
    if (same) continue;
    const ra = refs(a[i].body), rb = refs(b[i].body);
    const dropped = [...ra].filter((r) => !rb.has(r));
    if (dropped.length) findings.references.dropped.push({ heading: a[i].heading, refs: dropped });
    // A phrase inside double quotes is mentioned, not used: the header names
    // 0.9's reading rule for its own wording by quoting it.
    const quoted = [...b[i].body.matchAll(/"[^"\n]*"|“[^”\n]*”/g)].map((m) => [m.index, m.index + m[0].length]);
    const inQuote = (at) => quoted.some(([s, e]) => at > s && at < e);
    for (const re of HISTORY) {
      for (const m of b[i].body.matchAll(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'))) {
        const at = m.index;
        if (inQuote(at)) continue;
        findings.history.push({ heading: a[i].heading, phrase: m[0], context: b[i].body.slice(Math.max(0, at - 60), at + 60) });
      }
    }
  }

  // quotations that resolved in 0.9 and no longer resolve
  const seen = new Set();
  for (const q of quotes(oldText)) {
    if (seen.has(q)) continue;
    seen.add(q);
    if (!resolves(oldText, q)) continue; // never resolved: a prompt, an external string
    // the quotation itself is gone with its sentence's rewrite: nothing quotes the span any more
    if (!newText.includes(`"${q}"`) && !newText.includes(`“${q}”`)) continue;
    if (!resolves(newText, q)) findings.quotations.push(q);
  }
  return findings;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const f = check(read(OLD), read(NEW));
  const failed = f.headings.length + f.references.invented.length + f.history.length + f.quotations.length;
  if (JSON_OUT) {
    console.log(JSON.stringify({ old: OLD, new: NEW, failed, ...f }, null, 2));
  } else {
    const done = f.sections.filter((s) => s.consolidated);
    const oldAll = f.sections.reduce((t, s) => t + s.old_bytes, 0), newAll = f.sections.reduce((t, s) => t + s.new_bytes, 0);
    console.log(`${NEW} against ${OLD}`);
    console.log(`  sections consolidated: ${done.length} of ${f.sections.length}; text ${(newAll / 1024).toFixed(1)} KB against ${(oldAll / 1024).toFixed(1)} KB`);
    for (const s of done) console.log(`    ${s.heading.slice(0, 60).padEnd(60)} ${(s.old_bytes / 1024).toFixed(1).padStart(7)} → ${(s.new_bytes / 1024).toFixed(1).padStart(6)} KB`);
    console.log(`  headings: ${f.headings.length ? 'DIFFER' : 'identical'}`);
    for (const h of f.headings) console.log(`    at ${h.index}: ${h.old} | ${h.new}`);
    console.log(`  references invented: ${f.references.invented.length ? f.references.invented.join(', ') : 'none'}`);
    console.log(`  references dropped by a consolidated section (for the reviewer): ${f.references.dropped.length ? '' : 'none'}`);
    for (const d of f.references.dropped) console.log(`    ${d.heading.slice(0, 60)}: ${d.refs.join(', ')}`);
    console.log(`  history phrases left in consolidated sections: ${f.history.length || 'none'}`);
    for (const h of f.history) console.log(`    ${h.heading.slice(0, 40)}: "${h.phrase}" … ${h.context.replace(/\s+/g, ' ')}`);
    console.log(`  quotations that resolved in 0.9 and no longer do: ${f.quotations.length || 'none'}`);
    for (const q of f.quotations) console.log(`    "${q}"`);
    console.log(failed ? `FAILED: ${failed} finding(s)` : 'passed');
  }
  process.exit(failed ? 1 : 0);
}
