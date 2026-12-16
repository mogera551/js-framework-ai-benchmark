#!/usr/bin/env node
// Tests for tools/consolidate/build-1.0.mjs: what it refuses, and that the text is
// exactly the base with the recorded edits.
//
//   node tools/test-build-1.0.mjs
import { build, ledgerEntries } from './consolidate/build-1.0.mjs';

let passed = 0, failed = 0;
const ok = (c, what, d = '') => { if (c) passed += 1; else { failed += 1; console.log(`FAIL ${what}${d ? ` — ${d}` : ''}`); } };
const BASE = ['# Title', '', 'Status: 0.9.', '', '### 1.1 One', '', 'A rule. The same word, the same word.', '', '### 6.4 Calibration Registry', '', '| Parameter | V | Source | Rule |', '|---|---|---|---|', '| x_1 (a) | 5 | fixed now | **(ii)** why |', '', '## Appendix A — Kept', '', 'End.', ''].join('\n');
const IDS = ['§1.1, 1', '§1.1, 2'];
const change = (o = {}) => ({ id: '§1.1, 1', kind: 'owner', settled: 'a rule', ground: '§1.1', edits: [{ in: '1.1', find: 'A rule.', replace: 'The rule.' }], ...o });
const refused = (c, re, what) => { const r = build(BASE, [].concat(c), IDS); ok(r.problems.some((p) => re.test(p)), what, JSON.stringify(r.problems)); };

