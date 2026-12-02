#!/usr/bin/env node
// The self-test of tools/lib/localize.mjs: §4.4's localization predicate over
// §6.4's registered differ (audit §255).
//
//   node tools/test-localize.mjs
//
// Each case is one of §4.4's sentences, run both ways — the edit that should
// localize an injection does, and the nearest edit that should not, does not —
// because a predicate that says yes too often drives V's error observation
// rate to 1.0 with the cheapest edit an agent can make, which is the failure
// §4.4 was written against. The last block runs the predicate over the task
// trees themselves: every Repair task's reference implementation localizes all
// of its injections at every framework, and the starting tree localizes none.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { splitLines, align, intersects, keptShare, localize, RENAME_THRESHOLD } from './lib/localize.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let ran = 0;
let failures = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

// A one-file run: the starting text, the submitted text, and one injection per span.
const run1 = (start, submitted, spans, file = 'src/lib/a.ts') => localize({
  injections: spans.map(([s, e], k) => ({ inject_id: `i-${k + 1}`, file, line_start: s, line_end: e })),
  startText: (p) => (p === file ? start : null),
  startPaths: new Set([file]),
  submittedPaths: submitted === null ? null : [file],
  readSubmitted: () => submitted,
}).map((r) => r.localized);
const FIVE = 'one\ntwo\nthree\nfour\nfive\n';

// ---- the differ ------------------------------------------------------------------
check(JSON.stringify(splitLines('a\r\nb\nc\r\n')) === JSON.stringify(['a', 'b', 'c']),
  'a line terminator is not content: CRLF and LF split alike, and a final terminator closes the last line');
{
  const { hunks, matched } = align(['a', 'b', 'c', 'd'], ['a', 'x', 'c', 'd', 'e']);
  check(JSON.stringify(hunks) === JSON.stringify([{ from: 2, to: 2 }, { from: 5, to: 4 }]) && matched === 3,
    'a replaced line is a hunk removing it; a line appended is an insertion before line n+1, removing nothing',
    `hunks ${JSON.stringify(hunks)}, matched ${matched}`);
}
check(align(splitLines(FIVE), splitLines(FIVE.split('\n').join('\r\n'))).hunks.length === 0,
  'a file and its CRLF checkout align with no hunk — line endings are not an edit');
check(align(['x', 'y'], ['x', ' y']).hunks.length === 1,
  'whitespace inside a line is content: re-indenting a line is a hunk');
check(keptShare(['a', 'b', 'c', 'd'], ['a', 'b', 'q', 'r']) === 0.5 && keptShare([], ['a']) === 0,
  'the share kept is the common subsequence over the starting file\'s own line count');

// ---- the predicate, sentence by sentence ----------------------------------------
check(JSON.stringify(run1(FIVE, FIVE, [[3, 3]])) === '[false]',
  'an unchanged file localizes nothing');
check(JSON.stringify(run1(FIVE, 'one\ntwo\nTHREE\nfour\nfive\n', [[3, 3], [4, 4]])) === '[true,false]',
  'a hunk whose starting side is the span localizes it, and the line below it is not localized');
check(JSON.stringify(run1(FIVE, 'import x;\none\ntwo\nthree\nfour\nfive\n', [[1, 1], [2, 2]])) === '[false,false]',
  'an insertion upstream of the span is its own hunk and localizes nothing — not even a span at line 1 (§4.4)');
check(JSON.stringify(run1(FIVE, 'one\ntwo\nthree\nfour\nfive\nsix\n', [[5, 5]])) === '[false]',
  'an insertion downstream of the span, at the foot, localizes nothing');
check(JSON.stringify(run1(FIVE, 'one\ntwo\nthree\nnew\nfour\nfive\n', [[2, 4], [1, 3], [4, 5]])) === '[true,false,false]',
  'an insertion strictly inside a span localizes it; at the span\'s edge it is outside it');
