#!/usr/bin/env node
// Tests for tools/check-consolidation.mjs: each check is shown to fail on the
// defect it exists for and to stay quiet on the case it must not flag.
//
//   node tools/test-consolidation.mjs

import { check, refs } from './check-consolidation.mjs';

let passed = 0, failed = 0;
const ok = (cond, what, detail = '') => {
  if (cond) passed++;
  else { failed++; console.log(`FAIL ${what}${detail ? ` — ${detail}` : ''}`); }
};
const failures = (f) => f.headings.length + f.references.invented.length + f.history.length + f.quotations.length;

const OLD = [
  '# Title',
  '',
  'Preamble.',
  '',
  '### 1.1 One',
  '',
  'A rule that §1.2 reads. The earlier form said otherwise. The term "a quoted rule of the second section" is used here.',
  '',
  '### 1.2 Two',
  '',
  'Here is a quoted rule of the second section, and §1.1 owns the term.',
  '',
].join('\n');

// 1. the same text passes and nothing is consolidated
{
  const f = check(OLD, OLD);
  ok(failures(f) === 0, 'identical texts pass', JSON.stringify(f).slice(0, 200));
  ok(f.sections.every((s) => !s.consolidated), 'identical texts consolidate nothing');
}

// 2. a heading that moves is caught
{
  const f = check(OLD, OLD.replace('### 1.2 Two', '### 1.2 Second'));
  ok(f.headings.length === 1, 'a renamed heading is caught', JSON.stringify(f.headings));
}

// 3. a reference 0.9 never makes is caught; an audit section is not a reference
{
  const f = check(OLD, OLD.replace('A rule that §1.2 reads.', 'A rule that §1.2 and §9.9 read.'));
  ok(f.references.invented.includes('§9.9'), 'an invented reference is caught', JSON.stringify(f.references));
  const g = check(OLD, OLD.replace('A rule that §1.2 reads.', 'A rule that §1.2 reads (audit §274).'));
  ok(g.references.invented.length === 0, 'an audit section is not a specification reference', JSON.stringify(g.references));
  ok(!refs('see audit §274').has('§274') && refs('see §2.4').has('§2.4'), 'refs() drops audit sections and keeps the rest');
}

// 4. history left in a consolidated section is caught; the same phrase in an untouched section is not
{
  const f = check(OLD, OLD.replace('Preamble.', 'Preamble, rewritten.'));
  ok(f.history.length === 0, 'an untouched section carrying history is not checked', JSON.stringify(f.history));
  const g = check(OLD, OLD.replace('A rule that §1.2 reads.', 'A rule §1.2 reads.'));
  ok(g.history.some((h) => /earlier form/.test(h.phrase)), 'history left in a consolidated section is caught', JSON.stringify(g.history));
  const h = check(OLD, OLD.replace(' The earlier form said otherwise.', ''));
  ok(h.history.length === 0 && h.sections.find((s) => s.heading === '### 1.1 One').consolidated, 'removing the history passes');
}

// 4b. a history phrase mentioned inside quotation marks is not used, and is not flagged
{
  const f = check(OLD, OLD.replace('Preamble.', 'Preamble. Wording such as "the earlier form" or "at this revision" dates a clause.'));
  ok(f.history.length === 0, 'a quoted history phrase is not flagged', JSON.stringify(f.history));
  const g = check(OLD, OLD.replace('Preamble.', 'Preamble. The earlier form said "something else".'));
  ok(g.history.length === 1, 'the same phrase outside the quotes is flagged', JSON.stringify(g.history));
}

// 5. "at 0.9's" is a possessive and not history; "at 0.7 the" is history
{
  const f = check(OLD, OLD.replace('Preamble.', "Preamble at 0.9's slice_model."));
  ok(f.history.length === 0, "\"at 0.9's\" is not flagged", JSON.stringify(f.history));
  const g = check(OLD, OLD.replace('Preamble.', 'Preamble; at 0.7 the row read otherwise.'));
  ok(g.history.length === 1, '"at 0.7" is flagged', JSON.stringify(g.history));
}

