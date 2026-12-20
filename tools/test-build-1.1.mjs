#!/usr/bin/env node
// Tests for tools/consolidate/build-1.1.mjs: the ledger it reads off the draft, how a
// change closes an item, and what it refuses beyond build-1.0.mjs.
//
//   node tools/test-build-1.1.mjs
import { build, ledgerItems } from './consolidate/build-1.1.mjs';

let passed = 0, failed = 0;
const ok = (c, what, d = '') => { if (c) passed += 1; else { failed += 1; console.log(`FAIL ${what}${d ? ` — ${d}` : ''}`); } };

const DRAFT = [
  '# Draft', '', '## Disposition', '', '### The issues', '',
  '| Issue | Step | Note |', '|---|---|---|',
  '| #6 tasks at the ceiling | 2, 4 | x |', '| #23 I\'s detection rate | 2, 3 | y |', '',
  '### The carried items', '', '| Item | Where |', '|---|---|',
  '| 1 | #26 |', '| 7, 8, 12 | #25 |', '| The instruments list | #33 |', '',
  '## Work order', '', '| Item | Where |', '|---|---|', '| 99 | not a ledger row |', '',
].join('\n');
const ITEMS = ledgerItems(DRAFT);
ok(ITEMS.join() === '#6,#23,carry-forward 1,carry-forward 7,carry-forward 8,carry-forward 12,instruments list',
  'the ledger is the issues and the carried items, a row of several items split, other tables not read', ITEMS.join());

const BASE = ['# Title', '', 'Status: 1.0.', '', '### 2.3 Hints', '', 'A rule. The same word, the same word.', '', '### 6.4 Calibration Registry', '', '| Parameter | V | Source | Rule |', '|---|---|---|---|', '| x_1 (a) | 5 | fixed now | **(ii)** why |', ''].join('\n');
const change = (o = {}) => ({ id: 'a change', kind: 'owner', settled: 'a rule', ground: '§2.3', items: ['#6'], edits: [{ in: '2.3', find: 'A rule.', replace: 'The rule.' }], ...o });
const refused = (c, re, what) => { const r = build(BASE, [].concat(c), ITEMS); ok(r.problems.some((p) => re.test(p)), what, JSON.stringify(r.problems)); };

{
  const r = build(BASE, [], ITEMS);
  ok(r.text === BASE && !r.problems.length && r.open.length === ITEMS.length, 'no change builds the base and leaves every item open');
}
{
  const r = build(BASE, [change(), change({ id: 'closing', items: ['#6', '#23'], closes: { '#6': 'settled' }, edits: [{ in: '2.3', find: 'The rule.', replace: 'The one rule.' }] })], ITEMS);
  ok(!r.problems.length && r.text.includes('The one rule.'), 'edits apply in order', JSON.stringify(r.problems));
  ok(!r.open.includes('#6') && r.open.includes('#23') && r.closed.get('#6').id === 'closing', 'an item closed by a change is no longer open; one only touched stays open');
  ok(r.touched.get('#6').join() === 'a change,closing' && r.touched.get('#23').join() === 'closing', 'the changes touching an item are listed');
}
{
  const r = build(BASE, [change({ items: ['carry-forward 7'], closes: { 'carry-forward 7': 'carried' }, open: 'an encoding for a removal', no_edit: 'nothing in the text', edits: undefined })], ITEMS);
  ok(!r.problems.length && r.closed.get('carry-forward 7').how === 'carried', 'an item carried with what stays open, and no edit with its reason', JSON.stringify(r.problems));
}
{
  const r = build(BASE, [change({ items: ['#23'], closes: { '#23': 'declined' }, ground: 'not in scope: §1', no_edit: 'nothing', edits: undefined })], ITEMS);
  ok(!r.problems.length && r.closed.get('#23').how === 'declined', 'an item declined, its reason in the ground');
}
refused(change({ items: ['#99'] }), /no item "#99"/, 'an item the ledger does not have is refused');
refused(change({ closes: { '#23': 'settled' } }), /without listing it/, 'an item closed that the change does not list is refused');
refused(change({ closes: { '#6': 'done' } }), /not one of settled, carried, declined/, 'a way of closing that is not one of the three is refused');
refused(change({ closes: { '#6': 'carried' } }), /without saying what stays open/, 'carried without what stays open is refused');
refused([change({ closes: { '#6': 'settled' } }), change({ id: 'again', closes: { '#6': 'settled' }, edits: [{ in: '2.3', find: 'The rule.', replace: 'A rule!' }] })], /closes "#6" again/, 'an item closed twice is refused');
refused(change({ closes: { '#77': 'settled' }, items: ['#6'] }), /which the ledger does not have/, 'closing an item the ledger does not have is refused');
refused(change({ items: 'x' }), /not a list/, 'items that are not a list are refused');
// build-1.0's refusals pass through
refused(change({ edits: [{ in: '2.3', find: 'same word', replace: 'x' }] }), /found 2 times/, 'an ambiguous find is refused, as in 1.0');
refused(change({ kind: 'user' }), /names no audit section/, 'a decision of the user cites the audit, as in 1.0');
refused(change({ edits: [{ in: '6.4', find: '| 5 |', replace: '| 6 |' }] }), /value cell moved/, 'a registered value does not move, as in 1.0');
{
  const r = build(BASE, [change({ edits: [{ in: '6.4', cell: 'name', find: 'x_1 (a)', replace: 'x_1 (b)' }] })], ITEMS);
  ok(!r.problems.length && r.text.includes('| x_1 (b) | 5 |'), 'a row\'s name cell moves when the edit says so', JSON.stringify(r.problems));
}
refused(change({ edits: [{ in: '6.4', find: 'x_1 (a)', replace: 'x_1 (b)' }] }), /name cell moved/, 'a name cell does not move unmarked');
refused(change({ edits: [{ in: '6.4', cell: 'name', find: 'x_1 (a) | 5', replace: 'x_1 (b) | 6' }] }), /outside the name cell/, 'a name-cell edit that reaches the value is refused');

console.log(`${passed + failed} checks, ${failed} failing`);
process.exit(failed ? 1 : 0);
