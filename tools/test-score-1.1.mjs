#!/usr/bin/env node
// The scorer's checks for what 1.1 adds (audit §310): the 0.8 run record, the
// admitted classifiers, T's version-mixing view, the #11 and #15 views — each with
// a case that must come out otherwise, and a 0.7 run read exactly as before.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runRecord, shippedTestPaths, taskManifest } from './score/lib/runs.mjs';
import { loadClassifiers } from './score/lib/classifiers.mjs';
import { scoreT } from './score/axes/t.mjs';
import { scoreR } from './score/axes/r.mjs';
import { combineV } from './score/axes/v.mjs';
import { scoreI } from './score/axes/i.mjs';
import { normCompliance, developmentCost, wilson, kept, agentSteps, detectionRates } from './score/views/views-1.1.mjs';
import { fRates, fSlope, fDeduction, recordKey } from './score/axes/f.mjs';
import { apiReferences } from './classifiers/api-references.mjs';
import { pointComposites, composeScored } from './score/score.mjs';
import { loadContext } from './score/lib/context.mjs';
import { startingTree, finalArtifact, shippedTestFiles } from './score/lib/artifact.mjs';
import { createHash } from 'node:crypto';
import { detections } from './score/views/trace-rows.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let ran = 0;
let failures = 0;
function check(ok, name, detail = '') {
  ran += 1;
  if (ok) console.log(`ok    ${name}`);
  else { failures += 1; console.error(`FAIL  ${name}\n      ${detail}`); }
}
const refused = (fn) => { try { fn(); return null; } catch (e) { return e.message; } };

const trace = (schema, events, { task = 't-basket', framework = 'react', status = 'green' } = {}) => ({
  schema,
  run: { task: { id: task, variant: 'public' }, framework: { name: framework }, model: { name: 'claude-opus-5-5' }, condition: { tau: 0, pull: 'clean' }, prompt_variant: 'v1', seed: 0, trial: 1, index_version: 'x', components: {}, knobs: {} },
  events: [...events, { type: 'run.end', status, gates: {}, checkpoints: [] }],
});

// ---- the run record --------------------------------------------------------------------
{
  const events = [
    { type: 'model.call', input_tokens: 100, output_tokens: 20, cache_read_tokens: 300, cache_write_tokens: 5, stop_reason: 'tool_use', attempts: 1 },
    { type: 'exec.build', ok: false },
    { type: 'exec.test' },
    { type: 'model.call', input_tokens: 50, output_tokens: 10, cache_read_tokens: 0, cache_write_tokens: 0, stop_reason: 'tool_use', attempts: 2 },
    { type: 'artifact.snapshot', submission_index: 1, tree_hash: 'h', files: [] },
    { type: 'harness.build', submission_index: 1, ok: true },
    { type: 'exec.accept', submission_index: 1, core: [], green: true, new_regressions: [] },
  ];
  const r8 = runRecord({ trace: trace('aoi-trace/0.8', events), file: 'a.json', root: ROOT });
  const laid = shippedTestPaths(taskManifest(ROOT, 't-basket'), { root: ROOT, framework: 'react', schema: 'aoi-trace/0.8' });
  check(laid.includes('tests/vitest.config.ts') && laid.some((p) => /^tests\/shipped-\d+\.test\.ts$/.test(p)) && JSON.stringify(r8.shippedTests) === JSON.stringify(laid),
    'a 0.8 run\'s shipped tests are the files laid from the task\'s shipped/<framework>/files', JSON.stringify(r8.shippedTests));
  check(r8.usage.calls === 2 && r8.usage.input_tokens === 150 && r8.usage.output_tokens === 30 && r8.usage.cache_read_tokens === 300 && r8.usage.cache_write_tokens === 5, 'a 0.8 run\'s usage sums its model.call events', JSON.stringify(r8.usage));
  check(r8.agentBuilds === 1 && r8.agentTests === 1 && r8.submissions[0].build_ok === true, 'exec.build is the agent\'s and harness.build the submission\'s at 0.8');
  const events7 = [
    { type: 'artifact.snapshot', submission_index: 1, tree_hash: 'h', files: [] },
    { type: 'exec.build', submission_index: 1, ok: true },
    { type: 'exec.accept', submission_index: 1, core: [], green: true, new_regressions: [] },
  ];
  const r7 = runRecord({ trace: trace('aoi-trace/0.7', events7), file: 'b.json', root: ROOT });
  check(r7.usage === null && r7.agentBuilds === null && JSON.stringify(r7.shippedTests) === JSON.stringify(shippedTestPaths(taskManifest(ROOT, 't-basket'))) && r7.submissions[0].build_ok === true,
    'a 0.7 run is read as before: no usage, exec.build the harness\'s, the shipped tests the manifest\'s src/ paths', JSON.stringify({ u: r7.usage, s: r7.shippedTests }));
}

