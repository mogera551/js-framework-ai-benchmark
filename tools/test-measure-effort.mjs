#!/usr/bin/env node
// The self-test of tools/measure-effort.mjs (audit §334), the reading 1.1's
// pre-registration fixes for the effort of reaching green.
//
//   node tools/test-measure-effort.mjs
//
// Its statistics are held to values worked out elsewhere and to what they promise: a
// table of noise is read as separated about one time in twenty, and a planted difference
// is found. Its layout is held to made-up runs: a refused write's tokens are left out, a
// run that is not green is not read, and a task short of green runs at one framework is
// left out at all five.
import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { SILENT_HARNESS } from './lib/effort-1.1.mjs';
import { fOf, permutationP, stream, tP, t95, pairsOf, effortOf, failedBlind, precondition, layout, indexOf, readEffort, readArm, onTheseTasks, runToRunSd, designShare, FRAMEWORKS, RULE } from './measure-effort.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let ran = 0; let failures = 0;
const check = (ok, why, saw = '') => { ran += 1; if (ok) console.log(`ok    ${why}`); else { failures += 1; console.log(`FAIL  ${why}${saw === '' ? '' : ` — ${saw}`}`); } };
const near = (a, b, d) => Math.abs(a - b) <= d;

// ---- the statistics
// Rows 1 2 6 / 2 4 6 / 3 6 9: columns' mean square 19, rows × columns' 0.5.
check(near(fOf([[1, 2, 6], [2, 4, 6], [3, 6, 9]]), 38, 1e-9), 'F of a table small enough to work by hand', fOf([[1, 2, 6], [2, 4, 6], [3, 6, 9]]));
check(near(tP(2.262157, 9), 0.05, 1e-6) && near(tP(2.977, 14), 0.01, 1e-4) && near(tP(0, 5), 1, 1e-12), "Student's t: the tables' 5% point at 9 degrees and 1% point at 14");
check(near(t95(9), 2.262157, 1e-5) && near(t95(14), 2.144787, 1e-5), 'the 95% points come back');
const u = stream(5); const z = () => Math.sqrt(-2 * Math.log(u() || 1e-12)) * Math.cos(2 * Math.PI * u());
const noise = (T, plant = 0) => Array.from({ length: T }, () => { const task = 3 * z(); return FRAMEWORKS.map((_, i) => task + 0.2 * z() + (i === 0 ? plant : 0)); });
let false_ = 0; let found = 0;
for (let i = 0; i < 400; i++) if (permutationP(noise(12), { draws: 400, seed: i }) <= 0.05) false_ += 1;
for (let i = 0; i < 100; i++) if (permutationP(noise(12, 0.35), { draws: 400, seed: i }) <= 0.05) found += 1;
check(false_ >= 8 && false_ <= 34, 'tables of noise are read as separated about one time in twenty', `${false_} of 400`);
check(found >= 90, 'a planted difference is found', `${found} of 100`);
const one = noise(12, 0.2); check(permutationP(one) === permutationP(one), 'the same table gives the same p each time');
const pairs = pairsOf(noise(12, 0.6));
check(pairs.length === 10 && pairs.filter((p) => p.separated).every((p) => p.pair[0] === 'angular') && pairs.filter((p) => p.separated).length === 4, 'the planted framework is named against each other one, and no other pair', pairs.filter((p) => p.separated).map((p) => p.pair.join('-')).join(' '));
check(pairs.every((p) => p.p_holm >= p.p), "Holm's adjustment lowers no p");

