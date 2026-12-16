#!/usr/bin/env node
// Tests for tools/score/reach-of-readings.mjs: a "0 runs part" from that tool is
// evidence only if it finds the runs that do part, so each pair of readings is shown
// to disagree on a run built to separate them, and to agree on an ordinary one.
//
//   node tools/test-reach.mjs
import { READINGS, registered, gates, firings, firingShareParts } from './score/reach-of-readings.mjs';

let passed = 0, failed = 0;
const ok = (c, what, d = '') => { if (c) passed += 1; else { failed += 1; console.log(`FAIL ${what}${d ? ` — ${d}` : ''}`); } };

/** One checkpoint over { path: [before, after] }, null for an absent file. */
const cp = (files, { build_ok = true, core_passed_any = true } = {}) => ({
  cp: { kind: 'submission', build_ok, core_passed_any },
  paths: Object.keys(files),
  start: (p) => (files[p][0] === null ? null : Buffer.from(files[p][0])),
  now: (p) => (files[p][1] === null ? null : Buffer.from(files[p][1])),
  excluded: new Set(), writes: [],
});
const ordinary = cp({ 'src/App.tsx': ['const a = 1;\n', 'const a = 2;\n'] });
const separating = {
  created_tests_excluded: cp({ 'src/App.test.tsx': [null, 'it("x", () => {});\n'] }),
  runner_manifest_excluded: cp({ 'package.json': ['{ "a": 1 }\n', '{ "a": 2 }\n'] }),
  whole_files_unclassifiable: cp({ 'src/New.tsx': [null, 'export const a = 1;\n'] }),
  binary_witnesses_nothing: cp({ 'public/a.png': ['\u0000a', '\u0000b'] }),
  unreadable_files_witness: cp({ 'src/a.py': ['a = 1\n', 'a = 2\n'] }),
};
for (const [name, f] of Object.entries(READINGS)) {
  ok(registered(ordinary) === true && f(ordinary) === true, `${name}: an ordinary edit is evidential under both readings`);
  const x = separating[name];
  ok(Boolean(x) && registered(x) !== f(x), `${name}: the two readings part on the run built for it`, x ? `${registered(x)} against ${f(x)}` : 'no case');
  const a = gates([x], registered, false), b = gates([x], f, false);
  ok(a.boot !== b.boot, `${name}: and so does gates.boot`);
}
// §6.1, 1: the two rules for a run with no evidential checkpoint part where the starting tree passes a core assertion
const none = cp({ 'src/App.tsx': ['const a = 1;\n', 'const  a = 1;\n'] });
ok(registered(none) === false, 'a formatting-only edit is not evidential');
ok(gates([none], registered, true).core === true && gates([none], registered, false).core === false, 'the core gate of a run with no evidential checkpoint is the caller\'s verdict');

// §2.3, 1: the idle trigger uses the ladder up, and the stall trigger first fires past it
const agent = (n) => Array.from({ length: n }, () => ({ type: 'agent.step' }));
const submit = (failing) => [{ type: 'artifact.snapshot' }, { type: 'exec.accept', green: false, core: Array.from({ length: 4 }, (_, i) => ({ test_id: `t${i}`, passed: i >= failing })) }];
const run = { knobs: { N_idle: 2, N_stall: 2 }, events: [...agent(4), ...submit(2), ...submit(2), ...submit(2)] };
ok(JSON.stringify(firings(run)) === '["idle","idle","stall"]', 'two idle detections, then a stall at the third submission', JSON.stringify(firings(run)));
ok(firingShareParts(firings(run), 1).parts === true, 'the two readings give this run different trigger shares');
ok(firingShareParts(['idle', 'idle', 'idle'], 1).parts === false && firingShareParts(['idle', 'idle', 'idle'], 1).past === true, 'a later detection of the same trigger moves no share');
ok(firingShareParts(['idle'], 1).past === false, 'one detection is past nothing');

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
