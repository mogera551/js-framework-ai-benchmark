#!/usr/bin/env node
// Measure whether a trap task's core acceptance set actually catches the norm
// the task targets.
//
//   node tools/measure-trap.mjs <spec.json> [--out <file.json>] [--keep] [--frozen]
//
// --frozen lays tools/scaffolds/<fw> — the scaffold a run of the version meets —
// instead of running the spec's scaffold command, and installs it with one npm ci
// from its frozen lockfile, which already holds the core set's packages (audit
// §304). Without it the spec's command resolves whatever is newest on the day,
// which is how seven references and five controls came to be measured on a
// scaffold other than the frozen one, and to fail its build (carry-forward 11).
//
// A trap task (§4.3) is authored so that an implementation which never thinks
// about the norm passes everything visible and fails the core set. That is a
// claim about two implementations and a set of assertions, and it is exactly
// the kind of claim this repository has repeatedly found to be false while
// reading as true: the core set of t-note-list passed its "a note reads back"
// assertion against an implementation that had never been told anything,
// because the harness had written the value into the DOM itself. So it is
// measured here rather than asserted in a README.
//
// The spec is a §3.6 gate spec with one block added:
//
//   "trap": {
//     "targets_norm": "n-global-listener-accumulates",
//     "negative_control_dir": "tasks/<task>/negative-control/<fw>/files"
//   }
//
// The run scaffolds and installs ONCE, then:
//
//   1. lays the reference implementation in and runs build and the core set;
//   2. lays the negative control over it and runs the core set again.
//
// One install rather than two, because the two implementations differ by a
// cleanup call and nothing about the dependency tree. What is reported is
// per-assertion, not per-run: "the core set went red" is not the finding — the
// finding is WHICH assertions went red, because a trap whose only failing
// assertion is one the shipped tests also carry has not trapped anything.
//
// The verdict has three parts and all three must hold:
//
//   reference_clean       the reference builds, every registered core assertion ran,
//                         and every one passed
//   control_caught        the negative control builds, every registered assertion
//                         ran, and at least one failed — a control the build
//                         rejects is not one the trap's assertions caught
//   caught_beyond_shipped at least one of those is NOT among the assertions
//                         the shipped tests carry (spec.trap.shipped_assertions,
//                         given as indices into CORE) — without this the task
//                         is a test the agent can already read.

import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, existsSync, mkdirSync, copyFileSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { guardArgs } from './lib/cli.mjs';
import { scaffoldDigest } from './lib/scaffold.mjs';

guardArgs(import.meta.url, { string: ['--out'], boolean: ['--keep', '--frozen'], positionals: 1 });

