#!/usr/bin/env node
// The self-test of tools/score/reanalyze-regrade.mjs (audit §324).
//
//   node tools/test-reanalyze-regrade.mjs
//
// A run read again under regraded verdicts ends at its first green submission:
// cut there where that is earlier than its recorded end, with its checkpoint trees
// cut to match; left as recorded where nothing earlier turns green, where the
// regraded submission did not build, or where only part of it now passes.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cutTrace, regradeMap, regradedByRun } from './score/reanalyze-regrade.mjs';
import { loadRuns } from './score/lib/runs.mjs';
import { treesOf } from './score/lib/trees.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let failures = 0;
let ran = 0;
const check = (ok, why) => { ran++; if (ok) console.log(`ok    ${why}`); else { failures++; console.log(`FAIL  ${why}`); } };
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };

const NAMES = ['a', 'b'];
const core = (pass) => NAMES.map((n, i) => ({ test_id: n, passed: pass[i] }));
const trace = {
  schema: 'aoi-trace/0.7',
  run: {},
  events: [
    { type: 'gen.edit', files: ['src/x.tsx'] },
    { type: 'artifact.snapshot', submission_index: 1, tree_hash: 'h1', files: [] },
    { type: 'exec.build', submission_index: 1, ok: true },
    { type: 'exec.accept', submission_index: 1, core: core([false, false]), green: false },
    { type: 'agent.step', tool: 'read' },
    { type: 'gen.edit', files: ['src/x.tsx'] },
    { type: 'artifact.snapshot', submission_index: 2, tree_hash: 'h2', files: [] },
    { type: 'exec.build', submission_index: 2, ok: true },
    { type: 'exec.accept', submission_index: 2, core: core([true, true]), green: true },
    { type: 'run.end', status: 'green', gates: { boot: true, core: true }, checkpoints: [
      { kind: 'submission', build_ok: true, core_passed_any: false, evidential: true },
      { kind: 'submission', build_ok: true, core_passed_any: true, evidential: true },
      { kind: 'run_end', build_ok: true, core_passed_any: true, evidential: true }] },
  ],
};
const trees = { manifest: { checkpoints: [
  { index: 1, kind: 'submission', changed: { 'src/x.tsx': 's1' }, deleted: [] },
  { index: 2, kind: 'submission', changed: { 'src/x.tsx': 's2' }, deleted: [] },
  { index: 3, kind: 'run_end', changed: { 'src/x.tsx': 's2' }, deleted: [] }] }, blob: () => Buffer.from('') };
const now = (pass) => ({ passed: pass.filter(Boolean).length, total: pass.length, core: core(pass) });

const c = cutTrace(trace, new Map([[1, now([true, true])]]), trees);
check(c && c.cut === 1, 'a first submission that is green under its regraded verdict cuts the run there');
check(c.trace.events.at(-1).type === 'run.end' && c.trace.events.at(-1).status === 'green' && c.trace.events.filter((e) => e.type === 'exec.accept').length === 1, 'the cut run ends green after that submission, and what followed is gone');
check(JSON.stringify(c.trace.events.at(-2).core) === JSON.stringify(core([true, true])) && c.trace.events.at(-2).green === true, "the submission carries its regraded verdict");
check(c.trace.events.at(-1).checkpoints.length === 2 && c.trace.events.at(-1).checkpoints[0].core_passed_any === true && c.trace.events.at(-1).checkpoints[1].kind === 'run_end', 'the run.end checkpoints are that submission and the run end');
check(c.trees.manifest.checkpoints.length === 2 && c.trees.manifest.checkpoints[1].kind === 'run_end' && c.trees.manifest.checkpoints[1].changed['src/x.tsx'] === 's1', "the run's end tree is the cut submission's tree");
check(cutTrace(trace, new Map([[1, now([true, false])]]), trees) === null, 'a regraded submission that still fails an assertion leaves the run as recorded');
check(cutTrace(trace, new Map([[2, now([true, true])]]), trees) === null, 'a regraded submission that was already the first green one leaves the run as recorded');
const unbuilt = { ...trace, events: trace.events.map((e) => (e.type === 'exec.build' && e.submission_index === 1 ? { ...e, ok: false } : e)) };
check(cutTrace(unbuilt, new Map([[1, now([true, true])]]), trees) === null, 'a submission that did not build is not green whatever its regraded verdict');
check(throws(() => regradedByRun({ submissions: [{ model: 'm', run: 'r', submission: 1, now: { error: 'npm ci failed' } }] }), /no regraded verdict/), 'a regrade record holding an ungraded submission is refused');

// On a recorded run of the first measurement, where its traces are here.
const DIR = 'stage5-0.9-claude-opus-5-5';
const RUN = 't-two-field-form.solid.c2.v1.s10';
if (existsSync(join(ROOT, 'traces', 'runs', DIR, `${RUN}.json`))) {
  const runs = loadRuns({ root: ROOT, dir: DIR }).filter((r) => r.file.endsWith(`${RUN}.json`));
  const rec = runs[0];
  const names = rec.core_assertions;
  const record = { submissions: [{ model: 'claude-opus-5-5', run: RUN, submission: 1, now: { passed: names.length, total: names.length, core: names.map((n) => ({ test_id: n, passed: true })) } }] };
  const { mapRuns, cuts } = regradeMap(record, ROOT);
  const [cutRec] = mapRuns(runs);
  check(rec.submissions.length === 2 && cutRec.submissions.length === 1 && cutRec.green === true && cutRec.first.accept.green === true, `${RUN}: read again, it ends green at its first submission (recorded: ${rec.submissions.length})`);
  check(cuts.length === 1 && cuts[0].cut_at === 1, 'the cut is recorded with where it fell');
  check(treesOf(cutRec).manifest.checkpoints.at(-1).kind === 'run_end' && treesOf(cutRec).manifest.checkpoints.length === 2, "the cut run's trees end at its first submission");
  const other = loadRuns({ root: ROOT, dir: DIR }).filter((r) => r.file.endsWith('t-basket.solid.c2.v1.s1.json'));
  check(mapRuns(other)[0] === other[0], 'a run the record does not name is left as it is');
} else {
  console.log("skip  the recorded-run cases: the first measurement's traces are not under traces/runs");
}

console.log(`\n${ran - failures}/${ran} passed`);
process.exit(failures ? 1 : 0);
