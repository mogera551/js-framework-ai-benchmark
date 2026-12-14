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
  ok(f.quotations.includes('a quoted rule of the second section'), 'a broken quotation is caught', JSON.stringify(f.quotations));
  const g = check(OLD, OLD.replace(' The term "a quoted rule of the second section" is used here.', ''));
  ok(g.quotations.length === 0, 'a quotation removed with its sentence is not a broken one', JSON.stringify(g.quotations));
}

// 7. a reference a consolidated section drops is listed for the reviewer and does not fail
{
  const f = check(OLD, OLD.replace('Here is a quoted rule of the second section, and §1.1 owns the term.', 'Here is a quoted rule of the second section.'));
  ok(f.references.dropped.some((d) => d.refs.includes('§1.1')), 'a dropped reference is listed', JSON.stringify(f.references.dropped));
  ok(failures(f) === 0, 'a dropped reference alone does not fail');
}

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
