#!/usr/bin/env node
// Measure §3.6's gates for one framework and emit the evidence as JSON.
//
// §3.6 fixes the procedure and this file follows it rather than inventing one:
//
//   classification  a file is documentation if it is written to be read by a
//                   developer and takes no part in the build; everything the
//                   toolchain consumes is code, whatever prose it carries.
//   individual      each file classified as documentation is removed ON ITS OWN
//                   and the build is repeated. A file whose individual removal
//                   breaks the build is NOT reclassified as code (§3.6): it is
//                   build-consumed documentation, which stays in the tree.
//   joint           the files that survived that pass are removed TOGETHER and
//                   the build is repeated. Where the joint removal breaks,
//                   "the framework's mode cannot be frozen" and the framework is
//                   "listed outside the ranking as not measurable".
//
// Gate 3 of §3.6 runs "the build and the core run" at every step. This tool
// runs both when the spec names a task, and says which it ran:
//
//   with a task     the reference implementation is laid into the scaffold, and
//                   every step runs the build AND the task's core acceptance
//                   set on that untouched reference implementation. This is
//                   gate 3 in the form §3.6 states.
//   without a task  the scaffold's own build stands in for the core run, which
//                   is the part decidable before any task exists. The output
//                   says so, and the verdict below refuses to call gate 3
//                   verified on it.
//
// The core set is copied into the project for the length of the run and taken
// out at the end. It is not in the tree when the classification is computed —
// that walk happens first — so the file the agent would never see is not a file
// this tool classifies.
//
//   node tools/measure-gates.mjs <spec.json> [--out <file.json>] [--keep]
//                                [--frozen [--scaffolds <dir>]]
//
// The spec names the framework, the scaffold command, the install command and
// the build command. Nothing about a framework is assumed by this file.
//
// --frozen LAYS THE FROZEN SCAFFOLD INSTEAD OF RUNNING THE SPEC'S COMMAND
// (audit §250). The spec's scaffold command is the getting-started path as it
// was on the day — `npm create vite@latest`, `sv@latest`, a caret core install
// — and it resolves whatever is newest when it runs. That was right on
// 2026-08-23, when this tool's run WAS the resolution the panel froze; it is
// wrong for any later run, which audit §223 found the harness making and
// stopped. Under --frozen the tree is tools/scaffolds/<fw> exactly as the
// harness lays it: every file checked against scaffold.json, the digest
// recomputed, the frozen version held against the panel's, `_gitignore` read
// as `.gitignore`, and one `npm ci` from the frozen lockfile, which already
// holds the core set's packages. Everything after the scaffold — the reference
// laid in, the file walk, the per-file pass, the joint pass — is unchanged, so
// a frozen run is §3.6's gate 3 over the tree a run of this version meets.

import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, statSync, renameSync, writeFileSync, rmSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, relative, sep, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scaffoldDigest } from './lib/scaffold.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--out', '--scaffolds'], boolean: ['--keep', '--frozen'], positionals: 1 });

const args = process.argv.slice(2);
const valueFlags = new Set(['--out', '--scaffolds']);
const specPath = args.find((a, i) => !a.startsWith('--') && !valueFlags.has(args[i - 1]));
const outIdx = args.indexOf('--out');
const outPath = outIdx === -1 ? null : args[outIdx + 1];
const keep = args.includes('--keep');
const frozen = args.includes('--frozen');
if (!specPath) {
  console.error('usage: node tools/measure-gates.mjs <spec.json> [--out <file.json>] [--keep] [--frozen [--scaffolds <dir>]]');
  process.exit(2);
}
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
// A spec gives its task paths relative to the repository root, so the tool can
// be run from anywhere.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const scaffoldsIdx = args.indexOf('--scaffolds');
const SCAFFOLDS = scaffoldsIdx === -1 ? join(ROOT, 'tools', 'scaffolds') : resolve(args[scaffoldsIdx + 1]);

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.svelte-kit', '.angular', '.next', '.output', '.vite']);
// Candidate prose files. §3.6 classifies by content, not by extension; this
// picks the candidates and the removal passes settle the rest. The complete
// file list is emitted so a reviewer can add a file the picker missed.
const PROSE_EXT = new Set(['.md', '.mdx', '.txt', '.rst', '.adoc']);
const PROSE_NAME = new Set(['LICENSE', 'LICENCE', 'AUTHORS', 'NOTICE', 'CHANGELOG', 'CONTRIBUTING', 'CODE_OF_CONDUCT']);

