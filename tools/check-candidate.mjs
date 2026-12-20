#!/usr/bin/env node
// A pilot candidate's validity as a task, by the conditions the 1.1 working
// document's Pre-registration registers (audit §298, §324).
//
//   AOI_WITHHELD_ROOT=<path> node tools/check-candidate.mjs --task <id> [--runs 10]
//        [--framework <fw>]... [--out corpus/candidates-1.1.json]
//
// THE CONDITIONS this reads, at every framework of the panel:
//   - the reference implementation is green: it builds, and every core assertion
//     passes;
//   - the reference run --runs times (10, as registered) gives every core assertion
//     the same verdict each time;
//   - the shipped tests pass on the reference;
//   - where the task has a negative control, it builds and fails every assertion
//     the core set alone holds (the shipped tests' names are the others);
//   - where the task is handed over in a starting tree, that tree builds and the
//     core assertions it already meets are the ones its manifest names as
//     regressions.already_held.
// The adoption criterion itself — the pooled first-submission green rate — is read
// on the pilot's runs, not here.
//
// HOW. Per framework, one fresh temporary directory: the frozen scaffold
// (tools/scaffolds/<fw>), installed with npm ci from its frozen lockfile, the
// reference laid over it, built with the pair spec's build command; the core set
// laid in as __core__ (read through tools/lib/withheld.mjs, which holds a withheld
// core set to its digest) and run --runs times; the shipped tests laid in as the
// harness lays them (files/ into the tree, harness/ beside it as __shipped__) and
// run once. Nothing in the repository is written but --out, where the record of
// this task is replaced and the others kept.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdtempSync, mkdirSync, cpSync, copyFileSync, renameSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';
import { taskMemberPath } from './lib/withheld.mjs';

guardArgs(import.meta.url, { string: ['--task', '--runs', '--framework', '--out'], multiple: ['--framework'] });
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n, f) => { const i = args.indexOf(n); return i >= 0 && i + 1 < args.length ? args[i + 1] : f; };
const refuse = (why) => { console.error(`check-candidate: ${why}`); process.exit(2); };
const TASK = flag('--task', null);
if (!TASK) refuse('--task is required');
const RUNS = Number(flag('--runs', '10'));
const only = args.filter((a, i) => i > 0 && args[i - 1] === '--framework');
const FRAMEWORKS = only.length ? only : ['react', 'vue', 'svelte', 'solid', 'angular'];
const OUT = flag('--out', null);
const taskDir = join(ROOT, 'tasks', TASK);
const manifest = JSON.parse(readFileSync(join(taskDir, 'task.json'), 'utf8'));
const shippedNames = manifest.runner_manifest?.shipped_assertions ?? [];

const sh = (cmd, cwd) => spawnSync(cmd, { cwd, shell: true, encoding: 'utf8', timeout: 900000, maxBuffer: 1 << 26 });
const report = (d, file) => {
  try {
    const j = JSON.parse(readFileSync(join(d, file), 'utf8'));
    return j.testResults.flatMap((t) => t.assertionResults.map((a) => ({ name: a.title, passed: a.status === 'passed' })));
  } catch { return null; }
};