// ---- the final artifact: the rebuilt starting tree under the run's changes ---------------------
{
  const digest = JSON.parse(readFileSync(join(ROOT, 'tools', 'scaffolds', 'react', 'scaffold.json'), 'utf8')).digest;
  const base = { root: ROOT, task: 't-stock-list', framework: 'react', cond: 'c2', type: 'Migration', schema: 'aoi-trace/0.8', file: 'x.json', shippedTests: [], stamps: { mode: `documented default development configuration (§3.6); scaffold react@${digest}` } };
  const start = startingTree(base);
  check(start.has('src/lib/stock.ts') && start.has('src/Stock.tsx') && start.has('package.json') && start.has('.gitignore') && !start.has('_gitignore'), 'the starting tree is the scaffold with the task\'s start/ over it', [...start.keys()].join(' '));
  const sha = (b) => createHash('sha256').update(b).digest('hex');
  const dir = mkdtempSync(join(tmpdir(), 'aoi-artifact-'));
  const lay = (manifest) => {
    mkdirSync(join(dir, 'x.checkpoints', 'blobs'), { recursive: true });
    const ref = readFileSync(join(ROOT, 'tasks', 't-stock-list', 'reference', 'react', 'files', 'src', 'Stock.tsx'));
    writeFileSync(join(dir, 'x.checkpoints', 'blobs', sha(ref)), ref);
    writeFileSync(join(dir, 'x.checkpoints', 'manifest.json'), JSON.stringify({ start_files: start.size, start: { 'src/Stock.tsx': sha(start.get('src/Stock.tsx')) }, checkpoints: [{ index: 1, kind: 'submission', changed: { 'src/Stock.tsx': sha(ref) }, deleted: [] }], ...manifest }));
    return { ...base, path: join(dir, 'x.json'), _trees: undefined, _start: undefined };
  };
  const a = finalArtifact(lay({}), { code: true });
  check(a.has('src/lib/stock.ts') && /useState/.test(a.get('src/Stock.tsx')) && !a.has('package.json'), 'the final artifact holds the files the run never touched, and its changes over them', [...a.keys()].join(' '));
  check(/rebuilt holds \d+ files and the run recorded/.test(refused(() => finalArtifact(lay({ start_files: start.size + 1 }))) ?? ''), 'control: a starting tree whose count differs from the run\'s record is refused');
  check(/differs from the run's record at src\/Stock\.tsx/.test(refused(() => finalArtifact(lay({ start: { 'src/Stock.tsx': '0'.repeat(64) } }))) ?? ''), 'control: a starting side whose bytes differ from the run\'s record is refused');
  rmSync(dir, { recursive: true, force: true });
}