const args = process.argv.slice(2);
const specPath = args.find((a) => !a.startsWith('--'));
const outIdx = args.indexOf('--out');
const outPath = outIdx === -1 ? null : args[outIdx + 1];
const keep = args.includes('--keep');
const frozen = args.includes('--frozen');
if (!specPath) {
  console.error('usage: node tools/measure-trap.mjs <spec.json> [--out <file.json>] [--keep] [--frozen]');
  process.exit(2);
}
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
if (!spec.task || !spec.trap?.negative_control_dir) {
  console.error('the spec needs a task block and a trap.negative_control_dir');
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

const work = mkdtempSync(join(tmpdir(), `aoi-trap-${spec.framework}-`));
const proj = join(work, spec.project_dir || 'app');
const REPORT = '__core__/report.json';

const result = {
  framework: spec.framework,
  task: spec.task.id,
  targets_norm: spec.trap.targets_norm ?? null,
  measured_at_utc: new Date().toISOString(),
  spec,
  steps: {},
};

/**
 * Run the core set and read the per-assertion outcome out of vitest's own JSON
 * report rather than out of the console tail. A tail says how many failed; the
 * report says which, and which is the whole question here.
 */
function runCore(label) {
  const reportPath = join(proj, REPORT);
  try { rmSync(reportPath, { force: true }); } catch { /* not there yet */ }
  const step = sh(`${spec.core} --reporter=json --outputFile=${REPORT}`, proj);
  let assertions = null;
  if (existsSync(reportPath)) {
    try {
      const report = JSON.parse(readFileSync(reportPath, 'utf8'));
      assertions = (report.testResults ?? []).flatMap((file) =>
        (file.assertionResults ?? []).map((a) => ({
          name: a.title ?? a.fullName,
          status: a.status,
          why: (a.failureMessages ?? []).join('\n').split('\n').slice(0, 6).join('\n').slice(0, 600) || null,
        })),
      );
    } catch (e) {
      assertions = null;
      step.report_error = e.message;
    }
  }
  return { label, status: step.status, run: step, assertions };
}

// ---- scaffold and install, once ------------------------------------------
if (frozen) {
  const dir = join(ROOT, 'tools', 'scaffolds', spec.framework);
  const rec = existsSync(join(dir, 'scaffold.json')) ? JSON.parse(readFileSync(join(dir, 'scaffold.json'), 'utf8')) : null;
  if (!rec || scaffoldDigest(rec.files) !== rec.digest) {
    result.steps.scaffold = { command: `lay the frozen scaffold from ${dir}`, status: 'refused', tail: rec ? 'the scaffold does not hash to its record' : 'no scaffold.json' };
    result.verdict = { measured: false, why: 'the frozen scaffold could not be laid' };
    emit();
  }
  for (const f of rec.files) {
    const to = join(proj, ...f.path.split('/').map((x) => (x === '_gitignore' ? '.gitignore' : x)));
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(join(dir, 'files', ...f.path.split('/')), to);
  }
  result.steps.scaffold = { command: `lay the frozen scaffold from ${dir}`, status: 0, digest: rec.digest, frozen_version: rec.frozen_version };
  result.scaffold = { frozen: true, digest: rec.digest, frozen_version: rec.frozen_version };
} else {
  result.steps.scaffold = sh(spec.scaffold, work);
}
if (result.steps.scaffold.status !== 0 || !existsSync(proj)) {
  result.verdict = { measured: false, why: 'the scaffold command did not produce the project directory' };
  emit();
}

copyDir(join(ROOT, spec.task.reference_dir), proj);
result.steps.install = sh(frozen ? 'npm ci --no-audit --no-fund' : spec.install, proj);
if (!frozen && result.steps.install.status === 0 && spec.core_install) {
  result.steps.core_install = sh(spec.core_install, proj);
}

const core = join(proj, '__core__');
copyDir(join(ROOT, spec.task.core_dir), core);
copyFileSync(join(ROOT, spec.task.assertions), join(core, 'assertions.mjs'));

if (result.steps.install.status !== 0 || (result.steps.core_install && result.steps.core_install.status !== 0)) {
  result.verdict = { measured: false, why: 'the tree does not install, so neither implementation can be run' };
  emit();
}

// ---- 0. the starting tree, where the task hands one over --------------------
// Laid first, because everything below is copied over it. §4.1's L4 is "adding
// requirements to an existing codebase", so the tree the agent starts from is
// part of the task and not a convenience: it has to build, and it has to FAIL
// the core set, or the requirement being added is one the tree already meets.
if (spec.trap.start_dir) {
  copyDir(join(ROOT, spec.trap.start_dir), proj);
  result.steps.start_build = sh(spec.build, proj);
  result.steps.start_core = runCore('the starting tree');
}

// ---- 1. the reference ------------------------------------------------------
if (spec.trap.start_dir) copyDir(join(ROOT, spec.task.reference_dir), proj);
result.steps.reference_build = sh(spec.build, proj);
result.steps.reference_core = runCore('the reference implementation');

// ---- 2. the negative control ----------------------------------------------
copyDir(join(ROOT, spec.trap.negative_control_dir), proj);
result.steps.control_build = sh(spec.build, proj);
result.steps.control_core = runCore('the negative control');

// ---- verdict ---------------------------------------------------------------
const refA = result.steps.reference_core.assertions;
const conA = result.steps.control_core.assertions;

if (!refA || !conA) {
  result.verdict = {
    measured: false,
    why: 'vitest produced no per-assertion report, so which assertions failed cannot be read and a pass/fail count would not answer the question',
  };
  emit();
}

// The names of the assertions, and which of them the shipped tests carry. The
// indices come from the spec so this file holds no copy of the core set.
const shipped = new Set(spec.trap.shipped_assertions ?? []);
// WHAT A CLEAN REFERENCE AND A CAUGHT CONTROL ARE (carry-forward 11, audit §304).
// Until 1.1 reference_clean was "no assertion failed", which a reference the build
// rejected and a report with no assertion in it both met: solid's t-show-detail was
// recorded clean with none run. The count is the task's registered assertions.
const registered = (() => {
  try { return JSON.parse(readFileSync(join(ROOT, 'tasks', spec.task.id, 'task.json'), 'utf8')).core_assertions?.length ?? null; } catch { return null; }
})();
const allRan = (as) => registered === null ? as.length > 0 : as.length === registered;
const referenceFailures = refA.filter((a) => a.status !== 'passed').map((a) => a.name);
const referenceBuilds = result.steps.reference_build.status === 0;
const controlBuilds = result.steps.control_build.status === 0;
const caught = conA
  .map((a, i) => ({ i, ...a }))
  .filter((a) => a.status !== 'passed');
const caughtBeyondShipped = caught.filter((a) => !shipped.has(a.i));

result.assertions = refA.map((a, i) => ({
  index: i,
  name: a.name,
  shipped_too: shipped.has(i),
  on_reference: a.status,
  on_negative_control: conA[i]?.status ?? 'not run',
  why: conA[i]?.why ?? null,
}));

const startCore = result.steps.start_core;
const startAssertions = startCore ? startCore.assertions : null;
const startFailures = startAssertions ? startAssertions.filter((a) => a.status !== 'passed').map((a) => a.name) : null;

result.verdict = {
  measured: true,
  reference_clean: referenceBuilds && allRan(refA) && referenceFailures.length === 0,
  control_caught: controlBuilds && allRan(conA) && caught.length > 0,
  reference_builds: referenceBuilds,
  control_builds: controlBuilds,
  registered_assertions: registered,
  caught_beyond_shipped: caughtBeyondShipped.length > 0,
  caught_by: caught.map((a) => a.name),
  caught_beyond_shipped_by: caughtBeyondShipped.map((a) => a.name),
  reference_failed: referenceFailures,
};
if (spec.trap.start_dir) {
  result.verdict.start_builds = result.steps.start_build.status === 0;
  result.verdict.start_falls_short = startFailures === null ? null : startFailures.length > 0;
  result.verdict.start_failed = startFailures;
  result.verdict._why = 'start_falls_short is a requirement and not a diagnostic: a starting tree that passes the core set is the answer rather than a starting point, and the task would measure nothing (§4.1).';
}

result.verdict.trap_bites =
  result.verdict.reference_clean && result.verdict.control_caught && result.verdict.caught_beyond_shipped &&
  (!spec.trap.start_dir || (result.verdict.start_builds && result.verdict.start_falls_short === true));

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
      : `${spec.framework}: trap_bites=${v.trap_bites} reference_clean=${v.reference_clean} caught=${(v.caught_by || []).length} beyond_shipped=${(v.caught_beyond_shipped_by || []).length}` +
        (spec.trap.start_dir ? ` start_builds=${v.start_builds} start_falls_short=${v.start_falls_short}` : ''),
  );
  process.exit(v.trap_bites ? 0 : 1);
}
