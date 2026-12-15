#!/usr/bin/env node
// Tests for tools/consolidate/compare-registry.mjs, on 0.9's own §6.4: each
// check is shown to fail on the defect it exists for, and the case it must not
// flag stays quiet.
//
//   node tools/test-compare-registry.mjs

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compare, rows, cells, numbers } from './consolidate/compare-registry.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OLD = readFileSync(join(ROOT, 'docs', 'AOI-spec-0.9.md'), 'utf8').split('\r\n').join('\n');

let passed = 0, failed = 0;
const ok = (cond, what, detail = '') => {
  if (cond) passed++;
  else { failed++; console.log(`FAIL ${what}${detail ? ` — ${detail}` : ''}`); }
};
const rowOf = (name) => {
  const l = rows(OLD).find((x) => x.startsWith(`| ${name} (`));
  if (!l) throw new Error(`no row ${name}`);
  return l;
};
/** 0.9 with one row rewritten. */
const withRow = (name, f) => {
  const l = rowOf(name), m = f(l);
  if (m === l) throw new Error(`the mutation of ${name} changed nothing`);
  return OLD.replace(l, () => m);
};
const fails = (name, f, re, what, rat = '') => {
  const r = compare(OLD, withRow(name, f), rat);
  ok(r.fails.some((x) => re.test(x)), what, JSON.stringify(r.fails));
};
// A row of few revisions, with its history clauses cut, is the clean baseline.
const clean = (l) => cells(l).length === 4
  ? `| ${cells(l)[0]} | ${cells(l)[1]} | ${cells(l)[2]} | **(iii) x** **(ii) y** **(iii) z** **(iii) w** **(iv) §5.2-L holds at 100 and 5** |`
  : l;

ok(rows(OLD).length === 51, '§6.4 of 0.9 has 51 rows', String(rows(OLD).length));
{
  const r = compare(OLD, OLD);
  ok(r.fails.length === 0 && r.done.length === 0, 'the same text passes and compares nothing');
}
{
  const r = compare(OLD, withRow('h_min', clean));
  ok(r.fails.length === 0 && r.done.length === 1, 'a shortened row with its values and markers passes', JSON.stringify(r.fails));
  ok(r.listed.some((x) => /references in neither file/.test(x)), 'what it dropped is listed for the reviewer');
}
fails('κ_R', (l) => l.replace('| 0.7, judged', '| 0.8, judged'), /value cell (adds 0\.8|drops 0\.7)/, 'a moved value is caught although 0.7 is also a version');
fails('h_min', (l) => l.replace('| 5 points |', '| 10 points |'), /value cell adds 10/, 'a moved value is caught in a short cell');
fails('s_base', (l) => l.replace('5 floor / 10 recommended', '5 floor'), /value cell drops 10/, 'a dropped second value is caught');
fails('h_min', (l) => clean(l).replace('**(iv) ', '**'), /markers/, 'a lost (iv) marker is caught');
fails('h_min', (l) => clean(l).replace('**(ii) y** **(iii) z**', '**(iii) z** **(ii) y**'), /markers/, 'markers out of order are caught');
fails('h_min', (l) => clean(l).replace('holds at 100 and 5', 'holds at 97 and 5'), /numbers 0\.9's row does not have: 97/, 'a number 0.9 does not have is caught');
fails('h_min', (l) => clean(l).replace('§5.2-L holds', '§5.2-Q holds'), /references 0\.9's row does not have: §5\.2-Q/, 'a reference 0.9 does not have is caught');
fails('h_min', (l) => clean(l).replace('**(ii) y**', '**(ii) y, the earlier form having said z**'), /history left/, 'history left in a row is caught');
fails('h_min', (l) => l.replace('| h_min (minimum identifiable', '| h_min (least identifiable'), /name cell moved/, 'a reworded name cell is caught');
fails('h_min', (l) => clean(l).replace(' | 5 points | fixed now | ', ' | 5 points | '), /cells against 4/, 'a lost cell is caught');
{
  const r = compare(OLD, OLD.replace(rowOf('h_min') + '\n', ''));
  ok(r.fails.some((x) => /^rows: 50/.test(x)), 'a lost row is caught', r.fails[0]);
}
{
  const r = compare(OLD, withRow('s_base', (l) => l.replace('5 floor / 10 recommended', '5 floor')), '', new Set(['s_base:10']));
  ok(!r.fails.some((x) => /drops 10/.test(x)) && r.listed.some((x) => /drops 10/.test(x)), '--allow moves a named drop to the list');
}
{
  const cut = ', **as Stage 4\'s single-FW part does (0.9)**';
  const withName = (f) => { const l = rows(OLD).find((x) => x.startsWith('| n_FW / n_model (')); return OLD.replace(l, () => f(l)); };
  const row = 'n_FW / n_model', text = withName((l) => l.replace(cut, ''));
  if (text === OLD) throw new Error('the cut changed nothing');
  const nameFails = (r) => r.fails.filter((x) => /name cell|cut-name/.test(x));
  ok(nameFails(compare(OLD, text)).length === 1, 'a cut in a name cell fails when nothing allows it');
  const r = compare(OLD, text, '', new Set(), new Map([[row, cut]]));
  ok(nameFails(r).length === 0 && r.listed.some((x) => /cut from the name cell/.test(x)), '--cut-name allows exactly the named cut and lists it', JSON.stringify(r.fails));
  ok(nameFails(compare(OLD, text, '', new Set(), new Map([[row, ' (0.9)']]))).length === 2, 'a cut larger than the one named fails');
  ok(nameFails(compare(OLD, withName((l) => l.replace(cut, '').replace('(panel size)', '(panel)')), '', new Set(), new Map([[row, cut]]))).length === 2, 'a rewording beside an allowed cut fails');
}
ok(JSON.stringify(numbers('C1 at 8,000 and L3, §6.4 (2), 1.645 · SE')) === JSON.stringify(['8,000', '1.645']), 'numbers() skips condition names, references and item labels', JSON.stringify(numbers('C1 at 8,000 and L3, §6.4 (2), 1.645 · SE')));

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
