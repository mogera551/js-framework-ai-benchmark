#!/usr/bin/env node
// Check that a task's equivalence pairs are what they claim to be.
//
//   node tools/measure-pairs.mjs <spec.json> [--out <file.json>] [--keep] [--work <dir>]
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
//
// THE INEQUIVALENT TEN ARE READ THE OTHER WAY ROUND. They are the other side of
// the judge's sample (§4.5-d, §5.2-D) — artifacts that are NOT in the
// reference's class — and the same instrument says so by FAILING on them. An
// inequivalent pair the core acceptance set still passes is a pair labelled
// rather than measured, and it would put a member of the wrong class into the
// sample θ_D is judged on. Each one names the core assertion it says it breaks,
// and that is checked too: a pair that breaks a different assertion from the one
// it claims is a pair whose author did not understand it, which is worth
// knowing even though the class it lands in is the same.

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
  console.error('usage: node tools/measure-pairs.mjs <spec.json> [--out <file.json>] [--keep] [--work <dir>]');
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
const neqPath = join(taskDir, 'pairs', 'inequivalent.json');
const neq = existsSync(neqPath) ? JSON.parse(readFileSync(neqPath, 'utf8')) : { pairs: [] };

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

/**
 * Two failures wear the same message and only one of them is npm's.
 *
 * Rollup's loader prints "Cannot find module @rollup/rollup-<platform>. npm has
 * a bug related to optional dependencies (npm/cli#4828)" whenever its native
 * binding will not load — including when the file is right there and the
 * OPERATING SYSTEM refused to load it. On this machine the real cause was in
 * the [cause] at the bottom of that error:
 *
 *     An Application Control policy has blocked this file.
 *     \\?\...\Temp\...\node_modules\@rollup\rollup-win32-x64-msvc\rollup.win32-x64-msvc.node
 *
 * Three remedies were tried against the message before the cause was read:
 * npm's own (remove node_modules and the lock, install again), clearing npm's
 * cache, and installing the named package directly — which returned 0 and put
 * the file exactly where the block names it. None could have worked, and a
 * tool that keeps retrying an install against an operating-system policy is an
 * instrument reporting the environment while looking like it is measuring.
 *
 * So the cause is read rather than the message. A policy block is reported and
 * not repaired: nothing this tool can do fixes it, and what does fix it is
 * running the work somewhere the policy permits, which is what --work is for.
 */
const BLOCKED_BY_POLICY = /Application Control policy has blocked this file/;
const NPM_OPTIONAL_BUG = /Cannot find module (@rollup\/rollup-[\w-]+|@esbuild\/[\w-]+)/;
let repairedInstall = false;
function shRepairingNpm(cmd, cwd) {
  const first = sh(cmd, cwd);
  if (first.status === 0) return first;
  if (BLOCKED_BY_POLICY.test(first.tail ?? '')) {
    result.steps.blocked_by_policy ??= {
      _what: "The operating system refused to load a native module. Rollup's loader reports this as npm/cli#4828, which it is not: the file is installed and the block is on loading it. Nothing this tool installs can change that.",
      _what_would: 'Run the work somewhere the policy permits — tools/measure-pairs.mjs --work <dir> — rather than under the system temp directory.',
      seen_in: cmd,
      blocked: (/blocked this file\.\s*(\S+)/.exec(first.tail ?? '') ?? [])[1] ?? null,
    };
    return first;
  }
  const met = NPM_OPTIONAL_BUG.exec(first.tail ?? '');
  if (repairedInstall || !met) return first;
  repairedInstall = true;
  const missing = met[1];
  const note = {
    _what: 'npm/cli#4828: an install returned 0 and left a platform-specific optional dependency out. Nothing says so until something loads it, which here is every vitest run. Recorded so a run that needed the repair is not indistinguishable from one that did not.',
    seen_in: cmd,
    missing,
  };
  result.steps.npm_optional_bug = note;
  note.direct = sh(`npm i -D ${missing}`, cwd);
  let second = sh(cmd, cwd);
  if (second.status !== 0 && NPM_OPTIONAL_BUG.test(second.tail ?? '') && !BLOCKED_BY_POLICY.test(second.tail ?? '')) {
    try { rmSync(join(cwd, 'node_modules'), { recursive: true, force: true }); } catch { /* not there */ }
    try { rmSync(join(cwd, 'package-lock.json'), { force: true }); } catch { /* not there */ }
    note.reinstall = sh(spec.install, cwd);
    if (spec.core_install) note.core_reinstall = sh(spec.core_install, cwd);
    second = sh(cmd, cwd);
  }
  note.repaired = second.status === 0;
  return second;
}

/**
 * Forget what the last variant's build learned.
 *
 * The scaffolds build with `tsc -b`, which is incremental: it keeps a
 * .tsbuildinfo and decides from it what needs recompiling. Between variants
 * this tool copies the reference over the project and then one file over that,
 * so the tree changes underneath a build state that was written for a different
 * tree — and two of eighteen variants came back with a non-zero build over
 * source that is trivially valid (a block body added around a call; a comment
 * added above a declaration), while the core acceptance set passed on both.
 * A build verdict that is a property of the previous variant is not a
 * measurement of this one.
 *
 * Vite's TypeScript templates point tsBuildInfoFile into node_modules/.tmp, so
 * that is where it usually is; a scaffold that keeps it beside the tsconfig is
 * covered too.
 */