// ---- a run's effort
const run = (events, usage = { calls: 3, output_tokens: 600 }) => ({ file: 'x', task: 't', type: 'Generation', framework: 'vue', model: { name: 'm' }, variant: 'v1', seed: '1', green: true, hints: [], usage, events });
const call = (n) => ({ type: 'model.call', output_tokens: n });
const refused = { type: 'agent.rejected', tool: 'write_files', reason: 'bad_arguments' };
const r = effortOf(run([call(100), { type: 'agent.step', tool: 'read' }, call(300), refused, refused, call(200), { type: 'gen.edit', files: ['a'], tokens_out: 120 }]));
check(r.output === 300 && r.output_all === 600 && r.refused_calls === 1 && r.written === 120, "a call whose write was refused is left out once, and kept in the reading beside", JSON.stringify(r));
check(effortOf(run([call(100), { ...refused, tool: 'submit' }, call(500)])).output === 600, 'a refused call of another tool stays in');
let threw = false; try { effortOf(run([], null)); } catch { threw = true; } check(threw, 'a trace without usage is refused where no ledger entry is given');
check(effortOf(run([{ type: 'gen.edit', tokens_out: 7 }], null), { output_tokens: 50, calls: 2, api_ms: 9 }).output === 50, "a trace without usage takes its ledger entry's");

// ---- the departure's runs (audit §337)
const under = (self, events) => ({ ...run(events), stamps: { harness: `unfrozen — tools/harness.mjs differs; self@${self}` } });
const wrote = { type: 'gen.edit', files: ['a'], tokens_out: 5 }; const fails = { type: 'exec.test', passed: ['x'], failed: ['y'] }; const passes = { type: 'exec.test', passed: ['x', 'y'], failed: [] };
check(failedBlind(under(SILENT_HARNESS, [call(1), fails, wrote, fails, wrote, passes])) && failedBlind(under(SILENT_HARNESS, [wrote, { type: 'exec.test', passed: [], failed: [] }])), 'a run whose own code failed a shipped test, or left the tests nothing to load, under the harness that did not say why is known');
check(!failedBlind(under(SILENT_HARNESS, [call(1), fails, wrote, passes])) && !failedBlind(under(SILENT_HARNESS, [wrote, call(1)])) && !failedBlind(under('0'.repeat(16), [wrote, fails])) && !failedBlind(run([wrote, fails])), 'one that failed only on the starting tree, one that ran no test, and one under another harness are not');

