#!/usr/bin/env node
// Measure §4.5-c's injection-visibility constraint for a Repair task.
//
//   node tools/measure-injections.mjs <spec.json> [--out <file.json>] [--keep]
//
// §4.5-c states it in two halves, and both are per injection rather than in
// bulk:
//
//   "each error the §4.4 protocol injects must surface in at least one SHIPPED
//    test, so that localization is an act of reading rather than of guessing,
//    and must additionally cause at least one CORE test to fail on the
//    repository as handed over — without the second half the first is not
//    enough, since no scored quantity reads a shipped test and an injection
//    invisible to core[] would leave 'repair it to green' satisfiable with the
//    planted fault still in place."
//
// A run over the repository as handed over cannot answer it: with four faults in
// the tree, everything is red and nothing says which fault made which test fail.
// So the task ships one tree per injection — the reference with that one fault
// put back — and this tool runs them.
//
// The order is: scaffold and install ONCE, then
//
//   reference  build, shipped and core must all pass. A reference that is not
//              green makes every verdict below meaningless.
//   start      shipped and core must both fail. The repository as handed over
//              is what the agent repairs; if it is already green the task is
//              not a repair task.
//   each i-0N  shipped must fail (the first half) and core must fail (the
//              second), and where the spec names the core assertion the fault
//              is aimed at, that assertion must be among the ones that failed.
//
// The last clause is what stops a fault being "visible" by breaking something
// unrelated — a build error makes every test red and would satisfy a bulk
// reading of both halves while telling a reader nothing about where to look.

import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, existsSync, mkdirSync, copyFileSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--out'], boolean: ['--keep'], positionals: 1 });

const args = process.argv.slice(2);
const specPath = args.find((a) => !a.startsWith('--'));
const outIdx = args.indexOf('--out');
const outPath = outIdx === -1 ? null : args[outIdx + 1];
const keep = args.includes('--keep');
if (!specPath) {
  console.error('usage: node tools/measure-injections.mjs <spec.json> [--out <file.json>] [--keep]');
  process.exit(2);
}
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
if (!spec.task || !spec.repair?.start_dir || !spec.repair?.injected) {
  console.error('the spec needs a task block and a repair block with start_dir and injected');
  process.exit(2);
}
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

function sh(cmd, cwd, timeoutMs = 900000) {
  const started = Date.now();
  const r = spawnSync(cmd, { cwd, shell: true, encoding: 'utf8', timeout: timeoutMs, maxBuffer: 32 * 1024 * 1024 });
  return {
    command: cmd,
    status: r.status === null ? 'timeout/signal' : r.status,
    ms: Date.now() - started,
    tail: ((r.stdout || '') + (r.stderr || '')).split('\n').slice(-40).join('\n').trim().slice(0, 4000),
  };
}

function copyDir(from, to) {
  mkdirSync(to, { recursive: true });
  for (const e of readdirSync(from, { withFileTypes: true })) {
    const a = join(from, e.name), b = join(to, e.name);
    if (e.isDirectory()) copyDir(a, b);
    else if (e.isFile()) copyFileSync(a, b);
  }
}

const work = mkdtempSync(join(tmpdir(), `aoi-inject-${spec.framework}-`));
const proj = join(work, spec.project_dir || 'app');

const result = {
  framework: spec.framework,
  task: spec.task.id,
  measured_at_utc: new Date().toISOString(),
  spec,
  steps: {},
  injections: {},
};

/** Run one suite and read the per-assertion outcome out of vitest's own report. */
function suite(kind, label) {
  const rel = `__${kind}__/report.json`;
  const reportPath = join(proj, rel);
  try { rmSync(reportPath, { force: true }); } catch { /* not there yet */ }
  const cmd = kind === 'core' ? spec.core : spec.repair.shipped;
  const step = sh(`${cmd} --reporter=json --outputFile=${rel}`, proj);
  let assertions = null;
  if (existsSync(reportPath)) {
    try {
      const report = JSON.parse(readFileSync(reportPath, 'utf8'));
      assertions = (report.testResults ?? []).flatMap((file) =>
        (file.assertionResults ?? []).map((a) => ({ name: a.title ?? a.fullName, status: a.status })),
      );
    } catch (e) { step.report_error = e.message; }
  }
  return { label, kind, status: step.status, run: step, assertions };
}

const failed = (s) => (s.assertions ? s.assertions.filter((a) => a.status !== 'passed').map((a) => a.name) : null);