// ---- the admitted classifiers --------------------------------------------------------------
{
  check(JSON.stringify(loadClassifiers(ROOT, '0.9')) === '{}', 'the first measurement\'s version admits no classifier');
  const c = loadClassifiers(ROOT, '1.1');
  check(c['t-version-mixing']?.admitted && c['f-borrowed']?.admitted && c['f-invented']?.admitted, '1.1 admits its three classifiers', JSON.stringify(c));
  const fake = mkdtempSync(join(tmpdir(), 'aoi-score-11-'));
  mkdirSync(join(fake, 'corpus'), { recursive: true });
  const rec = JSON.parse(readFileSync(join(ROOT, 'corpus', 'classifier-conformance-1.1.json'), 'utf8'));
  for (const f of Object.keys(rec.classifiers['t-version-mixing'].identity.files)) { mkdirSync(dirname(join(fake, f)), { recursive: true }); cpSync(join(ROOT, f), join(fake, f)); }
  for (const n of ['f-borrowed', 'f-invented']) delete rec.classifiers[n];
  writeFileSync(join(fake, 'corpus', 'classifier-conformance-1.1.json'), JSON.stringify(rec));
  check(loadClassifiers(fake, '1.1')['t-version-mixing']?.admitted === true, 'a record whose files are as measured is read');
  writeFileSync(join(fake, 'tools', 'classifiers', 'version-mixing.mjs'), `${readFileSync(join(ROOT, 'tools', 'classifiers', 'version-mixing.mjs'), 'utf8')}\n// moved\n`);
  check(/moved since/.test(refused(() => loadClassifiers(fake, '1.1')) ?? ''), 'control: a classifier that moved since its record is refused');
  rmSync(fake, { recursive: true, force: true });
}

// ---- T's version-mixing view -----------------------------------------------------------------
{
  const run = (o) => ({ type: 'Migration', level: 'L2', cond: 'c2', schema: 'aoi-trace/0.8', submitted: true, green: true, framework: 'react', task: 't-stock-list', ...o });
  const ctx = (admitted) => ({ root: ROOT, rows: { n_T: 5 }, viewWeights: { T: { mig: 0.5, mix: 0.5 } }, classifiers: admitted ? { 't-version-mixing': { admitted: true } } : {} });
  const five = [run({ _mixing: true }), ...[1, 2, 3, 4].map(() => run({ _mixing: false }))];
  const t = scoreT(five, ctx(true));
  check(t.value === 90 && t.views.mig.points === 100 && t.views.mix.points === 80, 'T is the mean of the success rate and one less the mixing rate, by their weights: 100 and 80 give 90', JSON.stringify(t.views));
  const four = scoreT(five.slice(1), ctx(true));
  check(four.views.mix.points === 0 && four.views.mig.points === 100 && four.value === 50, 'a unit with fewer than n_T submitted runs scores 0 on the mixing view alone', JSON.stringify(four.views));
  const unsubmitted = scoreT([...five, run({ submitted: false, green: false })], ctx(true));
  check(unsubmitted.views.mix.points === 80 && Math.abs(unsubmitted.views.mig.points - 500 / 6) < 1e-9, 'the mixing rate is over submitted runs and the success rate over every run');
  const off = scoreT(five, ctx(false));
  check(off.views === undefined && /not admitted/.test(off.demoted ?? ''), 'on 0.8 runs a version that admits no version-mixing classifier demotes T (§5.2-T at 1.1)', JSON.stringify(off));
  const old = scoreT(five.map((r) => ({ ...r, schema: 'aoi-trace/0.7' })), ctx(true));
  check(old.value === 100 && old.views === undefined && !old.demoted, 'a 0.7 run is scored as 1.0 scored it whatever the version admits');
  const old0 = scoreT(five.map((r) => ({ ...r, schema: 'aoi-trace/0.7' })), ctx(false));
  check(old0.value === 100 && !old0.demoted, 'control: on 0.7 runs a version that admits no classifier scores the success rate alone, as 1.0 did');
}

