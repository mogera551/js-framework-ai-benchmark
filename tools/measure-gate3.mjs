#!/usr/bin/env node
// §3.6's gate 3 over a version's task set, on the frozen scaffolds, against the
// record Stage 2 made.
//
//   node tools/measure-gate3.mjs --version 0.9 [--resume] [--summarize]
//
// WHY THIS EXISTS (audit §249–§250). §12 places the mode freeze's per-file-then-
// joint build verification at Stage 4 entry. tools/measure-gates.mjs measured it
// in August 2026 over seventeen tasks at five frameworks (tools/gate-results),
// and the task trees changed after that — every react, solid and angular core
// mount (§221), a reference edition and two core runners (§225), t-due-dates'
// starting tree and core (§228) — so no record verified the trees a run of 0.9
// meets. This re-runs gate 3 for every (framework, task) pair of the panel's
// gate-3 task set with `measure-gates --frozen`, the frozen scaffold laid the
// way the harness lays it, and writes the records beside Stage 2's rather than
// over them: Stage 2's are the evidence the panel was frozen on.
//
// WHAT IT WRITES. corpus/gate3-<v>/<fw>.<task>.json, one measure-gates record
// per pair, and corpus/gate3-<v>.json, which reads them against
// tools/gate-results/<fw>.<task>.json pair by pair: the g3 verdict, the
// documentation set, the build-consumed set and each file's individual removal.
// A pair whose classification moved is named, because §3.6 makes the removal
// set a function of the scaffold and the task, and a moved set is a moved mode.
//
// --resume skips the pairs whose record is already written; --summarize writes
// the summary from the records on disk without running anything.

import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--version'], boolean: ['--resume', '--summarize'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};
const refuse = (why) => { console.error(`NOT RUN: ${why}`); process.exit(2); };

const VERSION = flag('--version', null);
if (!VERSION) refuse('--version names the version whose task set is verified (the records go to corpus/gate3-<version>/)');
const resume = args.includes('--resume');
const summarizeOnly = args.includes('--summarize');
const OUT_DIR = join(ROOT, 'corpus', `gate3-${VERSION}`);
const SUMMARY = join(ROOT, 'corpus', `gate3-${VERSION}.json`);
const STAGE2 = join(ROOT, 'tools', 'gate-results');
const SPECS = join(ROOT, 'tools', 'gate-specs');

const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
const frameworks = (panel.proposed ?? []).map((p) => p.framework);
const tasks = panel.gate3_task_set?.tasks ?? [];
if (!frameworks.length || !tasks.length) refuse('catalog/panel.proposed.json names no panel or no gate-3 task set');

// A pair's spec: tools/gate-specs/<fw>.<task>.json, or the framework's own spec
// where that is the one naming the task (t-note-list, the task gate 3 was first
// run against).
function specFor(fw, task) {
  const own = join(SPECS, `${fw}.${task}.json`);
  if (existsSync(own)) return own;
  const base = join(SPECS, `${fw}.json`);
  if (existsSync(base) && JSON.parse(readFileSync(base, 'utf8')).task?.id === task) return base;
  return null;
}
const pairs = tasks.flatMap((task) => frameworks.map((fw) => ({ fw, task, spec: specFor(fw, task) })));
const unspecified = pairs.filter((p) => !p.spec);
if (unspecified.length) refuse(`no gate spec for ${unspecified.map((p) => `${p.fw}.${p.task}`).join(', ')}`);

// ---- run ---------------------------------------------------------------------------
if (!summarizeOnly) {
  mkdirSync(OUT_DIR, { recursive: true });
  let n = 0;
  for (const p of pairs) {
    n++;
    const out = join(OUT_DIR, `${p.fw}.${p.task}.json`);
    if (resume && existsSync(out)) { console.log(`[${n}/${pairs.length}] ${p.fw} ${p.task} — kept from an earlier run`); continue; }
    const started = Date.now();
    const r = spawnSync(process.execPath, [join(ROOT, 'tools', 'measure-gates.mjs'), p.spec, '--frozen', '--out', out], { cwd: ROOT, encoding: 'utf8', timeout: 30 * 60 * 1000 });
    const line = (r.stderr ?? '').trim().split(LF).pop();
    console.log(`[${n}/${pairs.length}] ${p.fw} ${p.task} — exit ${r.status} in ${((Date.now() - started) / 1000).toFixed(0)}s  ${line}`);
  }
}