check(JSON.stringify(run1(FIVE, 'one\ntwo\nback\nthree\nfour\nfive\n', [[2, 3]])) === '[true]',
  'a removal registered as the pair of surviving lines is localized by an insertion between them');
check(JSON.stringify(run1(FIVE, 'one\ntwo\nfour\nfive\n', [[3, 3], [2, 2], [4, 4]])) === '[true,false,false]',
  'a hunk that only removes the span\'s line localizes it, and its neighbours stay unlocalized');
check(JSON.stringify(run1(FIVE, 'one\ntwo\n  three\nfour\nfive\n', [[3, 3]])) === '[true]',
  'whitespace-sensitive: re-indenting the planted line localizes it');
check(JSON.stringify(run1(FIVE, FIVE.split('\n').join('\r\n'), [[3, 3]])) === '[false]',
  'a CRLF copy of the starting file localizes nothing');
check(JSON.stringify(run1(FIVE, 'entirely\nanother\nfile\n', [[1, 1], [3, 3], [5, 5]])) === '[true,true,true]',
  'a wholesale rewrite localizes every injection in the file — the over-count §7.5 bounds, not one the predicate removes');
check(JSON.stringify(run1(FIVE, null, [[3, 3]])) === '[false]',
  'a run that never submitted localizes nothing: the denominator stands and every injection reads false');

// Renames, moves and deletions.
{
  const start = 'a\nb\nc\nd\ne\nf\n';
  const many = (submitted, spans) => localize({
    injections: spans.map(([s, e], k) => ({ inject_id: `i-${k + 1}`, file: 'src/lib/old.ts', line_start: s, line_end: e })),
    startText: (p) => (p === 'src/lib/old.ts' ? start : p === 'src/keep.ts' ? 'k\n' : null),
    startPaths: new Set(['src/lib/old.ts', 'src/keep.ts']),
    submittedPaths: Object.keys(submitted),
    readSubmitted: (p) => submitted[p],
  });
  const moved = many({ 'src/keep.ts': 'k\n', 'src/new/place.ts': 'a\nb\nC\nd\ne\nf\n' }, [[3, 3], [5, 5]]);
  check(moved[0].localized && !moved[1].localized && /renamed or moved to src\/new\/place\.ts/.test(moved[0].how),
    'a file moved to a new path that keeps most of its lines is diffed there, and the span travels with it',
    JSON.stringify(moved));
  const tie = many({ 'src/b.ts': 'a\nb\nc\nd\nx\ny\n', 'src/a.ts': 'a\nb\nc\nd\nq\nr\n' }, [[5, 5]]);
  check(/moved to src\/a\.ts/.test(tie[0].how) && tie[0].localized,
    'two new paths keeping the same share: the one that sorts first is the rename', JSON.stringify(tie));
  const gone = many({ 'src/keep.ts': 'k\n', 'src/other.ts': 'a\nb\nzz\nyy\nxx\nww\n' }, [[1, 1], [6, 6]]);
  check(gone.every((r) => r.localized && /deleted/.test(r.how)),
    `a new path keeping under ${RENAME_THRESHOLD * 100}% of the lines is not the file: the file was deleted, which localizes every injection in it`,
    JSON.stringify(gone));
  const kept = many({ 'src/keep.ts': 'k\n', 'src/lib/old.ts': start, 'src/lib/copy.ts': start }, [[2, 2]]);
  check(!kept[0].localized && /its own path/.test(kept[0].how),
    'a file still at its path is diffed there, whatever copies of it the submission added', JSON.stringify(kept));
  let threw = false;
  try { localize({ injections: [{ inject_id: 'i-x', file: 'nowhere.ts', line_start: 1, line_end: 1 }], startText: () => null, startPaths: new Set(), submittedPaths: [], readSubmitted: () => '' }); } catch { threw = true; }
  check(threw, 'a record naming a file the starting repository does not hold is refused, not read as unlocalized');
}