// ---- scaffold and install, once ---------------------------------------------
result.steps.scaffold = sh(spec.scaffold, work);
if (result.steps.scaffold.status !== 0 || !existsSync(proj)) {
  result.verdict = { measured: false, why: 'the scaffold command did not produce the project directory' };
  emit();
}

copyDir(join(ROOT, spec.task.reference_dir), proj);
result.steps.install = sh(spec.install, proj);
if (result.steps.install.status === 0 && spec.core_install) {
  result.steps.core_install = sh(spec.core_install, proj);
}
if (result.steps.install.status !== 0 || (result.steps.core_install && result.steps.core_install.status !== 0)) {
  result.verdict = { measured: false, why: 'the tree does not install, so nothing below can be run' };
  emit();
}

// The core set is harness-held; the shipped config comes from the task and the
// shipped test itself is already in the tree, where exec.test would find it.
copyDir(join(ROOT, spec.task.core_dir), join(proj, '__core__'));
copyFileSync(join(ROOT, spec.task.assertions), join(proj, '__core__', 'assertions.mjs'));
copyDir(join(ROOT, spec.repair.shipped_dir), join(proj, '__shipped__'));

/** Lay a tree over the project and run both suites on it. */
function against(dir, label) {
  copyDir(join(ROOT, spec.task.reference_dir), proj);
  if (dir) copyDir(join(ROOT, dir), proj);
  const build = sh(spec.build, proj);
  return { label, build, shipped: suite('shipped', label), core: suite('core', label) };
}

// ---- the reference ----------------------------------------------------------
result.steps.reference = against(null, 'the reference implementation');

// ---- the repository as handed over -----------------------------------------
result.steps.start = against(spec.repair.start_dir, 'the repository as handed over');

// ---- one tree per injection --------------------------------------------------
for (const [id, dir] of Object.entries(spec.repair.injected)) {
  const r = against(dir, `only ${id}`);
  const shippedFailed = failed(r.shipped);
  const coreFailed = failed(r.core);
  const aim = spec.repair.aimed_at?.[id];
  const aimedName = aim === undefined || !r.core.assertions ? null : r.core.assertions[aim]?.name ?? null;
  result.injections[id] = {
    build: r.build.status,
    surfaces_in_shipped: shippedFailed === null ? null : shippedFailed.length > 0,
    shipped_failed: shippedFailed,
    fails_core: coreFailed === null ? null : coreFailed.length > 0,
    core_failed: coreFailed,
    aimed_at: aimedName,
    hits_what_it_aims_at: aimedName === null ? null : (coreFailed ?? []).includes(aimedName),
  };
}

// ---- verdict -----------------------------------------------------------------
const refShipped = failed(result.steps.reference.shipped);
const refCore = failed(result.steps.reference.core);
const startShipped = failed(result.steps.start.shipped);
const startCore = failed(result.steps.start.core);

const ids = Object.keys(result.injections);
result.verdict = {
  measured: refShipped !== null && refCore !== null,
  reference_green:
    result.steps.reference.build.status === 0 &&
    (refShipped ?? ['unread']).length === 0 &&
    (refCore ?? ['unread']).length === 0,
  start_is_red: (startShipped ?? []).length > 0 && (startCore ?? []).length > 0,
  every_injection_surfaces_in_shipped: ids.every((id) => result.injections[id].surfaces_in_shipped === true),
  every_injection_fails_core: ids.every((id) => result.injections[id].fails_core === true),
  every_injection_hits_its_aim: ids.every((id) => result.injections[id].hits_what_it_aims_at !== false),
  reference_failed: { shipped: refShipped, core: refCore },
};
result.verdict.visibility_holds =
  result.verdict.measured &&
  result.verdict.reference_green &&
  result.verdict.start_is_red &&
  result.verdict.every_injection_surfaces_in_shipped &&
  result.verdict.every_injection_fails_core &&
  result.verdict.every_injection_hits_its_aim;

emit();

function emit() {
  const text = JSON.stringify(result, null, 2) + '\n';
  if (outPath) writeFileSync(outPath, text);
  else process.stdout.write(text);
  if (!keep) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }
  else console.error('kept: ' + work);
  const v = result.verdict || {};
  console.error(
    v.measured === false
      ? `${spec.framework}: NOT MEASURED — ${v.why}`
      : `${spec.framework}: visibility_holds=${v.visibility_holds} reference_green=${v.reference_green} start_is_red=${v.start_is_red} shipped=${v.every_injection_surfaces_in_shipped} core=${v.every_injection_fails_core} aim=${v.every_injection_hits_its_aim}`,
  );
  process.exit(v.visibility_holds ? 0 : 1);
}
