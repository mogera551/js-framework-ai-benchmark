#!/usr/bin/env node
// Compare the consolidated 0.9 text with 0.9 on what a machine can decide.
//
//   node tools/check-consolidation.mjs [--old docs/AOI-spec-0.9.md]
//                                      [--new docs/AOI-spec-0.9-consolidated.md]
//                                      [--rationale docs/AOI-spec-0.9-rationale.md]
//                                      [--editing docs/AOI-spec-0.9-editing.md]
//                                      [--json]
//
// Since audit §276 the consolidated text holds 0.9's normative statements only,
// and 0.9's design rationale moves, in 0.9's words, to the rationale file under
// the heading of the section it belongs to. The checks below run over the two
// files together where a statement may sit in either: a reference or a quoted
// span counts as kept when it is in either file, and history may be left in
// neither. The rationale file's headings after its own title are 0.9's, in
// 0.9's order. Whether a statement that moved to the rationale file was a rule
// — which would make it lost, the rationale file not being normative — is the
// reviewer's question and not this tool's.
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
// Since audit §278 a third file takes 0.9's document discipline: the rules for
// writing the specification, which bind whoever edits it and no run, score or
// publication. It is moved and not restated, so what is checked there is that
// each of its paragraphs is 0.9's, word for word, from the section it stands
// under. Its own history is left in it and not reported.
//
// §6.4 is consolidated a line at a time (audit §277): each of its rows is one
// line, and the section is 29% of the text. There the lines still identical to
// 0.9's are the part not done yet; history, dropped references and sizes are
// read off the lines that changed. tools/consolidate/compare-registry.mjs checks
// the rows themselves.
//
// What this does not check: meaning. A section can pass all four and say
// something else.

import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};
const OLD = flag('--old', 'docs/AOI-spec-0.9.md');
const NEW = flag('--new', 'docs/AOI-spec-0.9-consolidated.md');
const RATIONALE = flag('--rationale', 'docs/AOI-spec-0.9-rationale.md');
const EDITING = flag('--editing', 'docs/AOI-spec-0.9-editing.md');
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
/** A quoted span resolves where it occurs in the text outside a quotation of it: two quotations do not resolve each other. */
export function resolves(text, span) {
  let i = text.indexOf(span);
  while (i >= 0) {
    if (!(/["“]/.test(text[i - 1] ?? '') && /["”]/.test(text[i + span.length] ?? ''))) return true;
    i = text.indexOf(span, i + 1);
  }
  return false;
}

/** Sections consolidated a line at a time. */
const BY_LINE = /^### 6\.4 /;

