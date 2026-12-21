#!/usr/bin/env node
// The self-test of the continuous-change arm's instruments (audit §327):
// tools/build-series.mjs's marks, tools/lib/series.mjs's chaining, and the harness's
// refusals of a series it is not given rightly.
//
//   node tools/test-series.mjs
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, utimesSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { atStage } from './build-series.mjs';
import { lastSubmission, handOn, seriesRuns, stagesSurvived } from './lib/series.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
let failures = 0;
let ran = 0;
const check = (ok, why, detail = '') => { ran++; if (ok) console.log(`ok    ${why}`); else { failures++; console.log(`FAIL  ${why}${detail ? `\n      ${detail}` : ''}`); } };
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const put = (p, s) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, s); };

// ---- the marks ------------------------------------------------------------------------
const src = [
  'a',
  'b // @2+',
  'c // @1-1',
  '// @3{',
  'd',
  '  <!-- @4{ -->',
  '  e',
  '  <!-- }@ -->',
  '// }@',
  '<f />{/* @2-3 */}',
  '<g /><!-- @5+ -->',
].join('\n');
check(atStage(src, 1) === 'a\nc', 'stage 1 keeps the unmarked line and the line held at stage 1 alone');
check(atStage(src, 2) === 'a\nb\n<f />', 'a line held from stage 2 on and one held at 2 to 3 join at stage 2, the marks taken off');
check(atStage(src, 3) === 'a\nb\nd\n<f />', 'a block held from stage 3 on opens at 3, its inner block from 4 stays shut');
check(atStage(src, 5) === 'a\nb\nd\n  e\n<g />', 'at stage 5 both blocks are open and a line held at 2 to 3 is gone');
check(throws(() => atStage('// @2{\nx', 1), /left open/), 'a block left open is refused');
check(throws(() => atStage('x\n// }@', 1), /closes nothing/), 'a close with no block open is refused');

// ---- the chaining ---------------------------------------------------------------------
const base = mkdtempSync(join(tmpdir(), 'aoi-series-test-'));
const root = join(base, 'root');
put(join(root, 'tasks', 't-s-1', 'shipped', 'react', 'files', 'tests', 'shipped-1.test.ts'), 'x');
const work1 = join(base, 'w1');
check(lastSubmission(work1) === null, 'a run that kept nothing has no last submission');
put(join(work1, 'aoi-run-react-old', 'submissions', '1', 'src', 'a.ts'), 'old');
put(join(work1, 'aoi-run-react-new', 'submissions', '1', 'src', 'a.ts'), 'one');
put(join(work1, 'aoi-run-react-new', 'submissions', '2', 'src', 'a.ts'), 'two');
put(join(work1, 'aoi-run-react-new', 'submissions', '2', 'tests', 'shipped-1.test.ts'), 'shipped');
put(join(work1, 'aoi-run-react-new', 'submissions', '2', 'tests', 'mine.test.ts'), 'mine');
const old = new Date(Date.now() - 60000);
utimesSync(join(work1, 'aoi-run-react-old'), old, old);
check(lastSubmission(work1)?.endsWith(join('aoi-run-react-new', 'submissions', '2')), "the last submission is the highest of the latest try's");
const into = join(base, 'into');
handOn({ root, prevTask: 't-s-1', framework: 'react', prevWork: work1, into });
check(readFileSync(join(into, 'src', 'a.ts'), 'utf8') === 'two' && !existsSync(join(into, 'tests', 'shipped-1.test.ts')) && existsSync(join(into, 'tests', 'mine.test.ts')),
  "the tree handed on is the last submission less the previous stage's shipped tests, the agent's own tests kept");
check(handOn({ root, prevTask: 't-s-1', framework: 'react', prevWork: join(base, 'none'), into: join(base, 'into2') }) === null, 'a stage that submitted nothing hands nothing on');

