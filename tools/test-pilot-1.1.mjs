#!/usr/bin/env node
// The self-test of 1.1's pilot plan (tools/lib/pilot-1.1.mjs, audit §328): that the
// plan is the pre-registration's allocation, at §6.4's registered values; that its smoke
// is what audit §328 says; and that a paid session records its instrument and refuses
// what would leave it unnamed.
//
//   node tools/test-pilot-1.1.mjs
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { FRAMEWORKS, liveMatrix } from './lib/matrix.mjs';
import { KNOBS_1_0, PARTS, REGISTERED_RUNS, SCREEN_SEED, pilotTasks, pilotRuns, smokeRuns, screenRuns, prototypeRuns, dirtyInstrument, instrumentState, openSession, stoppedOutside } from './lib/pilot-1.1.mjs';
import { firstPass, screenVerdict, prototypeVerdict, adoptionVerdict, armVerdict } from './measure-candidates.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let failures = 0;
let ran = 0;
const check = (ok, why, detail = '') => { ran++; if (ok) console.log(`ok    ${why}`); else { failures++; console.log(`FAIL  ${why}${detail ? `\n      ${detail}` : ''}`); } };
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const MODELS = ['claude-opus-5-5', 'claude-sonnet-5-5'];
const manifestOf = (id) => JSON.parse(readFileSync(join(ROOT, 'tasks', id, 'task.json'), 'utf8'));
const argOf = (argv, name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
const hasKnobs = (argv) => KNOBS_1_0.every((x, i) => i % 2 === 1 || argOf(argv, x) === KNOBS_1_0[i + 1]);

// ---- the allocation ------------------------------------------------------------------------
const runs = pilotRuns({ root: ROOT, models: MODELS });
const of = (part) => runs.filter((r) => r.part === part);
check(runs.length === 1020 && PARTS.every((p) => of(p).length === REGISTERED_RUNS[p]), 'the plan is the pre-registration\'s table: 300, 100, 320 and 300 runs',
  PARTS.map((p) => `${p} ${of(p).length}`).join(', '));
check(runs.map((r) => r.part).join(',') === PARTS.flatMap((p) => Array(REGISTERED_RUNS[p]).fill(p)).join(','), 'the parts run in order: candidates, c0, matrix, arm');
check(new Set(runs.map((r) => r.out)).size === runs.length, 'every run has a trace path of its own');
check(runs.every((r) => MODELS.includes(r.model) && r.out.includes(`pilot-1.1-${r.model}`)), 'every run is at a model of the set, its trace under that model\'s directory');

const t = pilotTasks(ROOT);
const cand = of('candidates');
check(t.candidates.length === 3 && manifestOf(t.c0).type === 'Generation' && manifestOf(t.c0).level === 'L3', 'the candidates are the record\'s three, the C0 one its Generation L3 task', t.candidates.join(', '));
check(t.candidates.every((task) => {
  const rs = cand.filter((r) => r.task === task);
  const keys = new Set(rs.map((r) => `${r.framework}|${r.model}|${argOf(r.argv, '--variant')}|${argOf(r.argv, '--seed')}`));
  return rs.length === 100 && keys.size === 100;
}), 'each candidate runs 100 distinct cells: 5 frameworks × 2 models × 2 wordings × 5 seeds');
check(cand.every((r) => argOf(r.argv, '--condition') === 'c2' && ['v1', 'v2'].includes(argOf(r.argv, '--variant'))), 'the candidates run under C2 at the public wordings');
check(cand.slice(0, 60).every((r) => argOf(r.argv, '--seed') === '1') && cand.slice(240).every((r) => argOf(r.argv, '--seed') === '5'), 'the candidates run seed-major, so a stop leaves each short by the same seeds');
const c0 = of('c0');
check(c0.every((r) => r.task === t.c0 && argOf(r.argv, '--condition') === 'c0') && new Set(c0.map((r) => `${r.framework}|${r.model}|${argOf(r.argv, '--variant')}|${argOf(r.argv, '--seed')}`)).size === 100, 'the C0 part is the Generation L3 candidate, 100 distinct cells under C0');

const matrix = of('matrix');
const live = liveMatrix(ROOT, '1.1').byFramework;
check(FRAMEWORKS.every((fw) => {
  const rs = matrix.filter((r) => r.framework === fw);
  return rs.length === 64 && live[fw].every((task) => rs.filter((r) => r.task === task).length === 4);
}), 'the matrix part runs each framework\'s own sixteen, each at 2 models × 2 wordings × one seed');
check(matrix.every((r) => argOf(r.argv, '--condition') === 'c2' && argOf(r.argv, '--seed') === '1'), 'the matrix part runs under C2 at one seed a wording');
const comprehension = [...new Set(matrix.filter((r) => manifestOf(r.task).type === 'Comprehension').map((r) => r.task))];
check(comprehension.length === 2 && matrix.filter((r) => comprehension.includes(r.task)).length === 40, 'the matrix part holds the two Comprehension tasks (40 runs), as the registered 320 does', comprehension.join(', '));
check(live.svelte.join() !== live.react.join() && live.solid.filter((id) => manifestOf(id).type === 'Trap').every((id) => !live.react.includes(id)), 'svelte\'s and solid\'s matrices are their own (audit §304)');

const arm = of('arm');
check(arm.length === 300 && new Set(arm.map((r) => `${r.framework}|${r.model}|${r.condition.split(' ')[0]}|${r.trial}`)).size === 60, 'the arm is 60 series of five stages: 5 frameworks × 2 models × 2 wordings × 3 seeds');
check(arm.every((r, i) => r.task === `t-register-${(i % 5) + 1}`), 'each series runs its stages in order, back to back');
const a1 = arm[0].argvAt();
check(hasKnobs(a1) && a1.includes('--keep-submissions') && a1.includes('register:1:5:reference'), 'a series\' first stage runs at the registered values from its reference, keeping its submissions', a1.join(' '));

const plain = runs.filter((r) => r.argv);
check(plain.length === 720 && plain.every((r) => hasKnobs(r.argv)), 'every run outside the arm carries §6.4\'s registered values and 1.1\'s idle counting');
check(plain.every((r) => r.argv.includes('--keep-submissions') && argOf(r.argv, '--work').includes('pilot-1.1-artifacts')), 'every run keeps its submitted trees under the pilot\'s artifacts');
check(plain.every((r) => argOf(r.argv, '--driver') === 'anthropic' && argOf(r.argv, '--model') === r.model), 'every paid run names its driver and model');

check(pilotRuns({ root: ROOT, models: MODELS, only: 'c0' }).length === 100 && throws(() => pilotRuns({ root: ROOT, models: MODELS, only: 'x' }), /no part x/), 'one part runs alone, and a part the pilot does not have is refused');

// ---- the stub sweep ------------------------------------------------------------------------
const stub = pilotRuns({ root: ROOT, models: MODELS, stub: true });
check(stub.length === 15 + 5 + 80 + 25, 'the stub sweep runs each distinct cell once: 15, 5, 80 and 25 runs');
check(stub.filter((r) => r.argv).every((r) => argOf(r.argv, '--driver') === (manifestOf(r.task).type === 'Comprehension' ? 'stub-answer' : 'stub-green') && r.out.includes('pilot-1.1-stub')), 'the stub sweep answers a Comprehension task and greens the others, under its own directory');

// ---- the refusals of pilotTasks -------------------------------------------------------------
const record = JSON.parse(readFileSync(join(ROOT, 'corpus', 'candidates-1.1.json'), 'utf8'));
const altered = (f) => { const r = structuredClone(record); f(r.tasks); return r; };
check(throws(() => pilotTasks(ROOT, { record: altered((x) => { x['t-book-search'].holds = false; }) }), /t-book-search: its record does not say/), 'a candidate whose validity record does not hold is refused');
check(throws(() => pilotTasks(ROOT, { record: altered((x) => { delete x['t-book-search']; }) }), /one Generation L3 task and two Modification L4 tasks/), 'a candidate set other than the registered one is refused');
check(throws(() => pilotTasks(ROOT, { record: altered((x) => { delete x['t-register-4']; }) }), /t-register-4, stage of the register series/), 'a stage of the series with no validity record is refused');
check(throws(() => pilotTasks(ROOT, { record: altered((x) => { delete x['t-day-takings'].frameworks.solid; }) }), /not checked at solid/), 'a candidate not checked at every framework is refused');

// ---- the smoke ------------------------------------------------------------------------------
const smoke = smokeRuns({ root: ROOT, models: MODELS });
check(smoke.length === 22, 'the smoke is 22 runs');
const fwOf = (model, pred) => smoke.filter((r) => r.model === model && pred(r)).map((r) => r.framework);
check(MODELS.every((m, mi) => {
  const items = [...t.candidates.map((task) => (r) => r.part === 'candidates' && r.task === task), (r) => r.part === 'c0', (r) => r.part === 'arm'];
  return items.every((pred, i) => fwOf(m, pred).every((fw) => fw === FRAMEWORKS[(i + 2 * mi) % 5]));
}), 'the smoke rotates the frameworks: item i at frameworks[(i + 2·m) mod 5]');
const peers = smoke.filter((r) => r.part === 'peer');
check(peers.length === 4 && peers.every((p) => {
  const beside = smoke[smoke.indexOf(p) - 1];
  return beside.part === 'candidates' && beside.framework === p.framework && beside.model === p.model
    && `${manifestOf(beside.task).type} ${manifestOf(beside.task).level}` === `${manifestOf(p.task).type} ${manifestOf(p.task).level}`;
}), 'each peer is a task of 1.0\'s matrix in its candidate\'s cell, at the candidate\'s framework and model', peers.map((p) => p.task).join(', '));
check(smoke.filter((r) => r.argv).every((r) => hasKnobs(r.argv) && argOf(r.argv, '--variant') === 'v1' && argOf(r.argv, '--seed') === '1' && r.out.includes('pilot-1.1-smoke-')), 'the smoke runs at the registered values, v1 and seed 1, in directories of its own');
check(smoke.filter((r) => r.part === 'arm').length === 10, 'the smoke runs one series of five stages at each model');

// ---- the difficulty screen and the verdicts ------------------------------------------------
const screen = screenRuns({ root: ROOT, models: MODELS });
check(screen.length === 60 && t.candidates.every((task) => new Set(screen.filter((r) => r.task === task).map((r) => `${r.framework}|${r.model}|${argOf(r.argv, '--variant')}`)).size === 20), 'the screen is 60 runs, each candidate once at every framework, model and public wording');
check(screen.every((r) => hasKnobs(r.argv) && argOf(r.argv, '--condition') === 'c2' && argOf(r.argv, '--seed') === String(SCREEN_SEED) && r.out.includes('pilot-1.1-screen-')), 'the screen runs under C2 at the registered values, at a seed and in directories of its own');
// A prototype: ten runs at the one framework its manifest names, and no other task.
const protoRoot = mkdtempSync(join(tmpdir(), 'aoi-proto-'));
const protoTask = (id, m) => { mkdirSync(join(protoRoot, 'tasks', id), { recursive: true }); writeFileSync(join(protoRoot, 'tasks', id, 'task.json'), JSON.stringify(m)); };
protoTask('t-one', { selected: false, prototype: { framework: 'react' } });
protoTask('t-chosen', { selected: true, prototype: { framework: 'react' } });
protoTask('t-whole', { selected: false });
const proto = prototypeRuns({ root: protoRoot, models: MODELS, task: 't-one' });
check(proto.length === 10 && new Set(proto.map((r) => `${r.model}|${argOf(r.argv, '--seed')}`)).size === 10 && proto.every((r) => r.framework === 'react' && hasKnobs(r.argv) && argOf(r.argv, '--condition') === 'c2' && argOf(r.argv, '--variant') === 'v1' && r.out.includes('pilot-1.1-proto-t-one-')), "a prototype's ten runs: both models, five seeds, its one framework, under C2 at the registered values");
check(prototypeRuns({ root: protoRoot, models: MODELS, task: 't-one', stub: true }).length === 1, 'its stub is one run');
const refusesProto = (task, re) => { try { prototypeRuns({ root: protoRoot, models: MODELS, task }); return false; } catch (e) { return re.test(e.message); } };
check(refusesProto('t-chosen', /says selected/) && refusesProto('t-whole', /not a prototype/) && refusesProto('t-none', /no task/) && refusesProto(null, /--task names it/), 'a selected task, a whole one and one that is not there are refused');
check(['too hard', 'the other four editions are made', 'the other four editions are made', 'too easy'].every((v, i) => prototypeVerdict({ runs: 10, green: [2, 3, 8, 9][i] }) === v) && prototypeVerdict({ runs: 9, green: 5 }) === 'incomplete', 'a prototype goes on at 3 to 8 of ten');
const screenStub = screenRuns({ root: ROOT, models: MODELS, stub: true });
check(screenStub.length === 15 && screenStub.every((r) => argOf(r.argv, '--driver') === 'stub-green' && argOf(r.argv, '--variant') === 'v2'), 'its stub runs the second wording once a framework');
const rec = (green, core, more = {}) => ({ green, first: { build_ok: true, accept: { green: core.every(([, p]) => p), core: core.map(([test_id, passed]) => ({ test_id, passed })) } }, ...more });
const fp = firstPass([rec(true, [['a', true], ['b', true]]), rec(true, [['a', true], ['b', false]]), { green: false, first: null }, { green: false, first: { build_ok: false, accept: null } }]);
check(fp.runs === 4 && fp.green === 1 && fp.unsubmitted === 1 && fp.unbuilt === 1 && fp.green_at_end === 2 && JSON.stringify(fp.missed) === '[["b",1]]', 'the first-submission count reads the first artifact alone, and names what it missed');
check(screenVerdict({ runs: 20, green: 19 }) === 'too easy' && screenVerdict({ runs: 20, green: 18 }) === 'to the pilot' && screenVerdict({ runs: 19, green: 19 }) === 'incomplete', 'the screen finds a candidate too easy from 19 of 20, and says nothing of a part');
check(adoptionVerdict({ runs: 100, green: 30 }) === 'admitted' && adoptionVerdict({ runs: 100, green: 80 }) === 'admitted' && /above/.test(adoptionVerdict({ runs: 100, green: 81 })) && /below/.test(adoptionVerdict({ runs: 100, green: 29 })) && adoptionVerdict({ runs: 99, green: 50 }) === 'incomplete', 'adoption is 0.3 to 0.8 inclusive over 100 runs');
const series60 = (a, b) => [...Array(30).fill(a), ...Array(30).fill(b)];
check(armVerdict(series60(3, 3), 5).verdict === 'admitted' && armVerdict(series60(5, 5), 5).verdict === 'not admitted' && armVerdict(series60(1, 1), 5).verdict === 'not admitted' && armVerdict(series60(4, 5), 5).median === 4.5 && armVerdict([5], 5).verdict === 'incomplete', 'the arm is admitted where the median stages survived lies strictly between the first and the last');

// ---- the session record ----------------------------------------------------------------------
check(dirtyInstrument('?? nul\n?? .claude/worktrees/\n M tools/run-ledger.json\n M docs/AOI-spec-1.1-draft.md\n').length === 0, 'the ledger, the documents and the checkout\'s own untracked entries leave the instrument its commit');
check(dirtyInstrument(' M tools/harness.mjs\n?? tasks/t-x/task.json\nR  tools/a.mjs -> tools/b.mjs\n').length === 3, 'a changed tool, an untracked task file and a renamed tool do not');
const dir = mkdtempSync(join(tmpdir(), 'aoi-pilot11-'));
const file = join(dir, 's.json');
const at = (commit, withheld = 'w1', dirty = []) => ({ commit, withheld_commit: withheld, dirty, movedSince: (last) => [...(last.commit === commit || commit === 'c1-docs' ? [] : ['tools/harness.mjs']), ...(last.withheld_commit === withheld ? [] : ['private repository: x'])] });
check(!openSession({ file, plan: 'p', argv: [], state: at('c1', 'w1', [' M tools/harness.mjs']) }).ok && !existsSync(file), 'a session from a tree that is not its commit does not start, and nothing is recorded');
check(openSession({ file, plan: 'p', argv: ['--part', 'm'], state: at('c1') }).ok && JSON.parse(readFileSync(file, 'utf8')).sessions[0].commit === 'c1', 'the first session records its commits');
check(openSession({ file, plan: 'p', argv: [], state: at('c1') }).ok, 'a session at the same commits resumes');
check(openSession({ file, plan: 'p', argv: [], state: at('c1-docs') }).ok, 'a session at a commit that moved only the ledger or the documents resumes');
const moved = openSession({ file, plan: 'p', argv: [], state: at('c2') });
check(!moved.ok && /departure/.test(moved.why) && /tools\/harness\.mjs/.test(moved.why), 'a session whose instrument moved does not start without a departure, and says what moved', moved.why);
check(!openSession({ file, plan: 'p', argv: [], state: at('c1-docs', 'w2') }).ok, 'nor where the private repository moved');
check(openSession({ file, plan: 'p', argv: [], state: at('c2'), departure: 'a defect fixed' }).ok && JSON.parse(readFileSync(file, 'utf8')).sessions.at(-1).departure === 'a defect fixed' && JSON.parse(readFileSync(file, 'utf8')).sessions.at(-1).moved.includes('tools/harness.mjs'), 'a departure is recorded with its reason and what moved');
check(!openSession({ file, plan: 'p', argv: [], state: at('c2'), departure: 'again' }).ok, 'a departure where nothing moved is refused');

const live2 = instrumentState({ root: ROOT, withheldRoot: ROOT });
const head = { commit: live2.commit, withheld_commit: live2.withheld_commit };
check(live2.movedSince(head).length === 0 && live2.movedSince({ ...head, commit: `${live2.commit}~1` }).every((p) => !p.startsWith('docs/') && p !== 'tools/run-ledger.json'), 'nothing moves between a commit and itself, and the ledger and the documents are never what moved');

const ended = (name, end) => { const out = join(dir, name); writeFileSync(out, JSON.stringify({ events: [{ type: 'run.end', ...end }] })); return { out }; };
const stops = [ended('a.json', { status: 'aborted', stop_reason: 'external', stopped_by: 'budget' }), ended('b.json', { status: 'green', stop_reason: 'external', stopped_by: 'credential' }),
  ended('c.json', { status: 'aborted', stop_reason: 'run_limit' }), ended('d.json', { status: 'not_green' }), { out: join(dir, 'none.json') }];
check(stoppedOutside(stops).map((r) => r.out).join() === stops[0].out, 'a run stopped from outside before a green verdict is named, and one stopped after it, one at its own ceiling and one not yet run are not');

// ---- tools/pilot.mjs --------------------------------------------------------------------------
const pilot = (...a) => spawnSync(process.execPath, [join(ROOT, 'tools', 'pilot.mjs'), ...a], { encoding: 'utf8', timeout: 120000 });
const d = pilot('--plan', 'p1.1', '--dry');
check(d.status === 0 && /p1\.1: 1020 run\(s\)/.test(d.stdout) && /part arm: 300 run\(s\)/.test(d.stdout), 'pilot.mjs plans 1,020 runs for p1.1');
const dp = pilot('--plan', 'p1.1', '--dry', '--part', 'claude-sonnet-5-5', '--only', 'matrix');
check(dp.status === 0 && /p1\.1: 160 run\(s\), model claude-sonnet-5-5 /.test(dp.stdout), '--part and --only select one model and one part', dp.stdout.split('\n')[0]);
check(/22 run\(s\)/.test(pilot('--plan', 'p1.1-smoke', '--dry').stdout), 'pilot.mjs plans 22 runs for the smoke');
for (const [a, re] of [[['--model', 'x'], /--model is not a choice/], [['--seeds', '2'], /--seeds is not a choice/], [['--only', 'x'], /--only names one part/], [['--part', 'x'], /--part names one model/], [['--stub', '--part', 'claude-opus-5-5'], /--part splits the paid runs/]]) {
  const r = pilot('--plan', 'p1.1', '--dry', ...a);
  check(r.status === 2 && re.test(r.stderr), `p1.1 refuses ${a.join(' ')}`, r.stderr.trim());
}
const sd = pilot('--plan', 'p1.1-smoke', '--dry', '--only', 'arm');
check(sd.status === 2 && /--only is the pilot's/.test(sd.stderr), 'the smoke refuses the pilot\'s selections');
const dep = pilot('--plan', 'p20', '--dry', '--departure', 'x');
check(dep.status === 2 && /--departure is recorded/.test(dep.stderr), 'a departure outside a session-recording plan is refused');
const sdep = pilot('--plan', 'p1.1', '--dry', '--stub', '--departure', 'x');
check(sdep.status === 2 && /--departure is recorded/.test(sdep.stderr), 'and so is one on the stub sweep, which records no session');

console.log(`\n${ran - failures}/${ran} passed`);
process.exit(failures ? 1 : 0);