// ---- the layout
const rows = []; const TASKS = Array.from({ length: 11 }, (_, i) => `t-${String(i).padStart(2, '0')}`);
TASKS.forEach((task, i) => { for (const framework of FRAMEWORKS) for (const model of ['a', 'b']) for (const wording of ['v1', 'v2']) for (const seed of ['1', '2']) { const o = Math.exp(7 + i / 5 + (framework === 'angular' ? 0.4 : 0) + 0.03 * z()); rows.push({ task, type: i < 4 ? 'Generation' : 'Migration', framework, model, wording, seed, green: true, output: o, output_all: o, written: 10, calls: 3, api_ms: 1000 }); } });
const whole = readEffort(rows);
check(whole.main.separated && whole.main.pairs.filter((p) => p.separated).length === 4 && near(whole.main.index.angular.percent, 100 * (Math.exp(0.32) - 1), 2), "a framework's planted 0.4 comes back as its index against the five's mean", JSON.stringify(whole.main.index.angular));
check(whole.making_a_page.tasks.length === 4 && whole.changing_a_page.tasks.length === 7 && whole.every_task === undefined, 'making a page and changing one are told apart');
// Two more tasks, of the first measurement, that say the opposite: they are read beside
// the main test and do not enter it.
const old = ['t-90', 't-91'].flatMap((task) => rows.filter((x) => x.task === 't-05').map((x) => ({ ...x, task, output: x.framework === 'angular' ? x.output / 20 : x.output })));
const both = readEffort([...rows, ...old], { newTasks: TASKS });
check(JSON.stringify(both.main) === JSON.stringify(whole.main) && both.tasks_tested.length === 11 && both.every_task.tasks === 13 && both.every_task.index.angular.percent < whole.main.index.angular.percent && both.tasks_of_the_first_measurement.index.angular.percent < 0, "the first measurement's tasks are read beside the main test and do not move it");
check(readEffort([...rows, ...old], { newTasks: TASKS.slice(0, 9) }).main.tested === false, 'with nine new tasks nothing is tested, however many earlier ones there are');
const spoiled = rows.map((x) => (x.task === 't-03' && x.framework === 'svelte' && x.model === 'b' && !(x.wording === 'v1' && x.seed === '1') ? { ...x, green: false } : x));
const p = precondition(spoiled, ['a', 'b']);
check(p.kept.length === 10 && p.left_out.length === 1 && p.left_out[0].task === 't-03' && /svelte × b: 1 of 4/.test(p.left_out[0].short[0]), 'a task short of green runs at one framework and model is left out for all, and says where');
const oneMiss = rows.map((x, i) => (i === 0 ? { ...x, green: false, output: 1e9 } : x));
check(readEffort(oneMiss).tasks_compared.length === 11 && readEffort(oneMiss).not_green === 1 && near(layout(oneMiss, ['t-00'], ['a', 'b'])[0][0], layout(rows, ['t-00'], ['a', 'b'])[0][0], 0.05), 'a run that is not green is counted and not read, and its task stays at three of four');
check(near(runToRunSd(rows), 0.03, 0.004), "the runs' noise comes back", runToRunSd(rows));
const few = designShare(whole, { tasks: 10, seeds: 2, sims: 100, draws: 100 }); const flat = designShare({ ...whole, by_task_percent: Object.fromEntries(TASKS.map((x) => [x, Object.fromEntries(FRAMEWORKS.map((y) => [y, 0]))])) }, { tasks: 10, seeds: 2, sims: 400, draws: 100 });
check(few === 1 && flat < 0.1, 'a design finds a difference every task shows, and none where there is none', `${few}, ${flat}`);
const hinted = rows.map((x) => (x.seed === '2' && x.framework === 'vue' ? { ...x, hinted: true, output: x.output * 3 } : x));
const h = readEffort(hinted);
check(h.runs_given_a_hint === 44 && h.main.index.vue.percent > 30 && h.without_the_hinted_runs.tasks === 11 && Math.abs(h.without_the_hinted_runs.index.vue.percent - whole.main.index.vue.percent) < 3, 'the runs given a hint are counted, and the reading without them is given');
// The departure (audit §337): four runs of vue's, over two tasks, spent forty times theirs, blind. The
// registered reading keeps them; the one beside leaves them out; what is stated is what
// both have — angular's planted difference, and not one the two runs made or hid.
const blinded = rows.map((x) => (x.framework === 'vue' && x.seed === '2' && x.wording === 'v1' && ['t-02', 't-07'].includes(x.task) ? { ...x, blind: true, output: x.output * 40 } : x));
const dep = readEffort(blinded); const named = (m) => m.pairs.filter((x) => x.separated).map((x) => x.pair.join(' and '));
check(whole.departure_337 === undefined && dep.departure_337.runs_left_out === 4 && dep.main.index.vue.percent > whole.main.index.vue.percent + 8 && Math.abs(dep.departure_337.without_them.index.vue.percent - whole.main.index.vue.percent) < 2, 'the runs that failed blind are in the registered reading and out of the one beside, which is given only where there are such runs', JSON.stringify([dep.main.index.vue, dep.departure_337.without_them.index.vue]));
check(dep.departure_337.stated.separated === (dep.main.separated && dep.departure_337.without_them.separated) && dep.departure_337.stated.pairs.length === 3 && !dep.departure_337.stated.pairs.includes('angular and vue') && named(dep.departure_337.without_them).includes('angular and vue') && !named(dep.main).includes('angular and vue'), 'a pair is stated only where both readings name it', JSON.stringify([named(dep.main), named(dep.departure_337.without_them), dep.departure_337.stated]));
const made = readEffort(rows.map((x) => { const o = x.framework === 'angular' ? x.output / Math.exp(0.4) : x.output; return x.framework === 'vue' && x.seed === '2' ? { ...x, blind: true, output: o * 5 } : { ...x, output: o }; }));
check(made.main.separated && !made.departure_337.without_them.separated && made.departure_337.stated.separated === false && made.departure_337.stated.pairs.length === 0, 'a difference the blind runs alone make is in the registered reading and is not stated', JSON.stringify(made.departure_337.stated));
check(readEffort(rows.filter((x) => x.task < 't-09')).main.tested === false, 'with nine tasks nothing is tested');
check(indexOf(layout(rows, TASKS, ['a'])).react.percent < 0 && onTheseTasks(rows, TASKS, ['a', 'b']).ratio > 3, 'on these tasks alone the planted difference stands over the noise of the runs');

