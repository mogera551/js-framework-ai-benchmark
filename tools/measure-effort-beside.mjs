#!/usr/bin/env node
// What stands beside 1.1's effort comparison (audit §338): the two questions the
// pre-registration keeps on the main test's runs, H4 and H5, and what was looked at after
// the result was read. tools/measure-effort.mjs is the registered reading and is not
// touched by this; nothing here decides anything.
//
//   node tools/measure-effort-beside.mjs [--out corpus/effort-1.1-beside.json]
//
// REGISTERED (docs/AOI-spec-1.1-draft.md, both parts), over the 600 runs of the fifteen
// tasks 1.0 did not run:
//   H4  Spearman's rank correlation, over the ten framework × model points, of B's count
//       (§6.3, tools/score/axes/b.mjs, on the Generation tasks among them) with the
//       point's effort index over the fifteen tasks. The value and nothing more. The code
//       of the final artifact is part of the effort, so the two are not independent.
//   H5  The runs whose first build fails with diagnostics, and of them the share that end
//       green with no hint; the share of runs calling build before their first submission.
//       By framework and model, with the exact 95% interval. A run's first build is its
//       first exec.build or harness.build after it has written a file.
//   The share of runs given a hint, by framework.
//
// AFTER THE FACT, written once the result was known, and labelled so in the record:
//   contract    The main test with the effort of the CONTRACT runs cut at their first
//               submission. Those runs' first submission failed on where an element stands
//               in the page and not on anything a user could see go wrong, and the wording
//               can be read either way. They were found by reading what each run whose
//               first submission built and failed then changed.
//   test_files  The main test with the tokens of the test files a run left in src/ taken
//               off its effort, once each at their final content. angular's scaffold holds
//               a spec of its starter page, and an agent that replaces the page often
//               writes the spec again; no other scaffold holds one. What was thought about
//               the file, or written of it twice, is not taken off.
//   dollars     The main test on what the provider charged for the run.
//   on_the_way  What the runs met on the way to green, counted by framework.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRuns } from './score/lib/runs.mjs';
import { scoreBCount } from './score/axes/b.mjs';
import { treesOf, lastSubmission } from './score/lib/trees.mjs';
import { countTokens } from './tokenizer.mjs';
import { guardArgs } from './lib/cli.mjs';
import { EFFORT_TASKS, measurementDirs } from './lib/effort-1.1.mjs';
import { FRAMEWORKS, effortOf, fOf, indexOf, layout, pairsOf, permutationP } from './measure-effort.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const round = (x, d = 4) => (x === null || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d);
const mean = (x) => x.reduce((a, b) => a + b, 0) / x.length;

/** Runs whose first submission failed on the page contract's reading alone, by model and trace. */
export const CONTRACT = {
  // The question was written as one element holding its text and its two buttons, so the
  // text read off [data-question] had the buttons' in it. v1 says "The question is
  // `[data-question]` and its buttons `[data-yes]` and `[data-no]`".
  'claude-opus-5-5': ['t-album-choose.solid.c2.v1.s1', 't-album-choose.svelte.c2.v1.s2',
    // [data-repeating] "reads on": written as the attribute's value and not as the text.
    't-playlist-order.svelte.c2.v2.s2'],
  'claude-sonnet-5-5': ['t-album-choose.angular.c2.v1.s2', 't-album-choose.react.c2.v1.s2', 't-album-choose.svelte.c2.v1.s1', 't-album-choose.svelte.c2.v1.s2',
    // The line that says how the look-up stands was left out of the page while it had
    // nothing to say, and the core set reads it as there and empty. v1 says "Before the
    // first look-up it says nothing".
    't-parcel-lookup.angular.c2.v1.s1', 't-parcel-lookup.angular.c2.v1.s2', 't-parcel-lookup.react.c2.v1.s2', 't-parcel-lookup.svelte.c2.v1.s2'],
};
const ofContract = (run) => (CONTRACT[run.model.name] ?? []).some((n) => run.file.endsWith(`${n}.json`));

/** Spearman's rank correlation, ties at their mean rank. */
export function spearman(x, y) {
  const rank = (v) => v.map((a) => (v.filter((b) => b < a).length + v.filter((b) => b <= a).length + 1) / 2);
  const [p, q] = [rank(x), rank(y)]; const [mp, mq] = [mean(p), mean(q)];
  const s = (a, ma, b, mb) => a.reduce((t, _, i) => t + (a[i] - ma) * (b[i] - mb), 0);
  return s(p, mp, q, mq) / Math.sqrt(s(p, mp, p, mp) * s(q, mq, q, mq));
}