// 6. a quotation that resolved in 0.9 and no longer resolves is caught
{
  const f = check(OLD, OLD.replace('Here is a quoted rule of the second section,', 'Here is the second section\'s rule, reworded,'));
  ok(f.quotations.length === 0 && f.pending_quotations.includes('a quoted rule of the second section'), 'a quotation broken from a section not yet consolidated is listed and waits', JSON.stringify(f));
  const done = OLD.replace('Here is a quoted rule of the second section,', 'Here is the second section\'s rule, reworded,').replace(' The earlier form said otherwise.', '');
  const d = check(OLD, done);
  ok(d.quotations.includes('a quoted rule of the second section'), 'a quotation broken in consolidated text is caught', JSON.stringify(d.quotations));
  const g = check(OLD, OLD.replace(' The term "a quoted rule of the second section" is used here.', ''));
  ok(g.quotations.length === 0, 'a quotation removed with its sentence is not a broken one', JSON.stringify(g.quotations));
}

// 7. a reference a consolidated section drops is listed for the reviewer and does not fail
{
  const f = check(OLD, OLD.replace('Here is a quoted rule of the second section, and §1.1 owns the term.', 'Here is a quoted rule of the second section.'));
  ok(f.references.dropped.some((d) => d.refs.includes('§1.1')), 'a dropped reference is listed', JSON.stringify(f.references.dropped));
  ok(failures(f) === 0, 'a dropped reference alone does not fail');
}

// 8. the rationale file (audit §276)
{
  const body = OLD.replace(' The term "a quoted rule of the second section" is used here.', '').replace(' The earlier form said otherwise.', '');
  const rat = ['# Rationale', '', 'Not normative.', '', '### 1.1 One', '', 'The term "a quoted rule of the second section" is used here, and §1.2 is why.', ''].join('\n');
  const f = check(OLD, body, rat);
  ok(failures(f) + f.rationale_headings.length === 0, 'a reason moved to the rationale file passes', JSON.stringify(f).slice(0, 300));
  ok(f.sections.find((s) => s.heading === '### 1.1 One').rationale_bytes > 0, 'the rationale bytes are counted per section');

  const g = check(OLD, body, rat.replace('### 1.1 One', '### 1.9 Nowhere'));
  ok(g.rationale_headings.includes('### 1.9 Nowhere'), 'a rationale heading 0.9 does not have is caught', JSON.stringify(g.rationale_headings));
  const ordered = ['# Rationale', '', '### 1.2 Two', '', 'x', '', '### 1.1 One', '', 'y', ''].join('\n');
  const h = check(OLD, body, ordered);
  ok(h.rationale_headings.includes('### 1.1 One'), 'rationale headings out of 0.9\'s order are caught', JSON.stringify(h.rationale_headings));

  const i = check(OLD, body, rat.replace('and §1.2 is why.', 'and §1.2 is why; the earlier form said otherwise.'));
  ok(i.history.some((x) => x.where === 'rationale'), 'history left in the rationale file is caught', JSON.stringify(i.history));
  const j = check(OLD, body, rat.replace('used here, and §1.2 is why.', 'used here.'));
  ok(j.references.dropped.length === 0, 'a reference kept by the normative text is not listed as dropped', JSON.stringify(j.references.dropped));
  const k = check(OLD, body.replace('A rule that §1.2 reads.', 'A rule.'), rat);
  ok(k.references.dropped.length === 0, 'a reference kept by the rationale file is not listed as dropped', JSON.stringify(k.references.dropped));
  const l = check(OLD, body, rat.replace('### 1.1 One', '### 1.1 One\n\nSee §8.8.'));
  ok(l.references.invented.includes('§8.8'), 'a reference invented in the rationale file is caught', JSON.stringify(l.references));
}