{
  const r = build(BASE, [], IDS);
  ok(r.text === BASE && !r.problems.length && r.open.length === 2, 'no change builds the base');
}
{
  const r = build(BASE, [change()], IDS);
  ok(r.text === BASE.replace('A rule.', 'The rule.') && !r.problems.length, 'an edit is applied and nothing else moves');
  ok(r.open.join() === '§1.1, 2', 'what is not settled is open');
}
{
  const r = build(BASE, [change({ id: 'title', edits: [{ in: 'title', find: 'Status: 0.9.', replace: 'Status: 1.0.' }] }), change({ id: 'x', edits: [{ in: 'Appendix A', find: 'End.', replace: 'The end.' }] })], IDS);
  ok(!r.problems.length && r.text.includes('Status: 1.0.') && r.text.includes('The end.'), 'the title block and the appendix can be named', JSON.stringify(r.problems));
}
{
  const r = build(BASE, [change(), change({ id: '§1.1, 2', edits: [{ in: '1.1', find: 'The rule.', replace: 'The one rule.' }] })], IDS);
  ok(!r.problems.length && r.text.includes('The one rule.') && !r.open.length, 'a later change reads the text the earlier one left');
}
refused(change({ edits: [{ in: '1.1', find: 'no such words', replace: 'x' }] }), /found 0 times/, 'an absent find is refused');
refused(change({ edits: [{ in: '1.1', find: 'same word', replace: 'x' }] }), /found 2 times/, 'an ambiguous find is refused');
refused(change({ edits: [{ in: '9.9', find: 'A', replace: 'B' }] }), /no section/, 'an unknown section is refused');
refused(change({ edits: [{ in: '1.1', find: 'A rule.', replace: 'A rule.' }] }), /changes nothing/, 'an empty edit is refused');
refused(change({ kind: 'taste' }), /kind "taste"/, 'an unknown kind is refused');
refused(change({ ground: ' ' }), /no ground/, 'a change without a ground is refused');
refused(change({ kind: 'user' }), /names no audit section/, 'a decision of the user has to cite the audit');
refused(change({ edits: [] }), /neither an edit/, 'a change that does nothing has to say why');
refused(change({ id: '§1.1, 9' }), /no such entry/, 'an entry the ledger does not have is refused');
refused([change(), change({ edits: [{ in: '1.1', find: 'The rule.', replace: 'x' }] })], /settled twice/, 'an entry is settled once');
refused(change({ edits: [{ in: '6.4', find: '| 5 |', replace: '| 6 |' }] }), /value cell moved/, 'a moved registered value is refused');
refused(change({ edits: [{ in: '6.4', find: 'x_1 (a)', replace: 'x_1 (b)' }] }), /name cell moved/, 'a moved row name is refused');
refused(change({ edits: [{ in: '6.4', find: '| fixed now |', replace: '|' }] }), /cells against 4/, 'a lost cell is refused');
{
  const r = build(BASE, [change({ edits: [{ in: '6.4', find: '**(ii)** why', replace: '**(ii)** the reason' }] })], IDS);
  ok(!r.problems.length, 'the rule cell of a row can be edited', JSON.stringify(r.problems));
}
{
  const B = BASE.replace('| 5 | fixed now', '| 5, the ground §9 states | fixed now');
  const e = (o) => build(B, [change({ edits: [{ in: '6.4', find: '5, the ground §9 states', replace: '5', ...o }] })], IDS);
  ok(e({}).problems.some((p) => /value cell moved/.test(p)), 'the prose of a value cell is refused unless the edit says so');
  ok(!e({ cell: 'prose' }).problems.length, 'the prose of a value cell can be cut where the edit says so', JSON.stringify(e({ cell: 'prose' }).problems));
  ok(e({ cell: 'prose', replace: '6' }).problems.some((p) => /a number of the value cell moved/.test(p)), 'a number moved under that name is refused');
  ok(build(B, [change({ edits: [{ in: '1.1', cell: 'prose', find: 'A rule.', replace: 'x' }] })], IDS).problems.some((p) => /is for the prose/.test(p)), 'the name is for §6.4 alone');
}
{
  const OBJ = 'registry@0123456789abcdef, settled';
  ok(!build(BASE, [change({ ground: OBJ, edits: [{ in: '6.4', cell: 'settled', find: 'x_1 (a) | 5', replace: 'x_1 (a) | 5, and 4 as settled' }] })], IDS).problems.length, 'a settled value can be stated after the registered one');
  ok(build(BASE, [change({ ground: 'the slice', edits: [{ in: '6.4', cell: 'settled', find: 'x_1 (a) | 5', replace: 'x_1 (a) | 5, and 4 as settled' }] })], IDS).problems.some((p) => /names no registry object/.test(p)), 'a settled value has to name the registry object');
  ok(build(BASE, [change({ ground: OBJ, edits: [{ in: '6.4', cell: 'settled', find: 'x_1 (a) | 5', replace: 'x_1 (a) | 4' }] })], IDS).problems.some((p) => /which stays/.test(p)), 'the registered figure cannot be replaced by it');
}
{
  const OBJ = 'registry@0123456789abcdef, settled';
  const B = BASE.replace('| 5 | fixed now', '| 5 of 7, its ground | fixed now');
  const prose = (to) => ({ in: '6.4', cell: 'prose', find: '5 of 7', replace: to });
  const settled = { in: '6.4', cell: 'settled', find: 'its ground', replace: 'its ground, and 4 as settled' };
  const run = (to, s = settled) => build(B, [change({ ground: OBJ, edits: [prose(to), s] })], IDS).problems;
  ok(!run('5 out of 7').length, 'one value cell can have its prose cut and a settled value stated', JSON.stringify(run('5 out of 7')));
  ok(run('5 out of 8').some((p) => /registered figures moved/.test(p)), 'a registered number moved beside a settled value is refused');
  ok(run('5').some((p) => /registered figures moved/.test(p)), 'a registered number lost beside a settled value is refused');
}
{
  const R = ['# Reasons', '', '### 1.1 One', '', 'Because of this.', ''].join('\n');
  const r = build(BASE, [change({ edits: [{ file: 'rationale', in: '1.1', find: 'this.', replace: 'that.' }] })], IDS, R);
  ok(!r.problems.length && r.rationale.includes('Because of that.') && r.text === BASE, 'an edit to the reasons leaves the rules alone', JSON.stringify(r.problems));
  const b = build(BASE, [change({ edits: [{ file: 'rationale', in: '6.4', find: 'x', replace: 'y' }] })], IDS, R);
  ok(b.problems.some((p) => /in the rationale file/.test(p)), 'a section the rationale file does not have is refused', JSON.stringify(b.problems));
}
ok(ledgerEntries('## Logged up to audit §278\n\n1. **a**\n2. b\n\n## §2.2\n\n1. c\n   1. nested\n\n## §9\n\n10. d\n').join('|') === 'first list, 1|first list, 2|§2.2, 1|§9, 10', 'the ledger is read entry by entry');

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
