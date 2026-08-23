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
// The full gate 3 of §3.6 runs the task's core acceptance set on the untouched
// reference implementation. Tasks are Stage 2 and Stage 3 artifacts, so this
// tool runs the scaffold's own build in their place and says so in its output:
// what it measures is gate 3 at scaffold grain, which is the part decidable
// before tasks exist.
//
//   node tools/measure-gates.mjs <spec.json> [--out <file.json>] [--keep]
//
// The spec names the framework, the scaffold command, the install command and
// the build command. Nothing about a framework is assumed by this file.

import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, statSync, renameSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';

const args = process.argv.slice(2);
const specPath = args.find((a) => !a.startsWith('--'));
const outIdx = args.indexOf('--out');
const outPath = outIdx === -1 ? null : args[outIdx + 1];
const keep = args.includes('--keep');
if (!specPath) {
  console.error('usage: node tools/measure-gates.mjs <spec.json> [--out <file.json>] [--keep]');
  process.exit(2);
}
const spec = JSON.parse(readFileSync(specPath, 'utf8'));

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
    tail: ((r.stdout || '') + (r.stderr || '')).split('\n').slice(-12).join('\n').trim().slice(0, 1200),
  };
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
  spec,
  gate3_grain: 'scaffold build — the task core acceptance set of §3.6 needs Stage 2/3 artifacts and is not run here',
  steps: {},
};

// g1: the documented default development configuration - the scaffold the
// framework's own getting-started path produces.
result.steps.scaffold = sh(spec.scaffold, work);
if (result.steps.scaffold.status !== 0 || !existsSync(proj)) {
  result.verdict = { g1: 'failed', g2: 'unverified', g3: 'unverified', g4: 'unverified' };
  result.note = 'the scaffold command did not produce the project directory';
  emit();
}

result.files = walk(proj, proj).sort();
result.steps.install = sh(spec.install, proj);
result.steps.baseline_build = sh(spec.build, proj);

if (result.steps.install.status !== 0 || result.steps.baseline_build.status !== 0) {
  result.verdict = { g1: 'verified', g2: 'unverified', g3: 'failed', g4: 'unverified' };
  result.note = 'the untouched scaffold does not install or build, so removal cannot be measured against it';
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
  const build = sh(spec.build, proj);
  renameSync(to, from);
  individual.push({ file: f, build_status: build.status, survives: build.status === 0, tail: build.status === 0 ? '' : build.tail });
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
  result.steps.joint_build = sh(spec.build, proj);
  for (const [from, to] of moved) renameSync(to, from);
} else {
  result.steps.joint_build = { command: '(no survivors to remove)', status: 0, ms: 0, tail: '' };
}

const jointOk = result.steps.joint_build.status === 0;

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
result.version = { package: spec.version_from, resolved: version };

result.verdict = {
  g1: 'verified',
  g2: 'verified',
  g3: jointOk ? 'verified' : 'failed',
  g4: version ? 'verified' : 'unverified',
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