// ---- the continuous-change arm
// Eight blocks of five series; every stage's own size is its own, and vue's grows 15% a stage more.
const armRows = (more, noise_ = 0.03) => { const out = []; for (const model of ['a', 'b']) for (const wording of ['v1', 'v2']) for (const seed of ['1', '2']) for (const framework of FRAMEWORKS) for (const stage of [1, 2, 3, 4, 5]) out.push({ task: `t-register-${stage}`, stage, framework, model, wording, seed, green: true, output: Math.exp(6 + [0, 0.4, 0.1, 0.9, 0.7][stage - 1] + (framework === 'vue' ? more * stage : 0) + noise_ * z()) }); return out; };
const grown = readArm(armRows(0.15));
check(grown.growth.blocks === 8 && grown.growth.differs && near(grown.growth.percent_a_stage.vue.percent, 100 * (Math.exp(0.12) - 1), 1.5) && grown.growth.percent_a_stage.react.percent < 0, "a framework whose changes grow dearer stage by stage is found, its growth against the five's mean", JSON.stringify(grown.growth.percent_a_stage.vue));
check(grown.stages.length === 5 && grown.stages[4].index.vue.percent > grown.stages[1].index.vue.percent + 20 && grown.stages[3].mean_effort > grown.stages[2].mean_effort, "each stage's index and the five's mean effort at it are given");
let armFalse = 0; for (let i = 0; i < 40; i++) if (readArm(armRows(0)).growth.differs) armFalse += 1;
check(armFalse <= 7, 'where no framework grows more, it is read as differing about one time in twenty', `${armFalse} of 40`);
const stopped = armRows(0.15).map((x) => (x.model === 'a' && x.framework === 'react' && x.stage === 4 ? { ...x, green: false } : x));
const left = readArm(stopped);
check(left.growth.blocks === 4 && left.stages[3].blocks === 4 && left.stages[2].blocks === 8 && JSON.stringify(left.stages_ended_green['react|a']) === '[4,4,4,4]', 'a stage that does not end green takes its block out of the growth and of that stage, and is counted among the stages');
check(readArm(stopped.filter((x) => !(x.model === 'b' && x.seed === '2'))).growth.tested === false, 'with fewer than four whole blocks the growth is not tested');

// ---- 1.0's record, where its traces are here
const RECORD = join(ROOT, 'corpus', 'effort-1.0.json');
if (existsSync(join(ROOT, 'traces', 'runs', 'stage5-0.9-claude-opus-5-5')) && existsSync(RECORD)) {
  const d = mkdtempSync(join(ROOT, 'traces', 'effort-test-')); const out = join(d, 'effort.json');
  spawnSync(process.execPath, [join(ROOT, 'tools', 'measure-effort.mjs'), '--first-measurement', '--out', relative(ROOT, out)], { cwd: ROOT });
  check(existsSync(out) && readFileSync(out, 'utf8') === readFileSync(RECORD, 'utf8').replace(/\r\n/g, '\n'), "1.0's record comes out again byte for byte");
  rmSync(d, { recursive: true, force: true });
} else console.log("skip  1.0's record: its traces are not under traces/runs");
check(RULE.least_tasks === 10 && RULE.green_share === 0.75 && RULE.alpha === 0.05 && RULE.draws === 20000 && RULE.seed === 334, 'the registered numbers are the ones the pre-registration names');

console.log(`\n${ran - failures}/${ran} passed`);
process.exit(failures ? 1 : 0);
