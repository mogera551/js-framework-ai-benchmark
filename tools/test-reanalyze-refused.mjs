#!/usr/bin/env node
// The self-test of tools/score/reanalyze-refused.mjs (audit §334).
//
//   node tools/test-reanalyze-refused.mjs
//
// A first submission of the untouched tree is taken out, with its snapshot, build,
// verdict, checkpoint and tree, and what follows counts one less; a run whose first
// submission changed something, or that wrote before it, or never wrote, or made only
// that one submission, is left as recorded.
import { withoutUntouched } from './score/reanalyze-refused.mjs';

let ran = 0; let failures = 0;
const check = (ok, why) => { ran += 1; if (ok) console.log(`ok    ${why}`); else { failures += 1; console.log(`FAIL  ${why}`); } };
const sub = (k, green) => [{ type: 'artifact.snapshot', submission_index: k, tree_hash: `h${k}` }, { type: 'exec.build', submission_index: k, ok: true }, { type: 'exec.accept', submission_index: k, core: [], green }];
const edit = { type: 'gen.edit', files: ['src/x.vue'] }; const read = { type: 'agent.step', tool: 'read' };
const cp = (kind) => ({ kind, build_ok: true });
const end = (n) => ({ type: 'run.end', status: 'green', checkpoints: [...Array.from({ length: n }, () => cp('submission')), cp('run_end')] });
const tree = (index, kind, changed) => ({ index, kind, changed, deleted: [] });
const trace = { schema: 'aoi-trace/0.7', events: [read, ...sub(1, false), edit, ...sub(2, true), end(2)] };
const trees = { manifest: { checkpoints: [tree(1, 'submission', {}), tree(2, 'submission', { 'src/x.vue': 's' }), tree(3, 'run_end', { 'src/x.vue': 's' })] }, blob: () => null };

const w = withoutUntouched(trace, trees);
check(w && w.trace.events.filter((e) => e.type === 'exec.accept').length === 1 && w.trace.events.find((e) => e.type === 'exec.accept').green === true, 'the untouched first submission is gone and the next one is the first');
check(w.trace.events.filter((e) => e.submission_index !== undefined).every((e) => e.submission_index === 1), 'every later submission counts one less');
check(w.trace.events.at(-1).checkpoints.length === 2 && w.trees.manifest.checkpoints.length === 2 && w.trees.manifest.checkpoints[0].index === 1 && w.trees.manifest.checkpoints[0].changed['src/x.vue'] === 's', "its checkpoint and its tree are gone with it, and the trees' indices follow");
check(w.trace.events[0] === read && w.trace.events[1] === edit && w.was_green === false, 'what the agent did before and after it stays');
check(trace.events.length === 9 && trees.manifest.checkpoints.length === 3, 'the recorded trace and trees are not changed');
const but = (events, checkpoints) => withoutUntouched({ ...trace, events: events ?? trace.events }, checkpoints ? { ...trees, manifest: { checkpoints } } : trees);
check(but(null, [tree(1, 'submission', { 'src/x.vue': 'r' }), ...trees.manifest.checkpoints.slice(1)]) === null, 'a first submission that changed a file stays');
check(but(null, [{ ...tree(1, 'submission', {}), deleted: ['src/y.vue'] }, ...trees.manifest.checkpoints.slice(1)]) === null, 'one that deleted a file stays');
check(but([read, edit, ...sub(1, false), edit, ...sub(2, true), end(2)]) === null, 'a run that wrote before it stays');
check(but([read, ...sub(1, false), ...sub(2, true), end(2)]) === null, 'a run that never wrote stays');
check(but([read, ...sub(1, true), end(1)], [tree(1, 'submission', {}), tree(2, 'run_end', {})]) === null, 'a run with that one submission stays');
check(but([read, sub(1, false)[0], read, ...sub(1, false).slice(1), edit, ...sub(2, true), end(2)]) === null, 'a first submission with an agent event inside it stays');

console.log(`\n${ran - failures}/${ran} passed`);
process.exit(failures ? 1 : 0);