// ---- §2.3's detections replayed on 1.1's unit (audit §318) ---------------------------------------
{
  const read = { type: 'agent.step', tool: 'read_file' };
  const write = { type: 'gen.edit', files: ['a'] };
  const sub = (d) => [{ type: 'artifact.snapshot' }, { type: 'exec.accept', core: [0, 1, 2].map((i) => ({ test_id: `a${i}`, passed: i >= d })), green: d === 0 }];
  const run = (events, idle_counts = 'unchanging_steps') => ({ schema: 'aoi-trace/0.8', knobs: { N_idle: 4, N_stall: 2, idle_counts }, events });
  const busy = Array.from({ length: 6 }, () => [read, read, write]).flat();
  check(detections(run(busy)).idle === 0 && detections(run(busy, 'every_step')).idle === 4,
    'a write resets 1.1\'s idle count, where 0.7\'s every-step count fires', JSON.stringify([detections(run(busy)), detections(run(busy, 'every_step'))]));
  check(detections(run([read, { type: 'agent.rejected' }, { type: 'retrieval.query' }, { type: 'doc.open' }])).idle === 1,
    'reads, a refused call, a search and a document open are the steps that change nothing');
  check(detections(run([read, read, read, { type: 'exec.build', ok: true }, read, read, read])).idle === 0,
    'the agent\'s own exec.build resets the count');
  // Two non-shrinking submissions fire the stall detection; a submission resets the idle count, so three reads before and three after make no idle detection.
  check(JSON.stringify(detections(run([read, read, read, ...sub(2), ...sub(2), ...sub(2), read, read, read]))) === '{"idle":0,"stall":1}',
    'two non-shrinking submissions fire the stall detection, and a submission resets the idle count', JSON.stringify(detections(run([read, read, read, ...sub(2), ...sub(2), ...sub(2), read, read, read]))));
  check(detections(run([...sub(0), read, read, read, read, read])).idle === 0, 'neither detection fires from the first green on');
}

// ---- §2.2: a shipped test file renamed by the run stays excluded (audit §319) ---------------------------
{
  const dir = mkdtempSync(join(tmpdir(), 'aoi-rename-'));
  const cp = join(dir, 'r.checkpoints');
  mkdirSync(join(cp, 'blobs'), { recursive: true });
  const body = Array.from({ length: 10 }, (_, i) => `expect(line${i}).toBe(true);`).join('\n');
  writeFileSync(join(cp, 'blobs', 'a'), body);
  writeFileSync(join(cp, 'blobs', 'b'), body.replace('line0', 'lineZero'));
  writeFileSync(join(cp, 'blobs', 'c'), 'export const unrelated = 1;\n');
  writeFileSync(join(cp, 'manifest.json'), JSON.stringify({ start: { 'tests/shipped-1.test.ts': 'a' }, checkpoints: [{ kind: 'run_end', changed: { 'tests/moved.test.ts': 'b', 'src/x.ts': 'c' }, deleted: ['tests/shipped-1.test.ts'] }] }));
  const run = { path: join(dir, 'r.json'), shippedTests: ['tests/shipped-1.test.ts', 'tests/shipped-2.test.ts'] };
  const got = [...shippedTestFiles(run)].sort();
  check(got.join() === 'tests/moved.test.ts,tests/shipped-1.test.ts,tests/shipped-2.test.ts',
    'a shipped test the run moved is followed by the differ\'s rename detection and stays excluded; an unrelated new file is not', got.join());
  check([...shippedTestFiles({ shippedTests: ['tests/a.ts'] })].join() === 'tests/a.ts', 'a run with no kept trees has the shipped paths alone');
  rmSync(dir, { recursive: true, force: true });
}

// ---- V: the registered view weights renormalized exactly (§7.1; audit §319) ---------------------------
{
  const ctx = loadContext({ root: ROOT, version: '0.9' });
  const v = combineV({ StG: 100, EOR: 40 }, ctx);
  check(Math.abs(v - 80) < 1e-9, 'V renormalizes the registered 0.5 and 0.25 to two thirds and one third exactly: 100 and 40 give 80, where the recorded 0.6667 and 0.3333 give 80.002', String(v));
  check(combineV({ StG: 100, EOR: null }, ctx) === 100, 'a view with no value leaves the other at its full weight');
}