function sh(cmd, cwd, timeoutMs = 900000) {
  const started = Date.now();
  const r = spawnSync(cmd, { cwd, shell: true, encoding: 'utf8', timeout: timeoutMs, maxBuffer: 32 * 1024 * 1024 });
  return {
    command: cmd,
    status: r.status === null ? 'timeout/signal' : r.status,
    ms: Date.now() - started,
    // Enough of the tail to carry a failure's message and not only its code
    // frame. Twelve lines and 1200 characters cut the message off the top,
    // which left a failed core run saying where it failed and not why.
    tail: ((r.stdout || '') + (r.stderr || '')).split('\n').slice(-40).join('\n').trim().slice(0, 4000),
  };
}

/** Copy a directory tree, preserving paths. */
function copyDir(from, to) {
  mkdirSync(to, { recursive: true });
  for (const e of readdirSync(from, { withFileTypes: true })) {
    const a = join(from, e.name), b = join(to, e.name);
    if (e.isDirectory()) copyDir(a, b);
    else if (e.isFile()) copyFileSync(a, b);
  }
}

function walk(dir, root, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      walk(join(dir, e.name), root, out);
    } else if (e.isFile()) {
      out.push(relative(root, join(dir, e.name)).split(sep).join('/'));
    }
  }
  return out;
}

const isProse = (p) => {
  const base = p.split('/').pop();
  const dot = base.lastIndexOf('.');
  const ext = dot === -1 ? '' : base.slice(dot).toLowerCase();
  const stem = dot === -1 ? base : base.slice(0, dot);
  return PROSE_EXT.has(ext) || PROSE_NAME.has(base) || PROSE_NAME.has(stem.toUpperCase());
};

const work = mkdtempSync(join(tmpdir(), `aoi-gate-${spec.framework}-`));
const proj = join(work, spec.project_dir || 'app');
const result = {
  framework: spec.framework,
  measured_at_utc: new Date().toISOString(),
  mode: frozen ? 'frozen-scaffold' : 'spec-scaffold',
  spec,
  gate3_grain: spec.task
    ? 'build and the core acceptance set of ' + spec.task.id + ' — gate 3 in the form §3.6 states'
    : 'scaffold build — no task is named, so the core run of §3.6 is not exercised and gate 3 cannot be verified on this',
  steps: {},
};

// g1: the documented default development configuration - the scaffold the
// framework's own getting-started path produces. Under --frozen it is that
// path as the panel froze it, checked the way the harness checks it.
let pinnedVersion = null;
if (frozen) {
  const started = Date.now();
  const dir = join(SCAFFOLDS, spec.framework);
  const problems = [];
  let rec = null;
  if (!existsSync(join(dir, 'scaffold.json'))) problems.push(`no frozen scaffold at ${dir} — tools/build-scaffolds.mjs makes it`);
  else rec = JSON.parse(readFileSync(join(dir, 'scaffold.json'), 'utf8'));
  try {
    const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
    pinnedVersion = (panel.proposed ?? []).find((p) => p.framework === spec.framework)?.version ?? null;
  } catch { /* named below */ }
  if (!pinnedVersion) problems.push(`the panel pins no version for ${spec.framework}`);
  if (rec) {
    const sha = (b) => createHash('sha256').update(b).digest('hex');
    const moved = rec.files.filter((f) => {
      const p = join(dir, 'files', ...f.path.split('/'));
      return !existsSync(p) || sha(readFileSync(p)) !== f.sha256;
    }).map((f) => f.path);
    if (moved.length) problems.push(`the frozen ${spec.framework} scaffold does not match its record at ${moved.slice(0, 3).join(', ')}`);
    const digest = scaffoldDigest(rec.files);
    if (digest !== rec.digest) problems.push(`the frozen ${spec.framework} scaffold's digest is ${digest} and its record says ${rec.digest}`);
    if (pinnedVersion && rec.frozen_version !== pinnedVersion) problems.push(`the frozen ${spec.framework} scaffold carries ${rec.frozen_version} and the panel freezes ${pinnedVersion}`);
    result.scaffold = { frozen: true, dir: relative(ROOT, dir).split(sep).join('/'), digest: rec.digest, frozen_version: rec.frozen_version, panel_version: pinnedVersion };
  }
  if (problems.length) {
    result.steps.scaffold = { command: `lay the frozen scaffold from ${dir}`, status: 'refused', ms: Date.now() - started, tail: problems.join('; ') };
    result.verdict = { g1: 'failed', g2: 'unverified', g3: 'unverified', g4: 'unverified' };
    result.note = 'the frozen scaffold could not be laid: ' + problems.join('; ');
    emit();
  }
  for (const f of rec.files) {
    const to = join(proj, ...f.path.split('/').map((p) => (p === '_gitignore' ? '.gitignore' : p)));
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(join(dir, 'files', ...f.path.split('/')), to);
  }
  result.steps.scaffold = { command: `lay the frozen scaffold ${result.scaffold.dir} at ${rec.digest} (${spec.framework} ${rec.frozen_version})`, status: 0, ms: Date.now() - started, tail: '' };
} else {
  result.steps.scaffold = sh(spec.scaffold, work);
}
if (result.steps.scaffold.status !== 0 || !existsSync(proj)) {
  result.verdict = { g1: 'failed', g2: 'unverified', g3: 'unverified', g4: 'unverified' };
  result.note = 'the scaffold command did not produce the project directory';
  emit();
}

