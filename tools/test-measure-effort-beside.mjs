#!/usr/bin/env node
// The self-test of tools/measure-effort-beside.mjs (audit §338): its rank correlation and
// interval against known values, where it cuts a run, and which build it reads as the first.
//
//   node tools/test-measure-effort-beside.mjs
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';
import { CONTRACT, closingTokens, exactInterval, firstBuild, readH5, spearman, toFirstSubmission } from './measure-effort-beside.mjs';

guardArgs(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0; let failed = 0;
const check = (ok, name, detail = '') => { if (ok) passed += 1; else failed += 1; console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${ok || !detail ? '' : ` — ${detail}`}`); };
const near = (a, b, d) => Math.abs(a - b) <= d;

check(near(spearman([1, 2, 3, 4], [10, 20, 30, 40]), 1, 1e-12) && near(spearman([1, 2, 3, 4], [4, 3, 2, 1]), -1, 1e-12), 'an order and its reverse correlate at 1 and at -1');
check(near(spearman([106, 100, 86, 101, 99, 103, 97, 113, 112, 110], [7, 27, 2, 50, 28, 29, 20, 12, 6, 17]), -29 / 165, 1e-12), 'a worked example without ties comes out at -29/165');
check(near(spearman([1, 2, 2, 3], [1, 2, 3, 4]), 4.5 / Math.sqrt(4.5 * 5), 1e-12), 'ties take their mean rank');

const i5 = exactInterval(5, 10);
check(near(i5[0], 18.7, 0.05) && near(i5[1], 81.3, 0.05), 'the exact interval of 5 in 10 is 18.7 to 81.3', String(i5));
const [none, every] = [exactInterval(0, 20), exactInterval(20, 20)];
check(none[0] === 0 && near(none[1], 16.8, 0.05) && near(every[0], 83.2, 0.05) && every[1] === 100, 'and that of none and of all in 20 stops at 16.8 and at 83.2', `${none} / ${every}`);
check(exactInterval(0, 0) === null, 'no runs have no interval');

const call = (n) => ({ type: 'model.call', output_tokens: n });
const build = (type, ok, n = 1) => ({ type, ok, diagnostics: ok ? [] : Array.from({ length: n }, () => ({ code: 'TS1' })) });
const edit = { type: 'gen.edit', files: ['src/a.ts'], tokens_out: 5 };
const run = (events, over = {}) => ({ events, hints: [], green: true, usage: { calls: events.filter((e) => e.type === 'model.call').length, output_tokens: 0 }, ...over });

const twice = run([call(10), edit, call(20), build('harness.build', true), { type: 'exec.accept' }, call(400), edit, build('harness.build', true), { type: 'exec.accept' }, { type: 'run.end' }]);
const cut = toFirstSubmission(twice);
check(cut.usage.output_tokens === 30 && cut.usage.calls === 2 && cut.events.at(-1).type === 'exec.accept', 'a run cut at its first submission keeps the tokens and calls up to it', JSON.stringify(cut.usage));
check(twice.events.length === 10, 'and the run itself is not changed');
const said = (...x) => ({ type: 'exec.accept', core: x.map((passed) => ({ passed })) });
check(closingTokens(run([call(10), said(false), call(20), said(true), call(3)])) === 3 && closingTokens(run([call(10), said(false), call(20)])) === 0, 'the closing message is the calls after the submission that passed, and a run with none has none');

const early = run([build('exec.build', false), edit, build('exec.build', true), build('harness.build', true), { type: 'exec.accept' }]);
check(firstBuild(early).ok === true, 'a build of the starting tree, before anything is written, is not the first build');
check(firstBuild(run([call(1)])) === null, 'a run that wrote nothing has none');

const mixed = [
  early,
  run([edit, build('exec.build', false), edit, build('harness.build', true), { type: 'exec.accept' }]),
  run([edit, build('harness.build', false), { type: 'exec.accept' }, build('exec.build', true)], { hints: [{}] }),
  run([edit, build('exec.build', false, 0), build('harness.build', true)]),
];
const h5 = readH5(mixed);
check(h5.first_build_failed.runs === 2 && h5.first_build_failed.of === 4, 'a first build counts as failed with diagnostics and not without', JSON.stringify(h5.first_build_failed));
check(h5.of_them_green_with_no_hint.runs === 1 && h5.of_them_green_with_no_hint.of === 2, 'of them a run given a hint is not one that repaired itself');
check(h5.built_before_submitting.runs === 3, 'a build after the first submission is not one before it', JSON.stringify(h5.built_before_submitting));

// The record: the registered reading it stands beside, and every run it names.
const main = JSON.parse(readFileSync(join(ROOT, 'corpus', 'effort-1.1.json'), 'utf8')); const beside = JSON.parse(readFileSync(join(ROOT, 'corpus', 'effort-1.1-beside.json'), 'utf8'));
check(beside.registered.h4.points.length === 10 && beside.registered.h4.points.every((p) => p.effort_percent === main.each_model[p.model].index[p.framework].percent), "the record's ten effort indices are the registered reading's own");
check(beside.after_the_fact.contract.runs_cut_at_their_first_submission === Object.values(CONTRACT).flat().length, 'and it cut every run named as the contract\'s');
if (existsSync(join(ROOT, 'traces', 'runs', 'effort-1.1-claude-opus-5-5'))) {
  const first = (model, name) => JSON.parse(readFileSync(join(ROOT, 'traces', 'runs', `effort-1.1-${model}`, `${name}.json`), 'utf8')).events.filter((e) => e.type === 'harness.build' || e.type === 'exec.accept');
  const named = Object.entries(CONTRACT).flatMap(([m, names]) => names.map((n) => [n, first(m, n)]));
  check(named.every(([, e]) => e[0].ok && e[1].core.some((c) => !c.passed) && e.length > 2), 'each of those runs submitted a tree that built, was not green, and submitted again', named.filter(([, e]) => !e[0].ok || e.length <= 2).map(([n]) => n).join(', '));
}

console.log(`\n${passed}/${passed + failed} passed`);
process.exit(failed ? 1 : 0);
