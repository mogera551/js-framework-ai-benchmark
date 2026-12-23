#!/usr/bin/env node
// The self-test of 1.1's measurement plan (tools/lib/effort-1.1.mjs, audit §335): that the
// plan is what the pre-registration's second part allocates, at §6.4's registered values;
// that its smoke meets each task no live run has met; that a task which does not stand as
// registered is refused; and that what the second part withdraws cannot be paid for.
//
//   node tools/test-effort-1.1.mjs
import { readFileSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { FRAMEWORKS, liveMatrix } from './lib/matrix.mjs';
import { KNOBS_1_0 } from './lib/pilot-1.1.mjs';
import { EFFORT_TASKS, UNMET_TASKS, RECORDS, PARTS, REGISTERED_RUNS, effortTasks, effortRuns, effortSmokeRuns, measurementDirs } from './lib/effort-1.1.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let failures = 0; let ran = 0;
const check = (ok, why, detail = '') => { ran++; if (ok) console.log(`ok    ${why}`); else { failures++; console.log(`FAIL  ${why}${detail ? `\n      ${detail}` : ''}`); } };
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const MODELS = ['claude-opus-5-5', 'claude-sonnet-5-5'];
const readJson = (rel) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
const manifestOf = (id) => readJson(`tasks/${id}/task.json`);
const argOf = (argv, name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
const hasKnobs = (argv) => KNOBS_1_0.every((x, i) => i % 2 === 1 || argOf(argv, x) === KNOBS_1_0[i + 1]);

// ---- the allocation
const runs = effortRuns({ root: ROOT, models: MODELS });
const of = (part) => runs.filter((r) => r.part === part);
check(runs.length === 1000 && PARTS.every((p) => of(p).length === REGISTERED_RUNS[p]), "the plan is the pre-registration's table: 600, 200 and 200 runs", PARTS.map((p) => `${p} ${of(p).length}`).join(', '));
check(new Set(runs.map((r) => r.out)).size === 1000 && runs.map((r) => r.part).join() === PARTS.flatMap((p) => Array(REGISTERED_RUNS[p]).fill(p)).join(), 'every run has a trace of its own, and the parts run in order: new, first, arm');
const cells = (rs) => new Set(rs.map((r) => `${r.framework}|${r.model}|${argOf(r.argv, '--variant')}|${argOf(r.argv, '--seed')}`)).size;
check(EFFORT_TASKS.length === 15 && EFFORT_TASKS.every((t) => { const rs = of('new').filter((r) => r.task === t); return rs.length === 40 && cells(rs) === 40; }), 'each new task runs 40 distinct cells: 5 frameworks × 2 models × 2 wordings × 2 seeds');
const first = [...new Set(of('first').map((r) => r.task))];
check(first.length === 10 && first.every((t) => { const rs = of('first').filter((r) => r.task === t); return rs.length === 20 && cells(rs) === 20 && rs.every((r) => argOf(r.argv, '--seed') === '1'); }), "each of 1.0's ten runs 20: the same at one seed");
check(first.join() === [...first].sort().join() && JSON.stringify([...first].sort()) === JSON.stringify([...readJson('corpus/effort-1.0.json').tasks_compared].sort()), "they are the ten corpus/effort-1.0.json read", first.join(', '));
const live = liveMatrix(ROOT, '1.1').byFramework;
check(!EFFORT_TASKS.some((t) => first.includes(t) || FRAMEWORKS.some((fw) => live[fw].includes(t))), 'no new task is in the matrix or among the ten');
const plain = runs.filter((r) => r.argv);
check(plain.length === 800 && plain.every((r) => hasKnobs(r.argv) && argOf(r.argv, '--condition') === 'c2' && argOf(r.argv, '--driver') === 'anthropic' && argOf(r.argv, '--model') === r.model && r.argv.includes('--keep-submissions')), 'every run outside the arm is C2 at the registered values, names its driver and model, and keeps its trees');
check(plain.every((r, i) => r.framework === FRAMEWORKS[i % 5] && (i % 5 === 0 || ['task', 'model', 'condition', 'trial'].every((k) => r[k] === plain[i - 1][k]))), 'the five frameworks of a cell run one after another');
check(of('new').slice(0, 300).every((r) => r.trial === 1) && of('new').slice(300).every((r) => r.trial === 2), 'the new tasks run seed-major, so a stop leaves each short by the same seed');
const arm = of('arm');
check(new Set(arm.map((r) => `${r.framework}|${r.model}|${r.condition.split(' ')[0]}|${r.trial}`)).size === 40 && arm.every((r, i) => r.task === `t-register-${(i % 5) + 1}`), 'the arm is 40 series of five stages, each run in order, back to back');
const a1 = arm[0].argvAt();
check(hasKnobs(a1) && a1.includes('register:1:5:reference'), "a series' first stage runs at the registered values from its reference");
check(JSON.stringify([...new Set(runs.map((r) => basename(dirname(r.out))))].sort()) === JSON.stringify([...measurementDirs(ROOT)].sort()), 'the reader reads the directories the plan writes', measurementDirs(ROOT).join(', '));
check(effortRuns({ root: ROOT, models: MODELS, only: 'arm' }).length === 200 && throws(() => effortRuns({ root: ROOT, models: MODELS, only: 'x' }), /no part x/), 'one part runs alone, and a part the plan does not have is refused');

// ---- the registration names the same tasks
const draft = readFileSync(join(ROOT, 'docs', 'AOI-spec-1.1-draft.md'), 'utf8').replace(/\r\n/g, '\n');
const second = draft.slice(draft.indexOf('### Pre-registration, second part'), draft.indexOf('### Step 3'));
const named = [...new Set(second.match(/\bt-[a-z-]+[a-z]\b/g) ?? [])];
check(EFFORT_TASKS.every((t) => named.includes(t)), 'the pre-registration names every new task', EFFORT_TASKS.filter((t) => !named.includes(t)).join(', '));

// ---- the stub sweep and the smoke
const stub = effortRuns({ root: ROOT, models: MODELS, stub: true });
check(stub.length === 150 + 100 + 50 && stub.filter((r) => r.argv).every((r) => argOf(r.argv, '--driver') === 'stub-green' && r.out.includes('effort-1.1-stub')), 'the stub sweep runs each task, framework and wording once: 150, 100 and 50 runs');
const smoke = effortSmokeRuns({ root: ROOT, models: MODELS });
check(smoke.length === 12 && JSON.stringify(smoke.map((r) => r.task)) === JSON.stringify(UNMET_TASKS), 'the smoke is twelve runs, one a task no live run has met');
check(new Set(smoke.slice(0, 10).map((r) => `${r.framework}|${r.model}`)).size === 10 && smoke.every((r) => hasKnobs(r.argv) && r.out.includes('effort-1.1-smoke-') && argOf(r.argv, '--variant') === 'v1'), 'its first ten meet every framework at both models, at the registered values and in directories of their own');

// ---- the refusals
const records = RECORDS.map(readJson);
const altered = (f) => { const r = structuredClone(records); f(Object.assign(r[1].tasks, r[0].tasks)); r[0].tasks = {}; return r; };
const refuses = (f, re) => throws(() => effortTasks(ROOT, { records: altered(f) }), re);
check(refuses((x) => { x['t-seat-plan'].holds = false; }, /t-seat-plan: its record does not say/) && refuses((x) => { delete x['t-stock-room']; }, /t-stock-room has no validity record/), 'a task whose validity record is missing or does not hold is refused');
check(refuses((x) => { x['t-seat-plan'].runs = 1; }, /of 1 run\(s\) of the reference and not 10/) && refuses((x) => { delete x['t-bill-split'].frameworks.vue; }, /t-bill-split: not checked at vue/) && refuses((x) => { delete x['t-register-3']; }, /t-register-3 has no validity record/), 'and so is one checked over fewer runs or fewer frameworks, and a stage of the arm with no record');
check(EFFORT_TASKS.every((t) => ({ Generation: 'a page', Modification: 'a change to a page' }[manifestOf(t).type] === manifestOf(t).effort_task.makes)), 'each manifest says whether its task makes a page or changes one');

// ---- tools/pilot.mjs
// No private repository is named to it, so a paid plan that got past the refusal under test
// would stop at the next one and spend nothing.
const pilot = (...a) => spawnSync(process.execPath, [join(ROOT, 'tools', 'pilot.mjs'), ...a], { encoding: 'utf8', timeout: 120000, env: { ...process.env, AOI_WITHHELD_ROOT: '' } });
const d = pilot('--plan', 'e1.1', '--dry');
check(d.status === 0 && /e1\.1: 1000 run\(s\)/.test(d.stdout) && /part new: 600 run\(s\)/.test(d.stdout), 'pilot.mjs plans 1,000 runs for e1.1');
const dp = pilot('--plan', 'e1.1', '--dry', '--part', 'claude-sonnet-5-5', '--only', 'new');
check(/e1\.1: 300 run\(s\), model claude-sonnet-5-5 /.test(dp.stdout), '--part and --only select one model and one part');
check(/12 run\(s\)/.test(pilot('--plan', 'e1.1-smoke', '--dry').stdout), 'and twelve for the smoke');
for (const [a, re] of [[['--model', 'x'], /--model is not a choice/], [['--seeds', '3'], /--seeds is not a choice/], [['--only', 'x'], /--only names one part/], [['--stub', '--part', 'claude-opus-5-5'], /--part splits/]]) check(re.test(pilot('--plan', 'e1.1', '--dry', ...a).stderr), `e1.1 refuses ${a.join(' ')}`);
for (const p of [['p1.1'], ['p1.1', '--only', 'arm']]) { const r = pilot('--plan', ...p); check(r.status === 2 && /withdrawn/.test(r.stderr), `${p.join(' ')} starts no paid session`, r.stderr.trim()); }

console.log(`\n${ran - failures}/${ran} passed`);
process.exit(failures ? 1 : 0);
