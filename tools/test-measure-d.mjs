#!/usr/bin/env node
// The self-test of tools/measure-d.mjs.
//
//   node tools/test-measure-d.mjs
//
// Every case writes a stand-in D arm — traces and the kept submission trees
// the harness's --keep-submissions leaves — over the real catalogue's two
// Generation L1 tasks, the real panel, the real frozen scaffolds and the real
// reference editions, and reads it with the real judge. A candidate tree starts
// as the reference tree (scaffold with the reference edition over it) and each
// case edits it; the figures each case checks are worked in its comment first.

import { writeFileSync, readFileSync, mkdtempSync, mkdirSync, rmSync, existsSync, readdirSync, appendFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const TOOL = join(HERE, 'measure-d.mjs');
const work = mkdtempSync(join(tmpdir(), 'aoi-d-test-'));
const LF = String.fromCharCode(10);

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

const FW = ['react', 'vue', 'svelte', 'solid', 'angular'];
const TASKS = ['t-note-list', 't-tally-board'];
const COND = { c0: { tau: 0, pull: 'none' }, c2: { tau: 0, pull: 'clean' } };
const SOURCE = /\.(ts|tsx|vue|svelte)$/;
const sha = (text) => createHash('sha256').update(text).digest('hex');

function walk(base, prefix = '') {
  const out = [];
  for (const e of readdirSync(base, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walk(join(base, e.name), rel));
    else if (e.isFile()) out.push(rel);
  }
  return out;
}
// The reference tree's source files under src/, plus one file outside src/
// so the snapshot's hash covers more than what is compared.
const refCache = new Map();
function referenceTree(task, fw) {
  const key = `${task}|${fw}`;
  if (!refCache.has(key)) {
    const tree = new Map();
    for (const base of [join(ROOT, 'tools', 'scaffolds', fw, 'files'), join(ROOT, 'tasks', task, 'reference', fw, 'files')]) {
      for (const p of walk(base)) if (p.startsWith('src/') && SOURCE.test(p)) tree.set(p, readFileSync(join(base, p), 'utf8'));
    }
    tree.set('index.html', '<!doctype html>');
    refCache.set(key, tree);
  }
  return new Map(refCache.get(key));
}

let seq = 0;
// A whole arm at the floor allocation: 2 tasks × 2 conditions × 2 variants × 5
// seeds per framework. over(task, fw, cond, i) returns options for run i (0..9
// of a task × condition unit): { green, edit(tree) → tree, skipArtifact,
// tamper, twoRunDirs }, or null to leave the run out.
function arm(over = () => ({})) {
  const name = `arm-${seq++}`;
  const traces = join(work, name);
  const artifacts = join(work, `${name}-artifacts`);
  mkdirSync(traces, { recursive: true });
  mkdirSync(artifacts, { recursive: true });
  for (const fw of FW) {
    for (const cond of ['c2', 'c0']) {
      for (const task of TASKS) {
        for (let i = 0; i < 10; i += 1) {
          const o = over(task, fw, cond, i);
          if (o === null) continue;
          const variant = i < 5 ? 'v1' : 'v2';
          const seed = (i % 5) + 1;
          const base = `${task}.${fw}.${cond}.${variant}.s${seed}`;
          const green = o.green ?? true;
          const tree = o.edit ? o.edit(referenceTree(task, fw)) : referenceTree(task, fw);
          const files = [...tree.keys()].sort();
          const ev = [{ type: 'agent.step', tool: 'read', args_digest: 'x' }];
          // The harness's tree_hash: path, NUL, content, joined by LF.
          ev.push({ type: 'artifact.snapshot', submission_index: 1, tree_hash: sha(files.map((p) => `${p}${String.fromCharCode(0)}${tree.get(p)}`).join(LF)), files });
          ev.push({ type: 'exec.accept', submission_index: 1, core: [{ test_id: 'a', passed: green }], new_regressions: [], green });
          ev.push({ type: 'run.end', status: green ? 'green' : 'not_green', gates: { boot: true, core: green }, checkpoints: [] });
          writeFileSync(join(traces, `${base}.json`), JSON.stringify({
            schema: 'aoi-trace/0.7',
            run: { task: { id: task }, framework: { name: fw }, model: { name: o.model ?? 'claude-opus-5-5' }, condition: COND[cond], prompt_variant: variant, seed },
            events: ev,
          }));
          if (o.skipArtifact) continue;
          for (const runDir of o.twoRunDirs ? ['aoi-run-x1', 'aoi-run-x2'] : ['aoi-run-x1']) {
            const sub = join(artifacts, base, runDir.replace('aoi-run-', `aoi-run-${fw}-`), 'submissions', '1');
            for (const p of files) {
              mkdirSync(dirname(join(sub, p)), { recursive: true });
              writeFileSync(join(sub, p), tree.get(p));
            }
            if (o.tamper) appendFileSync(join(sub, files.find((p) => p.startsWith('src/'))), LF + '// changed after the snapshot');
          }
        }
      }
    }
  }
  return { traces, artifacts };
}
function measure({ traces, artifacts }, extra = []) {
  const out = join(work, `out-${seq++}.json`);
  const r = spawnSync(process.execPath, [TOOL, '--traces', traces, '--artifacts', artifacts, '--out', out, ...extra], { encoding: 'utf8' });
  return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '', json: r.status === 0 && existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null };
}
const unit = (j, c, fw) => j.units[c].find((u) => u.framework === fw);
const withExtra = (tree) => { tree.set('src/extra.ts', 'export const extra = 1;'); return tree; };