// The task's reference implementation goes in BEFORE the walk, because §3.1
// removes documentation from the working tree and the task's own files are in
// it. A task README the removal never sees is a channel §3.1 claims to have
// closed and has not.
if (spec.task) {
  const from = join(ROOT, spec.task.reference_dir);
  if (!existsSync(from)) {
    result.verdict = { g1: 'verified', g2: 'unverified', g3: 'failed', g4: 'unverified' };
    result.note = "the task's reference implementation is not at " + spec.task.reference_dir;
    emit();
  }
  copyDir(from, proj);
  result.task = { id: spec.task.id, reference_dir: spec.task.reference_dir, core_dir: spec.task.core_dir };
}

result.files = walk(proj, proj).sort();
// Under --frozen the lockfile already holds the core set's packages (the spec's
// core_install, resolved at the same instant when the scaffold was frozen), so
// one npm ci installs everything — the harness's own install, and no caret range
// is resolved on the day.
result.steps.install = sh(frozen ? 'npm ci --no-audit --no-fund' : spec.install, proj);
if (!frozen && result.steps.install.status === 0 && spec.core_install) {
  result.steps.core_install = sh(spec.core_install, proj);
}

// The core set is held outside the tree and copied in for the run. The walk
// above has already happened, so nothing here is classified.
if (spec.task) {
  const core = join(proj, '__core__');
  copyDir(join(ROOT, spec.task.core_dir), core);
  copyFileSync(join(ROOT, spec.task.assertions), join(core, 'assertions.mjs'));
  // Anything else the acceptance set needs and the agent must not see. A
  // Comprehension task's answer key is the case this exists for: it is the
  // oracle the answer is graded against, so it is harness-held like the
  // assertions, and it is not inside core/<framework>/ because one key stands
  // for the whole panel.
  for (const [name, from] of Object.entries(spec.task.harness_files || {})) {
    copyFileSync(join(ROOT, from), join(core, name));
  }
  // A COMPREHENSION TASK'S ANSWER KEY IS THE SAME KIND OF FILE, UNDER THE NAME
  // THE SPEC ACTUALLY USES. tools/measure-pairs.mjs already copied it from
  // answer_dir; this runner only knew harness_files, so a Comprehension task's
  // core test could not resolve ./key.json and gate 3 came back FAILED on all
  // five frameworks — a red that said the untouched tree does not pass its core
  // set when what had happened is that the oracle was never laid in. A gate
  // that fails because the harness withheld a file it owns is measuring the
  // harness.
  if (spec.task.answer_dir) {
    for (const name of ['key.json', 'schema.json']) {
      const from = join(ROOT, spec.task.answer_dir, name);
      if (!existsSync(from)) {
        throw new Error(`the spec names an answer_dir with no ${name} in it: ${spec.task.answer_dir}`);
      }
      copyFileSync(from, join(core, name));
    }
  }
}