// 9. §6.4 is consolidated a line at a time (audit §277): a row still 0.9's is not
//    checked, a changed one is, and no other section gets that treatment
{
  const REG = (one, two) => ['# Title', '', '### 6.4 Calibration Registry', '', '| Parameter | V |', '|---|---|', one, two, ''].join('\n');
  const a1 = '| x_1 | 5, the earlier form having said 6 (§1.2) |', a2 = '| x_2 | 7, the earlier form having said 8 (§1.3) |';
  const f = check(REG(a1, a2), REG('| x_1 | 5 (§1.2) |', a2));
  ok(f.history.length === 0, 'a row still identical to 0.9 is not checked for history', JSON.stringify(f.history));
  const s = f.sections.find((x) => x.heading.startsWith('### 6.4'));
  ok(s.lines?.done === 1 && s.lines?.of === 2 && s.done_old_bytes === Buffer.byteLength(a1), 'the part done is counted by line', JSON.stringify(s));
  const g = check(REG(a1, a2), REG('| x_1 | 5, the earlier form gone (§1.2) |', a2));
  ok(g.history.length === 1, 'history left in a changed row is caught', JSON.stringify(g.history));
  const h = check(REG(a1, a2), REG('| x_1 | 5 |', a2));
  ok(h.references.dropped.some((d) => d.refs.join() === '§1.2'), 'only the changed row\'s references are compared', JSON.stringify(h.references.dropped));
  const other = (t) => t.replace('### 6.4 Calibration Registry', '### 6.5 Other');
  const i = check(other(REG(a1, a2)), other(REG('| x_1 | 5 (§1.2) |', a2)));
  ok(i.history.length === 1, 'any other section is checked whole', JSON.stringify(i.history));
}

// 10. the editing-rules file (audit §278): moved word for word, and counted as kept
{
  const RULE = 'A rule that §1.2 reads.';
  const body = OLD.replace(`${RULE} The earlier form said otherwise. `, '');
  const ed = (text, heading = '### 1.1 One') => ['# Editing rules', '', 'Its own preamble, in its own words.', '', heading, '', text, ''].join('\n');
  const f = check(OLD, body, null, ed(`${RULE} The earlier form said otherwise.`));
  ok(failures(f) + f.editing.length === 0, "0.9's words moved whole pass, their history included", JSON.stringify(f).slice(0, 300));
  ok(f.sections.find((s) => s.heading === '### 1.1 One').editing_bytes > 0, 'the moved bytes are counted');
  ok(f.references.dropped.length === 0, 'a reference kept by the editing file is not dropped', JSON.stringify(f.references.dropped));
  const g = check(OLD, body, null, ed('A rule that §1.2 consults.'));
  ok(g.editing.some((e) => /not 0\.9's words/.test(e)), 'a reworded rule is caught', JSON.stringify(g.editing));
  const h = check(OLD, body, null, ed(RULE, '### 1.2 Two'));
  ok(h.editing.some((e) => /not 0\.9's words/.test(e)), 'a rule filed under another section is caught', JSON.stringify(h.editing));
  const i = check(OLD, body, null, ed(RULE, '### 1.9 Nowhere'));
  ok(i.editing.some((e) => /outside 0\.9's order/.test(e)), 'a heading 0.9 does not have is caught', JSON.stringify(i.editing));
  // a quotation left standing in the editing file alone, its target reworded
  const Q = 'The term "a quoted rule of the second section" is used here.';
  const gone = OLD.replace(` ${Q}`, '').replace('Here is a quoted rule of the second section,', "Here is the second section's rule, reworded,");
  const k = check(OLD, gone, null, ed(Q));
  ok(k.quotations.length + k.pending_quotations.length === 0 && k.editing_quotations.length === 1, "a quotation standing in the editing file alone is listed as 0.9's", JSON.stringify(k));
  const l = check(OLD, gone, ['# Rationale', '', '### 1.1 One', '', Q, ''].join('\n'), ed(Q));
  ok(l.quotations.length === 1 && l.editing_quotations.length === 0, 'the same quotation standing in the rationale file as well is still caught', JSON.stringify(l));
}

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