/** History phrases used (not mentioned inside double quotes) in a body of text. */
function historyIn(heading, body, where) {
  // A phrase inside double quotes is mentioned, not used: the header names
  // 0.9's reading rule for its own wording by quoting it.
  const quoted = [...body.matchAll(/"[^"\n]*"|“[^”\n]*”/g)].map((m) => [m.index, m.index + m[0].length]);
  const inQuote = (at) => quoted.some(([s, e]) => at > s && at < e);
  const out = [];
  for (const re of HISTORY) {
    for (const m of body.matchAll(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'))) {
      if (inQuote(m.index)) continue;
      out.push({ heading, where, phrase: m[0], context: body.slice(Math.max(0, m.index - 60), m.index + 60) });
    }
  }
  return out;
}

// The rationale file (decided at audit §276): 0.9's design rationale, moved out
// of the normative text in 0.9's words, under the heading of the section each
// reason belongs to. Its own first heading is its title; every heading after
// it is one of 0.9's, in 0.9's order.
export function check(oldText, newText, rationaleText = null, editingText = null) {
  const a = sections(oldText), b = sections(newText);
  const rat = rationaleText == null ? [] : sections(rationaleText).filter((s) => s.heading !== '(before the first heading)');
  const ratTitle = rat[0] ?? null;
  const ratSections = rat.slice(1);
  const ratByHeading = new Map(ratSections.map((s) => [s.heading, s.body]));
  const edSections = editingText == null ? [] : sections(editingText).filter((s) => s.heading !== '(before the first heading)').slice(1);
  const edByHeading = new Map(edSections.map((s) => [s.heading, s.body]));
  const findings = {
    headings: [],
    rationale_headings: [],
    editing: [],
    references: { invented: [], dropped: [] },
    history: [],
    quotations: [],
    pending_quotations: [],
    editing_quotations: [],
    sections: [],
  };
  // the text already consolidated, with the rationale file: what a quotation
  // standing in it must resolve is this step's, and what a quotation standing in
  // 0.9's verbatim text must resolve waits for that text
  let doneText = rationaleText ?? '';
  const squash = (s) => s.replace(/\s+/g, ' ').trim();
  {
    let j = 0;
    for (const s of edSections) {
      while (j < a.length && a[j].heading !== s.heading) j++;
      if (j >= a.length) { findings.editing.push(`heading outside 0.9's order: ${s.heading}`); j = 0; continue; }
      const own = squash(a[j].body);
      // every paragraph is 0.9's text; an HTML comment is the file's own
      for (const para of s.body.split('\n').slice(1)) {
        const p = squash(para);
        if (p && !p.startsWith('<!--') && !own.includes(p)) findings.editing.push(`${s.heading}: not 0.9's words: ${p.slice(0, 100)}`);
      }
      j++;
    }
  }

  // headings: the normative text carries 0.9's, in order
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i]?.heading !== b[i]?.heading) findings.headings.push({ index: i, old: a[i]?.heading ?? null, new: b[i]?.heading ?? null });
  }
  // the rationale's headings are a subsequence of 0.9's, each at most once
  {
    let j = 0;
    for (const s of ratSections) {
      while (j < a.length && a[j].heading !== s.heading) j++;
      if (j >= a.length) findings.rationale_headings.push(s.heading);
      else j++;
    }
  }

  // references: invented anywhere, dropped per section from both files
  const oldRefs = refs(oldText);
  const newAll = newText + '\n' + (rationaleText ?? '') + '\n' + (editingText ?? '');
  for (const r of refs(newAll)) if (!oldRefs.has(r)) findings.references.invented.push(r);

  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const ratBody = ratByHeading.get(a[i].heading) ?? '';
    const edBody = edByHeading.get(a[i].heading) ?? '';
    const same = a[i].body === b[i].body && !ratBody && !edBody;
    // the part of the section that is done: all of it, or the changed lines
    let oldPart = a[i].body, newPart = b[i].body, lines = null;
    if (!same && BY_LINE.test(a[i].heading)) {
      const la = a[i].body.split('\n'), lb = b[i].body.split('\n');
      const inA = new Set(la), inB = new Set(lb);
      const goneA = la.filter((l) => !inB.has(l));
      oldPart = goneA.join('\n');
      newPart = lb.filter((l) => !inA.has(l)).join('\n');
      lines = { done: goneA.length, of: la.filter((l) => l && !/^(#|\|-|-{3}|\| Parameter \|)/.test(l)).length };
    }
    findings.sections.push({
      heading: a[i].heading,
      consolidated: !same,
      lines,
      old_bytes: Buffer.byteLength(a[i].body),
      new_bytes: Buffer.byteLength(b[i].body),
      done_old_bytes: same ? 0 : Buffer.byteLength(oldPart),
      done_new_bytes: same ? 0 : Buffer.byteLength(newPart),
      rationale_bytes: Buffer.byteLength(ratBody),
      editing_bytes: Buffer.byteLength(edBody),
    });
    if (same) continue;
    doneText += '\n' + newPart;
    const ra = refs(oldPart), rb = refs(b[i].body + '\n' + ratBody + '\n' + edBody);
    const dropped = [...ra].filter((r) => !rb.has(r));
    if (dropped.length) findings.references.dropped.push({ heading: a[i].heading, refs: dropped });
    findings.history.push(...historyIn(a[i].heading, newPart, 'normative'));
    if (ratBody) findings.history.push(...historyIn(a[i].heading, ratBody, 'rationale'));
  }
  if (ratTitle) findings.history.push(...historyIn(ratTitle.heading, ratTitle.body, 'rationale'));

  // quotations that resolved in 0.9 and no longer resolve, over both files
  const seen = new Set();
  for (const q of quotes(oldText)) {
    if (seen.has(q)) continue;
    seen.add(q);
    if (!resolves(oldText, q)) continue; // never resolved: a prompt, an external string
    // the quotation itself is gone with its sentence's rewrite: nothing quotes the span any more
    if (!newAll.includes(`"${q}"`) && !newAll.includes(`“${q}”`)) continue;
    if (resolves(newAll, q)) continue;
    // The quoting sentence is still 0.9's verbatim: it may be a history clause
    // that goes when its section is done (§4.5 quotes an earlier form of the
    // n_core_min row). It is listed until then, and fails if it outlives that.
    // A quotation standing in the editing file alone is 0.9's own words about
    // 0.9's own text, which is where it resolves: it is listed and does not fail.
    const standsIn = (t) => t.includes(`"${q}"`) || t.includes(`“${q}”`);
    if (standsIn(doneText)) findings.quotations.push(q);
    else if (standsIn(newText)) findings.pending_quotations.push(q);
    else findings.editing_quotations.push(q);
  }
  return findings;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  guardArgs(import.meta.url, { string: ['--old', '--new', '--rationale', '--editing'], boolean: ['--json'] });
  const rationale = existsSync(RATIONALE) ? read(RATIONALE) : null;
  const editing = existsSync(EDITING) ? read(EDITING) : null;
  const f = check(read(OLD), read(NEW), rationale, editing);
  const failed = f.headings.length + f.rationale_headings.length + f.editing.length + f.references.invented.length + f.history.length + f.quotations.length;
  if (JSON_OUT) {
    console.log(JSON.stringify({ old: OLD, new: NEW, rationale: rationale == null ? null : RATIONALE, failed, ...f }, null, 2));
  } else {
    const done = f.sections.filter((s) => s.consolidated);
    const kb = (x) => (x / 1024).toFixed(1);
    const sum = (k, rows) => rows.reduce((t, s) => t + s[k], 0);
    console.log(`${NEW}${rationale == null ? '' : ` and ${RATIONALE}`} against ${OLD}`);
    console.log(`  sections consolidated: ${done.length} of ${f.sections.length}; whole text ${kb(sum('new_bytes', f.sections))} KB against ${kb(sum('old_bytes', f.sections))} KB`);
    console.log(`  the consolidated text: ${kb(sum('done_old_bytes', done))} KB in 0.9 → ${kb(sum('done_new_bytes', done))} KB normative + ${kb(sum('rationale_bytes', done))} KB rationale${editing == null ? '' : ` + ${kb(sum('editing_bytes', done))} KB editing rules`}`);
    for (const s of done) {
      const name = s.lines ? `${s.heading} (${s.lines.done} of ${s.lines.of} lines)` : s.heading;
      console.log(`    ${name.slice(0, 56).padEnd(56)} ${kb(s.done_old_bytes).padStart(7)} → ${kb(s.done_new_bytes).padStart(6)} + ${kb(s.rationale_bytes).padStart(5)}${s.editing_bytes ? ` + ${kb(s.editing_bytes).padStart(5)}` : ''} KB`);
    }
    console.log(`  headings: ${f.headings.length ? 'DIFFER' : 'identical'}`);
    for (const h of f.headings) console.log(`    at ${h.index}: ${h.old} | ${h.new}`);
    if (rationale != null) console.log(`  rationale headings outside 0.9's order: ${f.rationale_headings.length ? f.rationale_headings.join(' | ') : 'none'}`);
    if (editing != null) {
      console.log(`  editing rules that are not 0.9's words or order: ${f.editing.length || 'none'}`);
      for (const e of f.editing) console.log(`    ${e}`);
    }
    console.log(`  references invented: ${f.references.invented.length ? f.references.invented.join(', ') : 'none'}`);
    console.log(`  references dropped by a consolidated section (for the reviewer): ${f.references.dropped.length ? '' : 'none'}`);
    for (const d of f.references.dropped) console.log(`    ${d.heading.slice(0, 60)}: ${d.refs.join(', ')}`);
    console.log(`  history phrases left in consolidated sections: ${f.history.length || 'none'}`);
    for (const h of f.history) console.log(`    ${h.heading.slice(0, 40)} (${h.where}): "${h.phrase}" … ${h.context.replace(/\s+/g, ' ')}`);
    console.log(`  quotations that resolved in 0.9 and no longer do: ${f.quotations.length || 'none'}`);
    for (const q of f.quotations) console.log(`    "${q}"`);
    if (f.pending_quotations.length) {
      console.log(`  the same, quoted from a section not yet consolidated (listed, not failed): ${f.pending_quotations.length}`);
      for (const q of f.pending_quotations) console.log(`    "${q}"`);
    }
    if (f.editing_quotations.length) {
      console.log(`  the same, quoted in the editing file alone, whose words are 0.9's (listed, not failed): ${f.editing_quotations.length}`);
      for (const q of f.editing_quotations) console.log(`    "${q}"`);
    }
    console.log(failed ? `FAILED: ${failed} finding(s)` : 'passed');
  }
  process.exit(failed ? 1 : 0);
}