/** §3.6's step: the build and the core run, as one verdict. */
function buildAndCore(label) {
  const build = sh(spec.build, proj);
  if (!spec.task || build.status !== 0) {
    return { label, status: build.status, build, core: null };
  }
  const core = sh(spec.core, proj);
  return { label, status: core.status, build, core };
}

result.steps.baseline = buildAndCore('baseline');

if (
  result.steps.install.status !== 0 ||
  (result.steps.core_install && result.steps.core_install.status !== 0) ||
  result.steps.baseline.status !== 0
) {
  result.verdict = { g1: 'verified', g2: 'unverified', g3: 'failed', g4: 'unverified' };
  result.note = 'the untouched tree does not install, build or pass the core set, so removal cannot be measured against it';
  emit();
}

// g2: classify. Candidates are the prose files; everything else is code.
const candidates = result.files.filter(isProse);
result.classification = {
  rule: '§3.6 — documentation is written to be read by a developer and takes no part in the build; everything the toolchain consumes is code',
  candidate_prose: candidates,
  code: result.files.filter((f) => !isProse(f)),
};

// individual pass
const individual = [];
for (const f of candidates) {
  const from = join(proj, f), to = join(work, '__held__');
  renameSync(from, to);
  const step = buildAndCore('without ' + f);
  renameSync(to, from);
  individual.push({
    file: f,
    build_status: step.build.status,
    core_status: step.core ? step.core.status : null,
    survives: step.status === 0,
    tail: step.status === 0 ? '' : (step.core && step.core.status !== 0 ? step.core.tail : step.build.tail),
  });
}
result.individual_removal = individual;

const survivors = individual.filter((x) => x.survives).map((x) => x.file);
const buildConsumed = individual.filter((x) => !x.survives).map((x) => x.file);
result.classification.documentation = survivors;
result.classification.build_consumed_documentation = buildConsumed;

// joint pass over the survivors
if (survivors.length) {
  const held = join(work, '__joint__');
  const moved = [];
  for (const f of survivors) {
    const from = join(proj, f);
    const to = held + '_' + moved.length;
    renameSync(from, to);
    moved.push([from, to]);
  }
  result.steps.joint = buildAndCore('the survivors removed together');
  for (const [from, to] of moved) renameSync(to, from);
} else {
  result.steps.joint = { label: '(no survivors to remove)', status: 0, build: null, core: null };
}

const jointOk = result.steps.joint.status === 0;

// g4: the version the classification was made against.
let version = null;
try {
  const pkg = JSON.parse(readFileSync(join(proj, 'package.json'), 'utf8'));
  const dep = spec.version_from;
  version = (pkg.dependencies?.[dep]) || (pkg.devDependencies?.[dep]) || null;
  if (version) {
    const installed = join(proj, 'node_modules', dep, 'package.json');
    if (existsSync(installed)) version = JSON.parse(readFileSync(installed, 'utf8')).version || version;
  }
} catch { /* recorded as null below */ }
result.version = { package: spec.version_from, resolved: version, ...(frozen ? { panel: pinnedVersion } : {}) };

result.verdict = {
  g1: 'verified',
  g2: 'verified',
  // Without a task the core run of §3.6 was never exercised, so the most this
  // could say is that the build survives — which is not the gate.
  g3: !spec.task ? 'unverified' : jointOk ? 'verified' : 'failed',
  // Under --frozen the version is not only resolved but held to the panel's:
  // §12 pins the mode to the version the catalog was classified against.
  g4: version && (!frozen || version === pinnedVersion) ? 'verified' : 'unverified',
};
if (!jointOk) {
  result.note = '§3.6: the joint removal broke the build, so the mode cannot be frozen and the framework is listed outside the ranking as not measurable';
}

emit();

function emit() {
  const text = JSON.stringify(result, null, 2) + '\n';
  if (outPath) writeFileSync(outPath, text);
  else process.stdout.write(text);
  if (!keep) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }
  else console.error('kept: ' + work);
  const v = result.verdict || {};
  console.error(`${spec.framework}: g1=${v.g1} g2=${v.g2} g3=${v.g3} g4=${v.g4}${result.note ? '  — ' + result.note : ''}`);
  process.exit(v.g3 === 'failed' || v.g1 === 'failed' ? 1 : 0);
}