// ---- R: the mean is over norms, a norm anchoring two levels taking their mean (§5.2-R; audit §319) ---
{
  const norm = (n, level, task) => ({ norm: n, level, task, gold: ['g'], superseded: [], caught: ['c'], untrapped: null });
  const run = (task, level, survives) => ({ type: 'Trap', task, level, cond: 'c2', hints: [], queriesUnhinted: 1, opens: [{ doc_id: 'g', at: 0 }], green: survives,
    last: { accept: { core: [{ test_id: 'c', passed: survives }], new_regressions: [] } } });
  const norms = [norm('A', 'L1', 'a1'), norm('A', 'L2', 'a2'), norm('B', 'L3', 'b')];
  const runs = [run('a1', 'L1', true), run('a2', 'L2', false), run('b', 'L3', true)];
  const r = scoreR(runs, { norms, applicable: 10 }).conditions.c2;
  check(Math.abs(r.R - 0.75) < 1e-9 && r.xs.length === 2, 'R averages over norms: a norm at two levels is the mean of its levels (0.5), beside a norm at one (1), giving 0.75 and not 2/3', JSON.stringify(r));
  check(scoreR(runs, { norms, applicable: 10 }).m === 2, 'and m counts the distinct trapped norms');
  // §5.3's s_min floor (audit §319).
  const under = scoreR(runs, { norms, applicable: 10, silentShare: 0.04, sMin: 0.05 });
  check(under.R === null && under.R_effective === 0 && under.s_R === 0 && /s_min/.test(under.not_measurable ?? ''), 'under s_min, R is not-measurable and R_effective 0, whatever the trap runs say', JSON.stringify(under));
  check(scoreR(runs, { norms, applicable: 10, silentShare: 0.05, sMin: 0.05 }).R !== null, 'at s_min itself R is measured');
}
{
  // n_app (§5.2-I, §7.2; audit §319): every framework of the catalog has 12 applicable norms, so 13 is a floor none clears.
  const i = scoreI(ROOT, 'react', { nApp: 13 });
  const ok5 = scoreI(ROOT, 'react', { nApp: 5 });
  check(i.value === null && /outside the ranking/.test(i.not_scored ?? '') && ok5.value !== null && ok5.applicable === 12,
    'a framework with fewer than n_app applicable core norms is not scored on I; at n_app 5 the twelve clear it', JSON.stringify({ i: i.value, five: ok5.value, applicable: ok5.applicable }));
}

// ---- #11 -----------------------------------------------------------------------------------------
{
  const names = taskManifest(ROOT, 't-shout-box').negative_control.measured.react.caught_beyond_shipped;
  const core = (pass) => [...names.map((n) => ({ test_id: n, passed: pass })), { test_id: 'something else', passed: false }];
  const sub = (pass, green = false) => ({ accept: { core: core(pass), green } });
  const trap = (first, last, o = {}) => ({ type: 'Trap', level: 'L1', cond: 'c2', task: 't-shout-box', framework: 'react', model: { name: 'm' }, root: ROOT, submitted: true, first, last, green: last.accept.green, queriesUnhinted: 0, ...o });
  check(kept(sub(true), names) && !kept(sub(false), names), 'a submission keeps the norm when its norm-bearing assertions pass, whatever else fails');
  const v = normCompliance([trap(sub(false), sub(true, true)), trap(sub(true), sub(true), { queriesUnhinted: 2 }), { ...trap(sub(true), sub(true)), submitted: false, green: false }]);
  const p = v.by_point[0];
  check(p.runs === 3 && p.submitted === 2 && p.kept_at_first.k === 1 && p.kept_at_last.k === 2 && p.green_at_first.k === 0 && p.green_at_end.k === 1,
    'kept at the first and the last submission over submitted runs, green beside', JSON.stringify(p));
  check(p.r_stages.observed === 1 && p.r_stages.not_observed === 2 && p.r_stages.kept_at_first_among_not_observed.k === 0 && p.r_stages.kept_at_first_among_observed.k === 1,
    'a run that did not search is not observed at R\'s stages, and is not counted as 0', JSON.stringify(p.r_stages));
  check(/no norm-bearing assertions/.test(refused(() => normCompliance([trap(sub(true), sub(true), { task: 't-basket' })])) ?? ''), 'a task with no recorded norm-bearing assertions is refused');
  const w = wilson(8, 10);
  check(w[0] === 0.4902 && w[1] === 0.9433, 'Wilson\'s interval by hand: 8 of 10', JSON.stringify(w));
}