// ---- every artifact is the reference tree --------------------------------------
// All 200 green and byte-identical to the reference: 20 judged per framework
// and condition, all in the class, D_conv 1, points 100 everywhere -> ŝ 0, U 0,
// median 100 -> excluded under C0 and C2 -> the pair is excluded.
{
  const m = measure(arm());
  const j = m.json;
  check(m.status === 0 && j, 'the all-reference arm is read', m.stderr);
  if (j) {
    check(j.run_facts.judged === 200 && j.run_facts.in_class === 200 && j.run_facts.left_out.length === 0,
      '200 judged, 200 in the class, none left out', JSON.stringify(j.run_facts));
    check(unit(j, 'c2', 'react').judged === 20 && unit(j, 'c0', 'angular').d_conv === 1,
      '20 judged per framework and condition (2 tasks x 2 variants x 5 seeds), D_conv 1', JSON.stringify(unit(j, 'c2', 'react')));
    check(j.pairs.c0.test.state === 'excluded' && j.pairs.c2.test.state === 'excluded' && j.pairs.c2.test.median === 100,
      'both conditions: all at 100 -> excluded', JSON.stringify([j.pairs.c0.test, j.pairs.c2.test]));
    check(j.verdict.state === 'excluded', 'the pair is excluded: the conjunction holds', JSON.stringify(j.verdict));
  }
}

// ---- every artifact carries a file the reference does not -----------------------
// src/extra.ts on every run: 'extra-in-candidate' -> none in the class, D_conv
// 0, points 0 everywhere -> ŝ 0, U 0, median 0: under the band -> not-near-top
// under both -> kept. A pair at zero for every framework is not excluded.
{
  const m = measure(arm(() => ({ edit: withExtra })));
  const j = m.json;
  check(j && j.run_facts.in_class === 0 && unit(j, 'c2', 'vue').d_conv === 0,
    'a file the reference does not have puts the artifact outside the class: D_conv 0', JSON.stringify(j?.run_facts));
  check(j && j.pairs.c2.test.state === 'not-near-top' && j.pairs.c2.test.median === 0 && j.verdict.state === 'kept',
    'all at 0 -> not-near-top, the pair kept', JSON.stringify(j?.pairs.c2.test));
  const r = j && j.runs.find((x) => x.state === 'judged');
  check(r && r.differences.length === 1 && r.differences[0].path === 'src/extra.ts' && r.differences[0].verdict === 'extra-in-candidate',
    'and the difference is named: src/extra.ts, extra-in-candidate', JSON.stringify(r?.differences));
}