function forgetBuildState(dir) {
  for (const p of [join(dir, 'node_modules', '.tmp'), join(dir, '.angular')]) {
    try { rmSync(p, { recursive: true, force: true }); } catch { /* not there */ }
  }
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isFile() && e.name.endsWith('.tsbuildinfo')) {
      try { rmSync(join(dir, e.name), { force: true }); } catch { /* not there */ }
    }
  }
}

function copyDir(from, to) {
  mkdirSync(to, { recursive: true });
  for (const e of readdirSync(from, { withFileTypes: true })) {
    const a = join(from, e.name), b = join(to, e.name);
    if (e.isDirectory()) copyDir(a, b);
    else if (e.isFile()) copyFileSync(a, b);
  }
}

// Where the scaffold is built. The system temp directory by default, and
// somewhere else where an application-control policy blocks native modules
// there — which is not hypothetical: it blocked rollup s binding on the
// machine this was written on, and rollup reports that as an npm bug.
const workRoot = (() => {
  const i = args.indexOf('--work');
  return i === -1 ? tmpdir() : args[i + 1];
})();
mkdirSync(workRoot, { recursive: true });
const work = mkdtempSync(join(workRoot, `aoi-pairs-${spec.framework}-`));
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
  const step = shRepairingNpm(`${spec.core} --reporter=json --outputFile=${REPORT}`, proj);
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
result.steps.reference_build = shRepairingNpm(spec.build, proj);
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
  forgetBuildState(proj);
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

// ---- and every inequivalent variant, which has to FAIL ----------------------
result.inequivalent = {};
for (const pair of neq.pairs) {
  const dir = join(taskDir, 'pairs', 'variants', pair.id, spec.framework, 'files');
  if (!existsSync(dir)) {
    result.inequivalent[pair.id] = { built: false };
    continue;
  }
  copyDir(join(ROOT, spec.task.reference_dir), proj);
  copyDir(dir, proj);
  forgetBuildState(proj);
  const build = sh(spec.build, proj);
  const core = runCore(pair.id);
  const bad = failed(core);
  // A variant that does not BUILD is inequivalent too — it is not the reference
  // and it is not in its class — but it is inequivalent for a reason the judge
  // will never see, since a judge reads artifacts rather than running them. So
  // building is required and failing the core set is required, and the two are
  // reported separately.
  result.inequivalent[pair.id] = {
    built: true,
    builds: build.status === 0,
    breaks_claimed: pair.breaks,
    core_failed: bad,
    breaks_what_it_says: Array.isArray(bad) && bad.includes(pair.breaks),
    is_inequivalent: build.status === 0 && Array.isArray(bad) && bad.length > 0,
    build_tail: build.status === 0 ? null : build.tail,
  };
}

// ---- verdict -----------------------------------------------------------------
const refFailed = failed(result.steps.reference_core);
const ids = Object.keys(result.pairs);
result.verdict = {
  measured: refFailed !== null,
  // A run that could not read the reference says WHY rather than saying
  // undefined. It printed "NOT MEASURED — undefined" three times before this,
  // which is the instrument declining to answer and declining to say what
  // stopped it.
  why: refFailed !== null ? undefined
    : (result.steps.blocked_by_policy
      ? 'the operating system blocked a native module the runner loads; see steps.blocked_by_policy'
      : 'the core acceptance set produced no per-assertion report on the reference, so no variant can be read against it'),
  reference_green: result.steps.reference_build.status === 0 && (refFailed ?? ['unread']).length === 0,
  pairs_built: ids.filter((id) => result.pairs[id].built).length,
  pairs_declared: decl.pairs.length,
  every_variant_builds: ids.every((id) => result.pairs[id].builds === true),
  every_variant_preserves_meaning: ids.every((id) => result.pairs[id].meaning_preserved === true),
  reference_failed: refFailed,
};
const neqIds = Object.keys(result.inequivalent);
result.verdict.inequivalent_declared = neq.pairs.length;
result.verdict.inequivalent_built = neqIds.filter((id) => result.inequivalent[id].built).length;
result.verdict.every_inequivalent_builds = neqIds.every((id) => result.inequivalent[id].builds === true);
result.verdict.every_inequivalent_fails_the_core_set = neqIds.every((id) => result.inequivalent[id].is_inequivalent === true);
result.verdict.every_inequivalent_breaks_what_it_says = neqIds.every((id) => result.inequivalent[id].breaks_what_it_says === true);
result.verdict.inequivalent_holds =
  result.verdict.measured &&
  result.verdict.reference_green &&
  result.verdict.inequivalent_built === result.verdict.inequivalent_declared &&
  result.verdict.every_inequivalent_builds &&
  result.verdict.every_inequivalent_fails_the_core_set &&
  result.verdict.every_inequivalent_breaks_what_it_says;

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
      : `${spec.framework}: in_class_holds=${v.in_class_holds} reference_green=${v.reference_green} built=${v.pairs_built}/${v.pairs_declared} builds=${v.every_variant_builds} preserved=${v.every_variant_preserves_meaning}`
        + (v.inequivalent_declared
          ? `\n${spec.framework}: inequivalent_holds=${v.inequivalent_holds} built=${v.inequivalent_built}/${v.inequivalent_declared} builds=${v.every_inequivalent_builds} fails_core=${v.every_inequivalent_fails_the_core_set} breaks_what_it_says=${v.every_inequivalent_breaks_what_it_says}`
          : ''),
  );
  process.exit(v.in_class_holds && (v.inequivalent_declared === 0 || v.inequivalent_holds) ? 0 : 1);
}