// ---- #15 -----------------------------------------------------------------------------------------
{
  const r = (o) => ({ type: 'Generation', level: 'L1', framework: 'vue', model: { name: 'm' }, schema: 'aoi-trace/0.8', green: true, submissions: [{}], toolingWrites: [], usage: { calls: 3, input_tokens: 10, output_tokens: 5, cache_read_tokens: 80, cache_write_tokens: 10 }, agentBuilds: 1, agentTests: 2,
    events: [{ type: 'agent.step' }, { type: 'gen.edit' }, { type: 'exec.build' }, { type: 'exec.test' }, { type: 'exec.test' }, { type: 'model.call' }], ...o });
  check(agentSteps(r()) === 6, 'a 0.8 run\'s steps are its agent events, its builds and test runs and its submissions');
  check(agentSteps(r({ schema: 'aoi-trace/0.7' })) === 3, 'a 0.7 run\'s steps are 1.0\'s agent events and its submissions');
  const c = developmentCost([r(), r({ green: false, usage: { calls: 1, input_tokens: 0, output_tokens: 15, cache_read_tokens: 0, cache_write_tokens: 0 } })]).by_point[0];
  check(c.per_run.input_tokens === 50 && c.per_run.output_tokens === 10 && c.per_run.calls === 2 && c.per_green_run.input_tokens === 100 && c.per_green_run.output_tokens === 20,
    'input is uncached with the cache; per green run divides the group\'s spending by its green runs', JSON.stringify(c));
  const noUsage = developmentCost([r({ usage: null })]).by_point[0];
  check(noUsage.with_usage === 0 && noUsage.per_run.input_tokens === null && noUsage.per_green_run === null, 'a run with no usage gives no token figure rather than 0');
}

// ---- #23 -----------------------------------------------------------------------------------------
{
  const row = (detected, false_flags) => ({ detected, false_flags, detection: detected / 14, false_flag_rate: false_flags / 10, J: Math.round((detected / 14 - false_flags / 10) * 10000) / 10000 });
  const v = detectionRates({ n_ex: 14, specificity_sample: ['t'], static_findings_on_references: { vue: { t: [] } }, pairs: [
    { framework: 'vue', norm: 'a', classification: 'silent', static: row(14, 0), runtime: row(0, 0) },
    { framework: 'vue', norm: 'b', classification: 'silent', static: row(1, 2), runtime: row(12, 0) },
    { framework: 'vue', norm: 'c', classification: 'silent', static: row(14, 1), runtime: row(0, 0) },
  ] }).by_framework[0];
  check(v.static.passes_all_flag === 1 && v.static.j_negative === 1 && v.static.j_positive === 2 && v.runtime.silent_both_sides === 2 && v.static.max_j === 1,
    'per framework: J above and below 0, silent on both sides, and the pairs that would pass the all-flag rule on the sample', JSON.stringify({ s: v.static, r: v.runtime }));
}
{
  // The two readings of a flag, shown only where the view's reading passes the pair (audit §312).
  const row = (detected, false_flags) => ({ detected, false_flags, detection: detected / 14, false_flag_rate: false_flags / 10, J: 0 });
  const record = (found) => ({ n_ex: 14, specificity_sample: ['t1', 't2', 't3'], static_findings_on_references: found, pairs: [
    { framework: 'vue', norm: 'a', classification: 'silent', static: row(14, 0), runtime: row(0, 0) },
    { framework: 'vue', norm: 'c', classification: 'silent', static: row(14, 1), runtime: row(0, 0) },
  ] });
  const ps = detectionRates(record({ vue: { t1: ['vue/multi-word-component-names'], t2: [], t3: ['x', 'y'] } })).by_framework[0].pairs;
  const a = ps.find((p) => p.norm === 'a').readings;
  check(a.rule_that_caught.passes_all_flag === true && a.any_finding.references_flagged === 2 && a.any_finding.of === 3 && a.any_finding.passes_all_flag === false && a.any_finding.flagged.join() === 't1,t3' && /frozen classification \(silent\)/.test(a.scored_as),
    'a pair passing under the view\'s reading shows the any-finding reading beside it, and that it is scored on the frozen class', JSON.stringify(a));
  check(!('readings' in ps.find((p) => p.norm === 'c')), 'a pair not passing under the view\'s reading carries no second reading');
  const clean = detectionRates(record({ vue: { t1: [], t2: [], t3: [] } })).by_framework[0].pairs[0].readings;
  check(clean.any_finding.passes_all_flag === true && clean.any_finding.flagged.length === 0, 'with no finding on any reference both readings pass');
  check(/no static findings/.test(refused(() => detectionRates(record({}))) ?? ''), 'a passing pair whose framework has no findings recorded is refused');
}
{
  // On the measured record: only vue's n-late-response-writes-to-gone-view carries two readings.
  const rec = JSON.parse(readFileSync(join(ROOT, 'corpus', 'i-specificity-1.1.json'), 'utf8'));
  const withReadings = detectionRates(rec).by_framework.flatMap((f) => f.pairs.filter((p) => p.readings).map((p) => ({ fw: f.framework, ...p })));
  check(withReadings.length === 1 && withReadings[0].fw === 'vue' && withReadings[0].norm === 'n-late-response-writes-to-gone-view'
    && withReadings[0].readings.any_finding.references_flagged === 6 && withReadings[0].readings.any_finding.of === 10,
  'the measured record: one pair passes under the view\'s reading, and six of its ten references carry another finding', JSON.stringify(withReadings.map((p) => [p.fw, p.norm, p.readings?.any_finding])));
}