/** The exact two-sided 95% interval of a share, in percent. */
export function exactInterval(k, n) {
  if (!n) return null;
  const tail = (p, from) => { let s = 0; for (let i = from; i <= n; i++) { let l = 0; for (let j = 0; j < i; j++) l += Math.log((n - j) / (i - j)); s += Math.exp(l + i * Math.log(p) + (n - i) * Math.log(1 - p)); } return s; };
  const solve = (f) => { let lo = 0; let hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m)) lo = m; else hi = m; } return (lo + hi) / 2; };
  const lower = k === 0 ? 0 : solve((p) => tail(p, k) < 0.025); const upper = k === n ? 1 : solve((p) => 1 - tail(p, k + 1) > 0.025);
  return [round(100 * lower, 1), round(100 * upper, 1)];
}
const share = (k, n) => ({ runs: k, of: n, percent: n ? round((100 * k) / n, 1) : null, interval_percent: exactInterval(k, n) });

/** The run as it stood at its first submission: the events to it, and what they used. */
export function toFirstSubmission(run) {
  const i = run.events.findIndex((e) => e.type === 'exec.accept');
  const events = i < 0 ? run.events : run.events.slice(0, i + 1); const calls = events.filter((e) => e.type === 'model.call');
  return { ...run, events, usage: { ...run.usage, calls: calls.length, output_tokens: calls.reduce((s, e) => s + (e.output_tokens ?? 0), 0) } };
}

/** The run's first build once it has written a file, its own or the harness's. */
export function firstBuild(run) {
  const wrote = run.events.findIndex((e) => e.type === 'gen.edit');
  return wrote < 0 ? null : run.events.find((e, i) => i > wrote && (e.type === 'exec.build' || e.type === 'harness.build')) ?? null;
}
const TEST_FILE = /^src\/.*\.(spec|test)\.[a-z]+$/;
function testFileTokens(run) {
  const trees = treesOf(run); const cp = trees && lastSubmission(trees);
  if (!cp) return 0;
  return Object.entries(cp.changed).filter(([p]) => TEST_FILE.test(p)).reduce((s, [, sha]) => s + countTokens(trees.blob(sha).toString('utf8')), 0);
}

/** H5's two shares over a set of runs. */
export function readH5(runs) {
  const failed = runs.filter((r) => { const b = firstBuild(r); return b && !b.ok && (b.diagnostics?.length ?? 0) > 0; });
  const early = runs.filter((r) => { const s = r.events.findIndex((e) => e.type === 'harness.build'); return r.events.some((e, i) => e.type === 'exec.build' && (s < 0 || i < s)); });
  return { first_build_failed: share(failed.length, runs.length), of_them_green_with_no_hint: share(failed.filter((r) => r.green && !r.hints.length).length, failed.length), built_before_submitting: share(early.length, runs.length) };
}