// ---- dispersion under C2 only, and the conjunction --------------------------------
// react under C2: runs 5..9 of each task carry the extra file -> 10 of 20 in
// the class, 50 points; the other four 100. Points (50, 100, 100, 100, 100):
// mean 90, deviations −40, 10, 10, 10, 10, SS 2000, ŝ = √(2000/4) = 22.361 ->
// found-dispersion. C0 all 100 -> excluded. The pair needs both -> kept.
{
  const m = measure(arm((task, fw, cond, i) => (fw === 'react' && cond === 'c2' && i >= 5 ? { edit: withExtra } : {})));
  const j = m.json;
  check(j && unit(j, 'c2', 'react').in_class === 10 && unit(j, 'c2', 'react').d_conv === 0.5,
    'react under C2: 10 of 20 in the class', JSON.stringify(j && unit(j, 'c2', 'react')));
  check(j && Math.abs(j.pairs.c2.test.s_hat - 22.3607) < 0.01 && j.pairs.c2.test.state === 'found-dispersion' && j.pairs.c0.test.state === 'excluded',
    'C2: ŝ 22.361 -> found-dispersion; C0: excluded', JSON.stringify([j?.pairs.c2.test, j?.pairs.c0.test]));
  check(j && j.verdict.state === 'kept' && j.verdict.per_condition.c2 === 'found-dispersion',
    'excluded under one condition is not excluded: the pair is kept', JSON.stringify(j?.verdict));
}

// ---- a C0 arm that comes back under-powered blocks the exclusion -----------------
// Under C0 every framework but react has runs 4..9 of both tasks not green ->
// 4 green per task, 8 judged, under n_D 10 -> only react clears -> n_eff 1 ->
// under-powered. C2 all 100 -> excluded. "a C0 arm that comes back
// under-powered blocks it outright" -> kept.
{
  const m = measure(arm((task, fw, cond, i) => (cond === 'c0' && fw !== 'react' && i >= 4 ? { green: false } : {})));
  const j = m.json;
  check(j && unit(j, 'c0', 'vue').judged === 8 && unit(j, 'c0', 'vue').below_floor && !unit(j, 'c0', 'react').below_floor,
    'vue under C0: 8 judged, under n_D 10; react 20', JSON.stringify(j && unit(j, 'c0', 'vue')));
  check(j && j.pairs.c0.test.state === 'under-powered' && j.pairs.c0.test.n_eff === 1 && j.pairs.c2.test.state === 'excluded' && j.verdict.state === 'kept',
    'C0 under-powered (n_eff 1) blocks the exclusion C2 would give: kept', JSON.stringify(j?.verdict));
}

// ---- the judge decides what is not byte-identical --------------------------------
// t-tally-board's given src/lib/tally.ts: a comment added at the top is absorbed
// (formatting-and-comment-differences) -> judged equivalent, still in the
// class; a + 1 made + 2 changes the program -> not equivalent, outside it. Both
// on every run of t-tally-board under C2 for svelte: the comment on v1 runs,
// the change on v2 runs -> 5 + 10 (t-note-list) = 15 of 20 in the class.
{
  const tally = 'src/lib/tally.ts';
  const m = measure(arm((task, fw, cond, i) => {
    if (task !== 't-tally-board' || fw !== 'svelte' || cond !== 'c2') return {};
    return { edit: (tree) => { tree.set(tally, i < 5 ? `// a note${LF}${tree.get(tally)}` : tree.get(tally).replace('t.count + 1', 't.count + 2')); return tree; } };
  }));
  const j = m.json;
  const runs = j ? j.runs.filter((r) => r.task === 't-tally-board' && r.framework === 'svelte' && r.condition === 'c2') : [];
  const commented = runs.filter((r) => r.variant === 'v1');
  const changed = runs.filter((r) => r.variant === 'v2');
  check(commented.length === 5 && commented.every((r) => r.in_class && r.judged_paths === 1),
    'a comment in the given file goes to the judge and is absorbed: in the class', JSON.stringify(commented[0]));
  check(changed.length === 5 && changed.every((r) => !r.in_class && r.differences[0].path === tally && r.differences[0].verdict === 'not-equivalent'),
    'a changed operator in the given file is judged not equivalent: outside the class — the given file is part of the artifact', JSON.stringify(changed[0]?.differences));
  check(j && unit(j, 'c2', 'svelte').in_class === 15, 'svelte under C2: 15 of 20', JSON.stringify(j && unit(j, 'c2', 'svelte')));
}