// ---- over the task trees -----------------------------------------------------------
//
// The stub-green driver writes a task's reference files over its starting tree
// and submits, so that is the submitted tree a reference run grades: the
// starting tree with the reference laid over it. §4.5-c makes every injection
// fail a core test, so a reference that goes green has changed every span; a
// record whose span misses the line its reference repairs is caught here.
const FWS = ['react', 'vue', 'svelte', 'solid', 'angular'];
const walk = (dir, prefix = '') => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const rel = prefix ? `${prefix}/${e.name}` : e.name;
  if (e.isDirectory()) return e.name === 'node_modules' ? [] : walk(join(dir, e.name), rel);
  return e.isFile() ? [rel] : [];
}) : []);
let tasksSeen = 0;
for (const id of readdirSync(join(ROOT, 'tasks')).sort()) {
  const recPath = join(ROOT, 'tasks', id, 'injections.json');
  if (!existsSync(recPath)) continue;
  tasksSeen += 1;
  const { injections } = JSON.parse(readFileSync(recPath, 'utf8'));
  for (const fw of FWS) {
    const startDir = join(ROOT, 'tasks', id, 'start', fw, 'files');
    const refDir = join(ROOT, 'tasks', id, 'reference', fw, 'files');
    const startPaths = new Set(walk(startDir));
    const startText = (p) => (startPaths.has(p) ? readFileSync(join(startDir, p), 'utf8') : null);
    const self = localize({ injections, startText, startPaths, submittedPaths: [...startPaths], readSubmitted: startText });
    const refPaths = new Set(walk(refDir));
    const laid = localize({
      injections, startText, startPaths,
      submittedPaths: [...new Set([...startPaths, ...refPaths])].sort(),
      readSubmitted: (p) => readFileSync(refPaths.has(p) ? join(refDir, p) : join(startDir, p), 'utf8'),
    });
    const missed = laid.filter((r) => !r.localized);
    check(self.every((r) => !r.localized) && missed.length === 0,
      `${id} at ${fw}: the starting tree localizes none of its ${injections.length} injections, and the reference laid over it localizes all of them`,
      `${id} at ${fw}: starting tree localized ${self.filter((r) => r.localized).map((r) => r.inject_id).join(', ') || 'none'}; the reference missed ${missed.map((r) => `${r.inject_id} (${r.how})`).join('; ')}`);
  }
}
check(tasksSeen > 0, `${tasksSeen} task(s) carry injection records`, 'no task carries injection records, so the block above checked nothing');

// The upstream case on a real record: t-repair-todo's i-02 is an import planted
// at line 1 of src/lib/todo.ts.
{
  const startDir = join(ROOT, 'tasks', 't-repair-todo', 'start', 'react', 'files');
  const { injections } = JSON.parse(readFileSync(join(ROOT, 'tasks', 't-repair-todo', 'injections.json'), 'utf8'));
  const i02 = injections.filter((x) => x.inject_id === 'i-02');
  const text = readFileSync(join(startDir, 'src/lib/todo.ts'), 'utf8');
  const one = (submitted) => localize({
    injections: i02, startText: (p) => (p === 'src/lib/todo.ts' ? text : null), startPaths: new Set(['src/lib/todo.ts']),
    submittedPaths: ['src/lib/todo.ts'], readSubmitted: () => submitted,
  })[0];
  const above = one(`import { extra } from './extra';\n${text}`);
  const lines = splitLines(text);
  const fixed = one([lines[0].replace('./label', './store'), ...lines.slice(1)].join('\n') + '\n');
  check(i02.length === 1 && i02[0].line_start === 1 && !above.localized && fixed.localized,
    't-repair-todo i-02, planted at line 1: an import added above it does not localize it, and editing its line does',
    `above ${JSON.stringify(above)}, fixed ${JSON.stringify(fixed)}`);
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