const series = { id: 's', task_prefix: 't-s-', stages: 3 };
const workOf = (c, k) => join(base, 'work', `${c.framework}.${k}`);
const runs = seriesRuns({ root, series, cells: [{ framework: 'react', model: 'm', variant: 'v1', seed: 1 }], harnessArgs: () => ['--driver', 'stub-green'], outOf: (c, k) => join(base, `${k}.json`), workOf });
check(runs.length === 3 && runs.map((r) => r.task).join(' ') === 't-s-1 t-s-2 t-s-3', 'a series runs its stages in order');
const argv1 = runs[0].argvAt();
check(argv1.includes('s:1:3:reference') && !argv1.includes('--start-tree') && argv1.includes('--keep-submissions'), 'stage 1 starts from the reference and keeps its submissions');
check(throws(() => runs[1].argvAt(), /has not run/), 'a stage whose previous stage has not run is not started');
put(join(workOf({ framework: 'react' }, 1), 'aoi-run-react-x', 'submissions', '1', 'src', 'a.ts'), 'stage one');
check(throws(() => runs[1].argvAt(), /ended without a trace/), 'a stage whose previous stage was killed before its trace is not started');
put(join(base, '1.json'), '{}');
const argv2 = runs[1].argvAt();
const at = argv2.indexOf('--start-tree');
check(argv2.includes('s:2:3:own') && at >= 0 && readFileSync(join(argv2[at + 1], 'src', 'a.ts'), 'utf8') === 'stage one', 'stage 2 starts from the tree stage 1 last submitted');
mkdirSync(workOf({ framework: 'react' }, 2), { recursive: true });
put(join(base, '2.json'), '{}');
const argv3 = runs[2].argvAt();
check(argv3.includes('s:3:3:reference') && !argv3.includes('--start-tree'), 'a stage whose previous stage submitted nothing starts from its own reference');

const trace = (stage, status, seed = 1) => ({ run: { series: { id: 's', stage, stages: 3 }, framework: { name: 'react' }, model: { name: 'm' }, prompt_variant: 'v1', seed }, events: [{ type: 'run.end', status }] });
const sv = stagesSurvived([trace(1, 'green'), trace(2, 'not_green'), trace(3, 'green'), trace(1, 'green', 2), { run: {}, events: [] }]);
check(sv.length === 2 && sv.find((x) => x.key.endsWith('|1')).survived === 2 && sv.find((x) => x.key.endsWith('|2')).survived === 1, 'the arm counts the stages each series ended green, and passes over a run outside any series');

// ---- the harness refuses a series it is not given rightly -----------------------------------
const harness = (args) => spawnSync(process.execPath, [join(ROOT, 'tools', 'harness.mjs'), ...args, '--driver', 'stub-green', '--out', join(base, 'h.json')], { encoding: 'utf8', timeout: 120000 });
const r1 = harness(['t-register-2', 'react', '--start-tree', base]);
check(r1.status !== 0 && /--series names none/.test(r1.stderr), '--start-tree without --series is refused', r1.stderr.slice(-200));
const r2 = harness(['t-register-2', 'react', '--series', 'register:2:5:own']);
check(r2.status !== 0 && /needs --start-tree/.test(r2.stderr), 'an own start with no tree is refused', r2.stderr.slice(-200));
const r3 = harness(['t-register-2', 'react', '--series', 'register:3:5:reference']);
check(r3.status !== 0 && /is not stage 3 of 5/.test(r3.stderr), "a stage the task's manifest does not name is refused", r3.stderr.slice(-200));
const r4 = harness(['t-register-1', 'react', '--series', 'register:1:5:own', '--start-tree', base]);
check(r4.status !== 0 && /stage 1 of a series starts from the reference/.test(r4.stderr), 'stage 1 from an own tree is refused', r4.stderr.slice(-200));
const r5 = harness(['t-register-2', 'react', '--series', 'register:2:5:reference', '--start-tree', base]);
check(r5.status !== 0 && /--start-tree names another/.test(r5.stderr), 'a reference start handed a tree is refused', r5.stderr.slice(-200));

console.log(`\n${ran - failures}/${ran} passed`);
process.exit(failures ? 1 : 0);