const results = {};
for (const fw of FRAMEWORKS) {
  const spec = JSON.parse(readFileSync(join(ROOT, 'tools', 'pair-specs', `${fw}.${TASK}.json`), 'utf8'));
  const scaffold = JSON.parse(readFileSync(join(ROOT, 'tools', 'scaffolds', fw, 'scaffold.json'), 'utf8'));
  const d = mkdtempSync(join(tmpdir(), `aoi-candidate-${fw}-`));
  cpSync(join(ROOT, 'tools', 'scaffolds', fw, 'files'), d, { recursive: true });
  if (existsSync(join(d, '_gitignore'))) renameSync(join(d, '_gitignore'), join(d, '.gitignore'));
  const r = { scaffold: `${fw}@${scaffold.digest}`, happy_dom: scaffold.resolved?.['happy-dom'] ?? null };
  if (sh('npm ci --no-audit --no-fund --prefer-offline', d).status !== 0) { results[fw] = { ...r, error: 'npm ci failed' }; console.log(`${fw}: npm ci failed`); continue; }
  cpSync(join(ROOT, spec.task.reference_dir), d, { recursive: true });
  const build = sh(spec.build, d);
  r.builds = build.status === 0;
  const core = taskMemberPath(taskDir, TASK, `core/${fw}`);
  mkdirSync(join(d, '__core__'));
  cpSync(core, join(d, '__core__'), { recursive: true });
  copyFileSync(taskMemberPath(taskDir, TASK, 'core/assertions.mjs'), join(d, '__core__', 'assertions.mjs'));
  const verdicts = [];
  for (let i = 0; i < RUNS; i++) {
    sh(`npx vitest run --root . --config __core__/vitest.config.ts --reporter=json --outputFile=__core__/run-${i}.json`, d);
    verdicts.push(report(d, `__core__/run-${i}.json`));
  }
  const first = verdicts[0];
  r.core = first;
  r.green_every_run = r.builds && verdicts.every((v) => v && v.length > 0 && v.every((t) => t.passed));
  r.same_verdict_every_run = verdicts.every((v) => JSON.stringify(v) === JSON.stringify(first));
  r.runs = RUNS;
  // The shipped tests as the harness lays them.
  const shipped = join(taskDir, 'shipped', fw);
  if (existsSync(join(shipped, 'files'))) {
    cpSync(join(shipped, 'files'), d, { recursive: true });
    if (existsSync(join(shipped, 'harness'))) { mkdirSync(join(d, '__shipped__'), { recursive: true }); cpSync(join(shipped, 'harness'), join(d, '__shipped__'), { recursive: true }); }
    sh('npx vitest run --root . --config tests/vitest.config.ts --reporter=json --outputFile=__core__/shipped.json', d);
    const s = report(d, '__core__/shipped.json');
    r.shipped = s;
    r.shipped_pass = Boolean(s && s.length === shippedNames.length && s.every((t) => t.passed));
  }
  // A negative control, where the task has one.
  const control = join(taskDir, 'negative-control', fw, 'files');
  if (existsSync(control)) {
    cpSync(control, d, { recursive: true });
    r.control_builds = sh(spec.build, d).status === 0;
    sh('npx vitest run --root . --config __core__/vitest.config.ts --reporter=json --outputFile=__core__/control.json', d);
    const c = report(d, '__core__/control.json');
    const coreOnly = (c ?? []).filter((t) => !shippedNames.includes(t.name));
    r.control = c;
    r.control_fails_core_only = Boolean(r.control_builds && coreOnly.length > 0 && coreOnly.some((t) => !t.passed));
  }
  // A task handed over in a starting tree (Modification): it builds, and the core
  // assertions it already meets are the ones the manifest names as held — the
  // population §4.1's no-regressions measurement reads (§2.2's new_regressions[]).
  if (spec.task.start_dir) {
    const s = mkdtempSync(join(tmpdir(), `aoi-candidate-start-${fw}-`));
    cpSync(join(ROOT, 'tools', 'scaffolds', fw, 'files'), s, { recursive: true });
    if (existsSync(join(s, '_gitignore'))) renameSync(join(s, '_gitignore'), join(s, '.gitignore'));
    if (sh('npm ci --no-audit --no-fund --prefer-offline', s).status !== 0) r.start_error = 'npm ci failed';
    else {
      cpSync(join(ROOT, spec.task.start_dir), s, { recursive: true });
      r.start_builds = sh(spec.build, s).status === 0;
      mkdirSync(join(s, '__core__'));
      cpSync(core, join(s, '__core__'), { recursive: true });
      copyFileSync(taskMemberPath(taskDir, TASK, 'core/assertions.mjs'), join(s, '__core__', 'assertions.mjs'));
      sh('npx vitest run --root . --config __core__/vitest.config.ts --reporter=json --outputFile=__core__/start.json', s);
      const st = report(s, '__core__/start.json');
      r.start_already_held = (st ?? []).filter((t) => t.passed).map((t) => t.name);
      const claimed = manifest.regressions?.already_held;
      r.already_held_matches = Array.isArray(claimed) && JSON.stringify([...claimed].sort()) === JSON.stringify([...r.start_already_held].sort());
    }
  }
  results[fw] = r;
  console.log(`${fw}: builds ${r.builds}, green on every one of ${RUNS} runs ${r.green_every_run}, same verdict ${r.same_verdict_every_run}${r.shipped ? `, shipped tests pass ${r.shipped_pass}` : ''}${r.control ? `, control fails the core-only point ${r.control_fails_core_only}` : ''}${'start_builds' in r ? `, starting tree builds ${r.start_builds}, already holds ${r.start_already_held.length} (as the manifest names: ${r.already_held_matches})` : ''}`);
}
// Where --framework measured part of the panel, the task's record keeps the other
// frameworks' results, and holds is read over the whole panel.
const PANEL = ['react', 'vue', 'svelte', 'solid', 'angular'];
if (OUT && existsSync(join(ROOT, OUT))) {
  const before = JSON.parse(readFileSync(join(ROOT, OUT), 'utf8')).tasks?.[TASK]?.frameworks ?? {};
  for (const fw of PANEL) if (!(fw in results) && before[fw]) results[fw] = before[fw];
}
const holds = PANEL.every((fw) => results[fw]?.green_every_run && results[fw]?.same_verdict_every_run && results[fw]?.shipped_pass !== false && results[fw]?.control_fails_core_only !== false
  && results[fw]?.start_builds !== false && results[fw]?.already_held_matches !== false && !results[fw]?.start_error);
if (OUT) {
  const p = join(ROOT, OUT);
  const all = existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : { _what: "The 1.1 pilot candidates' validity as tasks, by the conditions the Pre-registration registers (tools/check-candidate.mjs): the reference green at every framework, the same verdict on each of ten runs, the shipped tests passing on the reference, and a negative control failing the core-only point.", tasks: {} };
  all.tasks[TASK] = { checked_at_utc: new Date().toISOString(), runs: RUNS, holds, frameworks: Object.fromEntries(PANEL.filter((fw) => results[fw]).map((fw) => [fw, results[fw]])) };
  writeFileSync(p, JSON.stringify(all, null, 2) + '\n');
}
console.log(holds ? `${TASK}: every condition holds at ${PANEL.join(', ')}` : `${TASK}: a condition does not hold`);
process.exit(holds ? 0 : 1);
