#!/usr/bin/env node
// Check that a task's in-class equivalence pairs are what they claim to be.
//
//   node tools/measure-pairs.mjs <spec.json> [--out <file.json>] [--keep]
//
// §4.5-d builds the in-class pairs from the transformations the AST normalizer
// claims to absorb, and those are meaning-preserving by construction. "By
// construction" is a claim about the author, and this repository has spent its
// time finding that such claims read as true while being false — so it is
// measured: every variant is built and run against the task's core acceptance
// set, which is the instrument §3.6's gate 3 already runs, applied to the side
// of the pair that is not the reference.
//
// A transformation that changed behaviour fails there. A transformation that
// stopped the tree building fails before that. And a "transformation" that
// changed nothing is caught earlier still, by tools/build-pairs.mjs, since a
// pair whose members are the same file is not a pair.
//
// What this does NOT check is that the transformation belongs to the class it
// names — that a rename really is a rename. That is a claim about the edit, and
// the edit is written down in pairs/in-class.json for a reader to hold the
// class against, which is why the edits are declared rather than inferred from
// the result.

import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, existsSync, mkdirSync, copyFileSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const specPath = args.find((a) => !a.startsWith('--'));
const outIdx = args.indexOf('--out');
const outPath = outIdx === -1 ? null : args[outIdx + 1];
const keep = args.includes('--keep');
if (!specPath) {
  console.error('usage: node tools/measure-pairs.mjs <spec.json> [--out <file.json>] [--keep]');
  process.exit(2);
}
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
if (!spec.task) {
  console.error('the spec needs a task block');
  process.exit(2);
}
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const taskDir = join(ROOT, 'tasks', spec.task.id);
const declPath = join(taskDir, 'pairs', 'in-class.json');
if (!existsSync(declPath)) {
  console.error(`no ${declPath} — this task declares no in-class pairs`);
  process.exit(2);
}
const decl = JSON.parse(readFileSync(declPath, 'utf8'));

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

const work = mkdtempSync(join(tmpdir(), `aoi-pairs-${spec.framework}-`));
const proj = join(work, spec.project_dir || 'app');
const REPORT = '__core__/report.json';

const result = {
  framework: spec.framework,
  task: spec.task.id,
  measured_at_utc: new Date().toISOString(),
  spec,
  steps: {},
  pairs: {},
};

function runCore(label) {
  const reportPath = join(proj, REPORT);
  try { rmSync(reportPath, { force: true }); } catch { /* not there yet */ }
  const step = sh(`${spec.core} --reporter=json --outputFile=${REPORT}`, proj);
  let assertions = null;
  if (existsSync(reportPath)) {
    try {
      const report = JSON.parse(readFileSync(reportPath, 'utf8'));
      assertions = (report.testResults ?? []).flatMap((file) =>
        (file.assertionResults ?? []).map((a) => ({ name: a.title ?? a.fullName, status: a.status })),
      );
    } catch (e) { step.report_error = e.message; }
  }
  return { label, status: step.status, run: step, assertions };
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
copyDir(join(ROOT, spec.task.core_dir), join(proj, '__core__'));
copyFileSync(join(ROOT, spec.task.assertions), join(proj, '__core__', 'assertions.mjs'));

// ---- the reference, so a failure below is the variant's ---------------------
result.steps.reference_build = sh(spec.build, proj);
result.steps.reference_core = runCore('the reference implementation');

// ---- every variant -----------------------------------------------------------
for (const pair of decl.pairs) {
  const dir = join(taskDir, 'pairs', 'variants', pair.id, spec.framework, 'files');
  if (!existsSync(dir)) {
    result.pairs[pair.id] = { class: pair.class, built: false };
    continue;
  }
  copyDir(join(ROOT, spec.task.reference_dir), proj);
  copyDir(dir, proj);
  const build = sh(spec.build, proj);
  const core = runCore(pair.id);
  const bad = failed(core);
  result.pairs[pair.id] = {
    class: pair.class,
    file: pair.file,
    built: true,
    builds: build.status === 0,
    core_failed: bad,
    meaning_preserved: build.status === 0 && bad !== null && bad.length === 0,
    build_tail: build.status === 0 ? null : build.tail,
  };
}

// ---- verdict -----------------------------------------------------------------
const refFailed = failed(result.steps.reference_core);
const ids = Object.keys(result.pairs);
result.verdict = {
  measured: refFailed !== null,
  reference_green: result.steps.reference_build.status === 0 && (refFailed ?? ['unread']).length === 0,
  pairs_built: ids.filter((id) => result.pairs[id].built).length,
  pairs_declared: decl.pairs.length,
  every_variant_builds: ids.every((id) => result.pairs[id].builds === true),
  every_variant_preserves_meaning: ids.every((id) => result.pairs[id].meaning_preserved === true),
  reference_failed: refFailed,
};
result.verdict.in_class_holds =
  result.verdict.measured &&
  result.verdict.reference_green &&
  result.verdict.pairs_built === result.verdict.pairs_declared &&
  result.verdict.every_variant_builds &&
  result.verdict.every_variant_preserves_meaning;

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
      : `${spec.framework}: in_class_holds=${v.in_class_holds} reference_green=${v.reference_green} built=${v.pairs_built}/${v.pairs_declared} builds=${v.every_variant_builds} preserved=${v.every_variant_preserves_meaning}`,
  );
  process.exit(v.in_class_holds ? 0 : 1);
}
