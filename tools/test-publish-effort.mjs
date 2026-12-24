#!/usr/bin/env node
// The self-test of what 1.1 publishes of its effort comparison (audit §339): the tables of
// tools/publish-effort.mjs say what the records say, the registration is the commit's own
// text, and tools/effort-verify.mjs, which shares no code with the reader, both agrees with
// it and sees a figure that is not the traces'.
//
//   node tools/test-publish-effort.mjs
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { guardArgs } from './lib/cli.mjs';
import { PAGE, REGISTRATION, RUNS, SET, blocks, fill, section } from './publish-effort.mjs';
import { readRun, read, table, tTails, verifyEffort } from './effort-verify.mjs';
import { FRAMEWORKS, fOf, indexOf, pairsOf, permutationP } from './measure-effort.mjs';

guardArgs(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0; let failed = 0;
const check = (ok, name, detail = '') => { if (ok) passed += 1; else failed += 1; console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${ok || !detail ? '' : ` — ${detail}`}`); };
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const text = (p) => readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const json = (p) => JSON.parse(text(p));

// ---- the page -----------------------------------------------------------------------------
const record = json('corpus/effort-1.1.json'); const page = text(PAGE); const tables = blocks();
check(fill(page, tables) === page, 'the page holds the tables the records give');
check(page.replace(/<!-- generated:main -->[\s\S]*?<!-- \/generated -->/, '') !== page && throws(() => fill(page.replace(/<!-- generated:main -->[\s\S]*?<!-- \/generated -->/, ''), tables), /no place for the table main/), 'a page without a table\'s place is refused');
check(throws(() => fill(`${page}\n<!-- generated:other -->\n<!-- /generated -->\n`, tables), /does not make/), 'and one that asks for a table nobody makes');
check(tables.pairs.split('\n').length - 2 === record.departure_337.stated.pairs.length, 'the pairs named are those both readings have, and no other', tables.pairs);
check(FRAMEWORKS.every((f) => { const x = record.main.index[f].percent; return tables.main.includes(`${x > 0 ? '+' : '−'}${Math.abs(x).toFixed(1)}%`); }), 'each framework\'s index is in the main table');
// The figures the prose repeats.
const says = (s) => page.replace(/\s+/g, ' ').includes(s);
const beside = json('corpus/effort-1.1-beside.json'); const h5 = beside.registered.h5; const failedBuilds = FRAMEWORKS.reduce((s, f) => s + h5[f].both.first_build_failed.runs, 0); const hints = FRAMEWORKS.map((f) => beside.registered.given_a_hint[f].both.runs);
check(says(`(F ${record.continuous_change_arm.growth.f}, p ${record.continuous_change_arm.growth.p})`), 'the prose gives the arm\'s F and p');
check(says(`the rank correlation is ${beside.registered.h4.spearman} over ten points`), 'and H4\'s value');
check(says(`In ${failedBuilds} runs the first build failed with messages, and all ${failedBuilds} were`) && FRAMEWORKS.every((f) => h5[f].both.of_them_green_with_no_hint.runs === h5[f].both.first_build_failed.runs), 'and H5\'s count, every one of them right with no hint');
check(says(`in ${hints.reduce((a, b) => a + b, 0)} of the 600 runs, ${hints[0]} of them Angular's`), 'and the hints given');
check(says(`In 31 of Vue's 120 runs the first build failed`) && h5.vue.both.first_build_failed.runs === 31, 'and Vue\'s first builds');
const set = json(SET);
check(set.sessions.every((s) => says(`${s.runs} at \`${s.commit.slice(0, 12)}\``)) && set.sessions.reduce((n, s) => n + s.runs, 0) === set.sources.traces.traces, 'and the commits the runs were made at, whose runs are all of them');

// ---- the registration -----------------------------------------------------------------------
const reg = text(REGISTRATION); const show = (c, p) => execFileSync('git', ['-C', ROOT, 'show', `${c}:${p}`], { encoding: 'utf8', maxBuffer: 1 << 28 }).replace(/\r\n/g, '\n');
const then = show('57193b3c', 'docs/AOI-spec-1.1-draft.md');
const body = (t) => t.split('\n').slice(1).join('\n');
check(reg.includes(body(section(then, '### Pre-registration, second part', ['### ']))) && reg.includes(body(section(then, '### Pre-registration (2026-12-19', ['### Pre-registration, second part']))), 'both parts are the text of the commit that put them in force');
check(show('57193b3c', 'tools/measure-effort.mjs').split('\n').filter((l) => l.startsWith('// THE ')).every((l) => reg.includes(l.slice(3))), 'and the reading is that commit\'s');
check(section('a\n### x\n1\n### y\n2', '### x', ['### ']) === '### x\n1' && throws(() => section('a', '### x', []), /no line starts/), 'a section runs to the next heading, and one that is not there is refused');

// ---- the second computation -------------------------------------------------------------------
check(Math.abs(tTails(2.144787, 14) - 0.05) < 1e-5 && Math.abs(tTails(2.364624, 7) - 0.05) < 1e-5 && Math.abs(tTails(0, 5) - 1) < 1e-9, 'its t has the known 5% points');
const some = Array.from({ length: 12 }, (_, i) => FRAMEWORKS.map((_, j) => 7 + Math.sin(i * 7 + j * 3) / 4 + j / 20)); const mine = read(some);
check(Math.abs(mine.f - fOf(some)) < 1e-9 && mine.p === permutationP(some) && JSON.stringify(mine.index) === JSON.stringify(FRAMEWORKS.map((f) => indexOf(some)[f].percent)), 'on a made-up table it gives the reader\'s indices, F and p', `${mine.f} ${fOf(some)} ${mine.p} ${permutationP(some)}`);
check(pairsOf(some).every((x, i) => mine.pairs[i].pair === x.pair.join(' and ') && mine.pairs[i].difference === x.difference_percent && Math.abs(mine.pairs[i].holm - x.p_holm) < 1e-4), 'and its pairs');
const call = (n) => ({ type: 'model.call', output_tokens: n }); const trace = (events, harness = 'self@x') => ({ run: { task: { id: 't' }, framework: { name: 'vue' }, model: { name: 'm' }, prompt_variant: 'v1', seed: 1, components: { harness } }, events: [...events, { type: 'run.end', status: 'green' }] });
const no = { type: 'agent.rejected', tool: 'write_files' };
check(readRun(trace([call(10), no, no, call(7), { type: 'agent.rejected', tool: 'build' }, call(5)])).effort === 12, 'a call whose write was refused is left out once, and a call refused at another tool is not');
const test = { type: 'exec.test', passed: ['a'], failed: ['b'] };
check(readRun(trace([{ type: 'gen.edit' }, test], 'self@1a3b0e0586aca89e')).blind && !readRun(trace([test, { type: 'gen.edit' }], 'self@1a3b0e0586aca89e')).blind && !readRun(trace([{ type: 'gen.edit' }, test])).blind, 'a run of the departure failed a test after it wrote, under the first harness');
check(JSON.stringify(table([{ task: 't', framework: 'vue', model: 'a', wording: 'v1', effort: Math.E }, { task: 't', framework: 'vue', model: 'a', wording: 'v2', effort: Math.E ** 3 }, { task: 't', framework: 'vue', model: 'b', wording: 'v1', effort: Math.E ** 6 }, ...FRAMEWORKS.slice(0, 4).map((f) => ({ task: 't', framework: f, model: 'a', wording: 'v1', effort: Math.E }))], ['t'])[0].map((x) => Math.round(x * 1e6) / 1e6)) === '[1,1,1,1,4]', 'a cell is the mean over the models of the mean over the wordings');
if (existsSync(join(ROOT, 'traces', 'runs', record.dirs[0]))) {
  const whole = verifyEffort(ROOT); check(whole.ok && whole.runs === 1000, 'the traces give the record', whole.problems.slice(0, 3).join('; '));
  const other = structuredClone(record); other.main.index.svelte.percent += 0.1; other.main.pairs[0].p_holm += 0.01;
  const seen = verifyEffort(ROOT, undefined, { record: other }); check(!seen.ok && seen.problems.length === 2, 'an index and a p moved in the record are both seen', seen.problems.join('; '));
  const csv = text(RUNS).split('\n'); const cells = csv[5].split(','); cells[11] = String(Number(cells[11]) + 1); csv[5] = cells.join(',');
  check(verifyEffort(ROOT, undefined, { csv: csv.join('\n') }).problems.length === 1, 'and so is one run\'s effort in the list');
} else console.log('--    the runs are not under traces/runs: the record is not worked out from them here');

console.log(`\n${passed}/${passed + failed} passed`);
process.exit(failed ? 1 : 0);