function main() {
  guardArgs(import.meta.url, { string: ['--out'] });
  const at = process.argv.indexOf('--out'); const outPath = at > 0 ? process.argv[at + 1] : null;
  const ledger = new Map(JSON.parse(readFileSync(join(ROOT, 'tools', 'run-ledger.json'), 'utf8')).runs.filter((e) => e.trace).map((e) => [e.trace.split('\\').join('/'), e]));
  const entry = (r) => ledger.get(relative(ROOT, r.path).split('\\').join('/')) ?? null;
  const runs = measurementDirs(ROOT).flatMap((dir) => loadRuns({ root: ROOT, dir })).filter((r) => EFFORT_TASKS.includes(r.task));
  const models = [...new Set(runs.map((r) => r.model.name))].sort(); const tasks = [...EFFORT_TASKS].sort();
  const rows = runs.map((r) => effortOf(r, entry(r)));
  const read = (xs, measure) => { const t = layout(xs, tasks, models, measure); const p = permutationP(t); return { index: indexOf(t), f: round(fOf(t), 2), p: round(p), pairs_named: p <= 0.05 ? pairsOf(t).filter((x) => x.separated).map((x) => x.pair.join(' and ')) : [] }; };
  const points = models.flatMap((m) => { const idx = indexOf(layout(rows, tasks, [m])); return FRAMEWORKS.map((f) => ({ framework: f, model: m, b_count: round(scoreBCount(runs.filter((r) => r.model.name === m && r.framework === f)).count, 1), effort_percent: idx[f].percent })); });
  const byPoint = (value) => Object.fromEntries(FRAMEWORKS.map((f) => [f, { both: value(runs.filter((r) => r.framework === f)), ...Object.fromEntries(models.map((m) => [m, value(runs.filter((r) => r.framework === f && r.model.name === m))])) }]));
  const cut = runs.filter(ofContract); const named = Object.values(CONTRACT).flat().length;
  if (cut.length !== named) throw new Error(`${named} runs are named as the contract's and ${cut.length} are there`);
  const type = new Map(runs.map((r) => [r.task, r.type]));
  const way = (kind) => Object.fromEntries(FRAMEWORKS.map((f) => {
    const xs = runs.filter((r) => r.framework === f && (type.get(r.task) === 'Generation') === (kind === 'making'));
    const some = (g) => xs.filter(g).length; const each = (t) => round(mean(xs.map((r) => r.events.filter((e) => e.type === t).length)), 2);
    const after = (r, g) => { const w = r.events.findIndex((e) => e.type === 'gen.edit'); return r.events.some((e, i) => i > w && g(e)); };
    return [f, { runs: xs.length, own_build_failed: some((r) => after(r, (e) => e.type === 'exec.build' && !e.ok)), own_test_failed: some((r) => after(r, (e) => e.type === 'exec.test' && e.failed.length > 0)), first_submission_not_green: some((r) => r.events.filter((e) => e.type === 'exec.accept').length > 1), wrote_a_test_file: some((r) => r.events.some((e) => e.type === 'gen.edit' && e.files.some((p) => TEST_FILE.test(p)))), writes_a_run: each('gen.edit'), builds_a_run: each('exec.build'), test_runs_a_run: each('exec.test') }];
  }));
  const out = {
    _what: "Beside 1.1's effort comparison (tools/measure-effort-beside.mjs, audit §338). 'registered' holds H4 and H5 as the pre-registration words them. 'after_the_fact' was written once the result of corpus/effort-1.1.json was known: it says how far the result leans on what was found, and decides nothing.",
    runs: runs.length, models,
    registered: {
      h4: { spearman: round(spearman(points.map((p) => p.b_count), points.map((p) => p.effort_percent)), 2), points },
      h5: byPoint(readH5),
      given_a_hint: byPoint((xs) => share(xs.filter((r) => r.hints.length).length, xs.length)),
    },
    after_the_fact: {
      contract: { runs_cut_at_their_first_submission: cut.length, by_framework: Object.fromEntries(FRAMEWORKS.map((f) => [f, cut.filter((r) => r.framework === f).length])), ...read(runs.map((r) => effortOf(ofContract(r) ? toFirstSubmission(r) : r, entry(r)))) },
      test_files: read(runs.map((r) => { const e = effortOf(r, entry(r)); return { ...e, output: Math.max(1, e.output - testFileTokens(r)) }; })),
      dollars: { total: round(runs.reduce((s, r) => s + entry(r).cost_usd, 0), 2), ...read(runs.map((r) => ({ ...effortOf(r, entry(r)), dollars: entry(r).cost_usd })), (r) => r.dollars) },
      on_the_way: { making_a_page: way('making'), changing_one: way('changing') },
    },
  };
  if (outPath) writeFileSync(join(ROOT, outPath), JSON.stringify(out, null, 2) + '\n');
  const line = (x) => FRAMEWORKS.map((f) => `${f} ${x[f].percent > 0 ? '+' : ''}${x[f].percent}%`).join('  ');
  console.log(`H4: Spearman ${out.registered.h4.spearman} over ${points.length} points\n  ${points.map((p) => `${p.framework}/${p.model.split('-')[1]} ${p.b_count} ${p.effort_percent}%`).join('  ')}`);
  for (const f of FRAMEWORKS) { const h = out.registered.h5[f].both; const g = out.registered.given_a_hint[f].both; console.log(`H5 ${f}: first build failed ${h.first_build_failed.runs}/${h.first_build_failed.of}, of them green with no hint ${h.of_them_green_with_no_hint.runs}; built before submitting ${h.built_before_submitting.percent}%; given a hint ${g.runs}/${g.of}`); }
  for (const k of ['contract', 'test_files', 'dollars']) { const x = out.after_the_fact[k]; console.log(`after the fact, ${k}: F ${x.f}, p ${x.p}  ${line(x.index)}\n  pairs: ${x.pairs_named.join(', ') || 'none'}`); }
  for (const [k, w] of Object.entries(out.after_the_fact.on_the_way)) for (const f of FRAMEWORKS) console.log(`${k} ${f}: ${JSON.stringify(w[f])}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