// ---- the version's reading leaves the test files out; the whole tree beside it ------
// angular's t-tally-board reference leaves the scaffold's src/app/app.spec.ts
// alone; every angular run here rewrites its expected title. Tests left out (the
// version's reading, §5.2-D / §2.2): 20 of 20. Whole tree: the spec differs ->
// 10 of 20 per condition (t-note-list only). Points under C2: all 100 ->
// excluded on the version's reading; angular 50 -> found-dispersion on the
// whole tree; the two verdicts differ. Audit §244 had the readings the other
// way round, and §246 corrects it.
{
  const spec = 'src/app/app.spec.ts';
  const m = measure(arm((task, fw) => (task === 't-tally-board' && fw === 'angular'
    ? { edit: (tree) => { tree.set(spec, tree.get(spec).replace("'Hello, app'", "'Tallies'")); return tree; } } : {})));
  const j = m.json;
  const u = j && unit(j, 'c2', 'angular');
  check(u && u.in_class === 20 && u.in_class_whole_tree === 10,
    'angular: an edited spec leaves the artifact in the class with tests left out (20/20) and takes it out on the whole tree (10/20)', JSON.stringify(u));
  check(j && j.verdict.state === 'excluded' && j.verdict_whole_tree.state === 'kept',
    'the version\'s reading (tests left out) excludes the pair, the whole tree keeps it — both are published', JSON.stringify([j?.verdict, j?.verdict_whole_tree]));
  const d = j && j.runs.find((r) => r.framework === 'angular' && r.task === 't-tally-board');
  check(d && d.differences.length === 1 && d.differences[0].path === spec && d.differences[0].test_file === true,
    'the spec\'s difference is still listed, marked as a test file', JSON.stringify(d?.differences));
}

// ---- an artifact that is not its trace's is not judged -----------------------------
// One run each: no kept tree; a kept file changed after the snapshot; two run
// directories under one trace's name. Each is left out and named, and its
// unit loses one judged run (19).
{
  const m = measure(arm((task, fw, cond, i) => {
    if (task !== 't-note-list' || cond !== 'c2' || i !== 0) return {};
    if (fw === 'react') return { skipArtifact: true };
    if (fw === 'vue') return { tamper: true };
    if (fw === 'svelte') return { twoRunDirs: true };
    return {};
  }));
  const j = m.json;
  const states = j ? Object.fromEntries(j.run_facts.left_out.map((x) => [x.file.split('.')[1], x.state])) : {};
  check(states.react === 'artifact-missing' && states.vue === 'artifact-mismatch' && states.svelte === 'artifact-ambiguous' && j.run_facts.left_out.length === 3,
    'missing, tampered and ambiguous artifacts are left out and named', JSON.stringify(j?.run_facts.left_out));
  check(j && unit(j, 'c2', 'react').judged === 19 && unit(j, 'c2', 'react').green === 20,
    'and are not judged: react under C2 has 20 green, 19 judged', JSON.stringify(j && unit(j, 'c2', 'react')));
}

// ---- refusals ---------------------------------------------------------------------
{
  const a = arm();
  const t = JSON.parse(readFileSync(join(a.traces, 't-note-list.react.c2.v1.s1.json'), 'utf8'));
  t.run.task.id = 't-due-dates';
  writeFileSync(join(a.traces, 't-due-dates.react.c2.v1.s1.json'), JSON.stringify(t));
  const m = measure(a);
  check(m.status === 2 && /Generation L1/.test(m.stderr), 'a trace outside the D pair\'s cell is refused', m.stderr);
}
{
  const m = measure(arm((task, fw) => (fw === 'vue' ? { model: 'claude-sonnet-5-5' } : {})));
  check(m.status === 2 && /slice_model/.test(m.stderr), 'a run at another model than slice_model is refused', m.stderr);
}
{
  const a = arm();
  const m = measure({ traces: a.traces, artifacts: join(work, 'nowhere') });
  check(m.status === 2 && /keeps its artifacts/.test(m.stderr), 'a missing artifacts directory is refused', m.stderr);
}
{
  const r = spawnSync(process.execPath, [TOOL], { encoding: 'utf8' });
  check(r.status === 2 && /--traces/.test(r.stderr), 'no --traces is refused', r.stderr);
}

if (existsSync(work)) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }
console.log(`${LF}${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