// ---- read against Stage 2 ---------------------------------------------------------------
const same = (a, b) => JSON.stringify([...(a ?? [])].sort()) === JSON.stringify([...(b ?? [])].sort());
const rows = pairs.map((p) => {
  const path = join(OUT_DIR, `${p.fw}.${p.task}.json`);
  if (!existsSync(path)) return { framework: p.fw, task: p.task, state: 'not-measured' };
  const now = JSON.parse(readFileSync(path, 'utf8'));
  const s2Path = join(STAGE2, `${p.fw}.${p.task}.json`);
  const then = existsSync(s2Path) ? JSON.parse(readFileSync(s2Path, 'utf8')) : null;
  const ind = (r) => Object.fromEntries((r?.individual_removal ?? []).map((x) => [x.file, x.survives]));
  const differences = [];
  if (now.mode !== 'frozen-scaffold') differences.push(`measured in mode ${now.mode}, not on the frozen scaffold`);
  if (then) {
    if (now.verdict?.g3 !== then.verdict?.g3) differences.push(`g3 ${then.verdict?.g3} at Stage 2, ${now.verdict?.g3} now`);
    if (!same(now.classification?.documentation, then.classification?.documentation)) differences.push(`documentation ${JSON.stringify(then.classification?.documentation)} at Stage 2, ${JSON.stringify(now.classification?.documentation)} now`);
    if (!same(now.classification?.build_consumed_documentation, then.classification?.build_consumed_documentation)) differences.push(`build-consumed ${JSON.stringify(then.classification?.build_consumed_documentation)} at Stage 2, ${JSON.stringify(now.classification?.build_consumed_documentation)} now`);
    const a = ind(then), b = ind(now);
    for (const f of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[f] !== b[f]) differences.push(`${f}: survives ${a[f]} at Stage 2, ${b[f]} now`);
  } else differences.push('no Stage 2 record to read against');
  return {
    framework: p.fw,
    task: p.task,
    state: now.verdict?.g3 === 'verified' ? 'verified' : `g3 ${now.verdict?.g3 ?? 'unknown'}`,
    verdict: now.verdict,
    measured_at_utc: now.measured_at_utc,
    scaffold: now.scaffold ?? null,
    version: now.version ?? null,
    documentation: now.classification?.documentation ?? null,
    build_consumed_documentation: now.classification?.build_consumed_documentation ?? null,
    individual_removal: (now.individual_removal ?? []).map((x) => ({ file: x.file, build: x.build_status, core: x.core_status, survives: x.survives })),
    joint: { build: now.steps?.joint?.build?.status ?? null, core: now.steps?.joint?.core?.status ?? null, status: now.steps?.joint?.status ?? null },
    stage_2: then ? { measured_at_utc: then.measured_at_utc, g3: then.verdict?.g3 ?? null } : null,
    differences,
    note: now.note ?? null,
  };
});
const verifiedOnEvery = tasks.filter((t) => frameworks.every((fw) => rows.find((r) => r.task === t && r.framework === fw)?.state === 'verified'));
const notVerified = rows.filter((r) => r.state !== 'verified');
const moved = rows.filter((r) => r.differences.length);
const times = rows.map((r) => r.measured_at_utc).filter(Boolean).sort();
const summary = {
  _what: `§3.6's gate 3 over the panel's gate-3 task set, re-run for ${VERSION} on the frozen scaffolds (tools/measure-gates.mjs --frozen) and read against the Stage 2 records in tools/gate-results. It registers nothing and does not touch the panel's frozen gate-3 record.`,
  measured_by: 'tools/measure-gate3.mjs',
  version: VERSION,
  frameworks,
  tasks,
  pairs: pairs.length,
  measured: rows.filter((r) => r.state !== 'not-measured').length,
  window_utc: times.length ? [times[0], times[times.length - 1]] : null,
  verified: rows.filter((r) => r.state === 'verified').length,
  tasks_verified_on_every_framework: verifiedOnEvery,
  not_verified: notVerified.map((r) => ({ framework: r.framework, task: r.task, state: r.state, note: r.note })),
  classification_moved: moved.map((r) => ({ framework: r.framework, task: r.task, differences: r.differences })),
  verdict: notVerified.length
    ? { state: 'not-verified', why: `${notVerified.length} pair(s) did not verify; §3.6: where the joint removal breaks, the framework's mode cannot be frozen` }
    : moved.length
      ? { state: 'verified-with-moved-classification', why: `every pair verified, and ${moved.length} pair(s) classify differently from Stage 2` }
      : { state: 'verified', why: `every pair verified on the frozen scaffold, with the classification and each removal as Stage 2 recorded them` },
  rows,
};
writeFileSync(SUMMARY, JSON.stringify(summary, null, 2) + LF);
console.log(`gate 3 for ${VERSION}: ${summary.verified}/${summary.pairs} verified, ${verifiedOnEvery.length}/${tasks.length} task(s) on every framework, ${moved.length} pair(s) classified differently from Stage 2 — ${summary.verdict.state}`);
console.log(`wrote ${SUMMARY.slice(ROOT.length + 1).split(String.fromCharCode(92)).join('/')}`);