// ---- F ---------------------------------------------------------------------------------------------
{
  const occ = (n) => Array.from({ length: n }, () => ({ rule: 'x' }));
  const runs = [];
  const record = { runs: {} };
  const add = (type, level, cond, b, i, refs, submitted = true) => {
    const r = { type, level, cond, submitted, framework: 'react', file: `r${runs.length}.json`, path: `/x/dir/r${runs.length}.json` };
    runs.push(r);
    if (submitted) record.runs[recordKey(r)] = { borrowed: occ(b), invented: occ(i), api_references: refs };
  };
  // Generation L1 under C2: 1 of 2 artifacts borrowed; Repair L2 under C2: 1 of 1 invented; a C3 artifact; an unsubmitted run.
  add('Generation', 'L1', 'c2', 2, 0, 10); add('Generation', 'L1', 'c2', 0, 0, 10);
  add('Repair', 'L2', 'c2', 0, 1, 5); add('Repair', 'L2', 'c3', 3, 0, 5); add('Repair', 'L2', 'c2', 0, 0, 0, false);
  add('Comprehension', 'L1', 'c2', 0, 0, 0, false);
  const f = fRates(runs, record);
  check(f.borrowed.macro === 0.25 && f.invented.macro === 0.5 && f.sum === 0.75, 'macro rates per cell under C2, then the mean over the cells: (1/2 + 0/1)/2 and (0/2 + 1/1)/2', JSON.stringify({ b: f.borrowed.macro, i: f.invented.macro }));
  check(f.borrowed.micro === 2 / 25 && f.invented.micro === 1 / 25 && f.borrowed.c3_macro === 1, 'micro is the occurrences over the API references under C2, pooled; C3 is published apart, over the cells that ran it', JSON.stringify({ b: f.borrowed.micro, i: f.invented.micro, c3: f.borrowed.c3_macro }));
  const off = fRates(runs, record, { admitted: { borrowed: true, invented: false } });
  check(off.invented.macro === 0 && off.invented.macro_measured === 0.5 && off.sum === 0.25, 'a class the version does not admit contributes 0 and is published as measured');
  check(/that F's record does not hold/.test(refused(() => fRates(runs, { runs: {} })) ?? ''), 'a submitted run the record does not hold is refused');
  const pts = (rates) => rates.map(([framework, sum]) => ({ framework, F: { sum } }));
  const s = fSlope(pts([['a', 0.1], ['b', 0.2], ['c', 0.3], ['d', 0.4], ['e', 0.5]]));
  check(Math.abs(s.phi - 2.5 / 0.3) < 1e-9 && !s.conflicting && Math.abs(fDeduction(0.3, s) - 2.5) < 1e-9 && Math.abs(fDeduction(0.5, s) - (2.5 / 0.3) * 0.5) < 1e-9,
    'φ makes the median framework lose half of F_max', JSON.stringify(s));
  const c = fSlope(pts([['a', 0.1], ['b', 0.1], ['c', 0.1], ['d', 0.1], ['e', 1.0]]));
  check(c.conflicting && Math.abs(c.phi - 5) < 1e-9 && Math.abs(fDeduction(1.0, c) - 5) < 1e-9, 'where the top rate passes twice the median, φ is the largest slope that keeps the top at F_max', JSON.stringify(c));
  const z = fSlope(pts([['a', 0], ['b', 0], ['c', 0], ['d', 0.2], ['e', 0.3]]));
  check(z.phi === null && z.state === 'zero-rate panel' && fDeduction(0.3, z) === null, 'a panel whose median rate is 0 sets no φ, and F has no term');
  check(fSlope(pts([['a', null]])).state === 'artifact-free panel', 'a panel with no artifact sets no φ');
  const two = fSlope([{ framework: 'a', F: { sum: 0.2 } }, { framework: 'a', F: { sum: 0.4 } }, { framework: 'b', F: { sum: 0.1 } }]);
  check(Math.abs(two.frameworks.find((x) => x.framework === 'a').rate - 0.3) < 1e-9 && two.median === 0.1, 'a framework\'s rate is the mean of its points, and the median is the lower one', JSON.stringify(two));
  // The composite: F's deduction under the slope, or no term with the label.
  const w = loadContext({ root: ROOT, version: '0.9' }).weights;
  const p = { axes: Object.fromEntries(['I', 'P', 'V', 'K', 'T', 'A'].map((a) => [a, { value: 60 }])), demoted: ['D', 'L'], bCount: null, caps: {}, F: { sum: 0.3 } };
  p.axes.R = { s_R: 60 }; p.axes.L = { X: true };
  const none = pointComposites(p, { reason: 'test' }, w);
  // §7.2 (audit §319): a point missing a run of its allocation has no composite on the scored pass.
  const hole = { unit: 't-note-list|c2|v1', got: 4, floor: 5, recommended: 10 };
  const withheld = composeScored({ ...p, allocation: { missing: [hole] } }, { reason: 'test' }, w);
  const sensitivity = composeScored({ ...p, allocation: { missing: [hole] } }, { reason: 'test' }, w, null, { allocationHolds: false });
  check(withheld.total === null && withheld.core === null && withheld.missing_runs[0].unit === hole.unit && sensitivity.total === none.total && composeScored({ ...p, allocation: { missing: [] } }, { reason: 'test' }, w).total === none.total,
    'a point missing a run of its allocation has no composite on the scored pass; a pass over a subset, and a complete point, compose as before', JSON.stringify({ withheld, s: sensitivity.total, n: none.total }));
  const slope = { phi: 2.5 / 0.3 };
  const withF = pointComposites(p, { reason: 'test' }, w, slope);
  const unanchored = pointComposites(p, { reason: 'test' }, w, { phi: null, state: 'zero-rate panel' });
  check(none.F === 0 && none.F_label === undefined && Math.abs(withF.F - 2.5) < 1e-9 && withF.F_label === 'measured' && withF.total < none.total,
    'a point under an anchored slope takes F off its composite and says so; without a slope nothing changes', JSON.stringify({ none: [none.total, none.F], withF: [withF.total, withF.F] }));
  check(unanchored.F === 0 && unanchored.F_label === 'not-measurable' && unanchored.total === none.total, 'under no slope the composite carries no F term and is labelled not-measurable');
  // The denominator (audit §309, decision 1).
  const refs = apiReferences({ framework: 'react', root: ROOT, files: new Map([['src/a.tsx', "import { useState } from 'react';\nimport * as React from 'react';\nimport { local } from './local';\nconst [a] = useState(0);\nconst b: React.ReactNode = null;\nReact.useEffect(() => {});\nvoid local; void a; void b;\n// useState in a comment\n"]]) });
  check(refs === 3, 'the API references are the identifiers naming a framework import outside the imports, comments not read', String(refs));
  const svelteRefs = apiReferences({ framework: 'svelte', root: ROOT, files: new Map([['src/A.svelte', '<script lang="ts">\n  let a = $state(0);\n  const b = $derived.by(() => a);\n  const o = { $state: 1 };\n  void o.$state;\n</script>\n<p>{a}{b}</p>']]) });
  check(svelteRefs === 2, 'ambient names count; a key or a member named like one does not', String(svelteRefs));
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
