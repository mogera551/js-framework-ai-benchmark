#!/usr/bin/env node
// §5.2-I's catalog acceptance, run at Stage 4 entry, and its acceptance record.
//
//   node tools/catalog-acceptance.mjs [--vue-parser <node_modules dir>] [--out corpus/catalog-acceptance-0.8.json]
//
// "Catalog acceptance runs at Stage 4 entry, once the Stage 3 harness exists
// (§12). It is two automated checks, not one." Example validity: every
// violation example produces the behavior-level failure it claims and every
// reference passes the same behavior test. Classification validity: each
// recorded surfaced / silent entry is reproduced by running the two
// conformance tests at sens_min. "The acceptance record — both checks, per norm
// and per FW — is published with the traces (§2.4)."
//
// Until audit §217 this had never been run: 0.7's Stage 4 record lists it as
// not executed, and the static route had no instrument to run it with. This
// runs the three instruments that now exist and writes the record:
//
//   example validity   npm test in catalog/examples — the behavior tests, which
//                      check each example on its own
//   static route       tools/measure-static.mjs
//   runtime route      tools/measure-runtime.mjs
//
// The vue lint's parser comes from catalog/examples/_vuelint, or from
// --vue-parser where one is passed, and is handed through to the static route;
// see that file for why the frozen workspace cannot run the vue lint without
// it. The held-out norm is
// counted on disk rather than taken from the record, since "restored in the
// next version once its examples pass" is a question about what is on disk now.
//
// Exit status: 0 when both checks pass; 1 when either does not, or when an
// instrument refused; 2 on usage error.

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runtimeReproduces, classify } from './lib/static-route.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--vue-parser', '--out', '--classification'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EX = join(ROOT, 'catalog', 'examples');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const VUELINT = join(EX, '_vuelint', 'node_modules');
const VUE_PARSER = flag('--vue-parser', existsSync(join(VUELINT, 'vue-eslint-parser', 'package.json')) ? VUELINT : null);
const OUT = flag('--out', join(ROOT, 'corpus', 'catalog-acceptance-0.8.json'));
const CLASSIFICATION = flag('--classification', join(ROOT, 'catalog', 'classification.json'));
if (!VUE_PARSER) {
  console.error('usage: node tools/catalog-acceptance.mjs [--vue-parser <node_modules dir>] [--out <file>]');
  console.error('the vue lint cannot run from the frozen workspace (audit §217), and an acceptance record missing a fifth of the static route is not one: run npm ci in catalog/examples/_vuelint');
  process.exit(2);
}
const classification = JSON.parse(readFileSync(CLASSIFICATION, 'utf8'));
const N_EX = classification.n_ex;
const work = mkdtempSync(join(tmpdir(), 'aoi-acceptance-'));
const strip = (s) => String(s ?? '').replace(new RegExp(String.fromCharCode(27) + '\\[[0-9;]*m', 'g'), '');
const versionOf = (dir, pkg) => { try { return JSON.parse(readFileSync(join(dir, 'node_modules', pkg, 'package.json'), 'utf8')).version; } catch { return null; } };

// ---- example validity
console.log('example validity: npm test in catalog/examples ...');
const t = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['test'], { cwd: EX, encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 1 << 28 });
const testText = strip(`${t.stdout}${LF}${t.stderr}`);
const runs = [...testText.matchAll(/Test Files\s+(.+?)\r?\n\s+Tests\s+(.+?)\r?\n/g)].map((m) => ({ test_files: m[1].trim(), tests: m[2].trim() }));
const failedTests = [...testText.matchAll(/^\s*(?:FAIL|×)\s+(.+)$/gm)].map((m) => m[1].trim()).slice(0, 50);
const exampleValidity = {
  check: 'every violation example produces the behavior-level failure it claims and every reference passes the same behavior test (§5.2-I)',
  command: 'npm test (catalog/examples)',
  exit: t.status,
  vitest_runs: runs,
  failing: failedTests,
  passes: t.status === 0 && runs.length > 0 && runs.every((r) => !/failed/.test(`${r.test_files} ${r.tests}`)),
};
console.log(`  exit ${t.status}, ${runs.length} vitest run(s): ${runs.map((r) => r.tests).join(' | ')}`);

// ---- the two conformance tests
const staticOut = join(work, 'static.json');
const runtimeOut = join(work, 'runtime.json');
console.log('static route: tools/measure-static.mjs ...');
const s = spawnSync(process.execPath, [join(ROOT, 'tools', 'measure-static.mjs'), '--vue-parser', VUE_PARSER, '--classification', CLASSIFICATION, '--json', staticOut], { encoding: 'utf8', maxBuffer: 1 << 28 });
console.log('runtime route: tools/measure-runtime.mjs ...');
const r = spawnSync(process.execPath, [join(ROOT, 'tools', 'measure-runtime.mjs'), '--n-ex', String(N_EX), '--json', runtimeOut], { encoding: 'utf8', maxBuffer: 1 << 28 });
const refusals = [];
if (!existsSync(staticOut)) refusals.push(`the static route wrote nothing (exit ${s.status}): ${strip(s.stdout).trim().split(/\r?\n/).slice(-3).join(' / ')}`);
if (!existsSync(runtimeOut)) refusals.push(`the runtime route wrote nothing (exit ${r.status}): ${strip(r.stdout).trim().split(/\r?\n/).slice(-3).join(' / ')}`);
const st = existsSync(staticOut) ? JSON.parse(readFileSync(staticOut, 'utf8')) : { pairs: [], problems: [] };
const rt = existsSync(runtimeOut) ? JSON.parse(readFileSync(runtimeOut, 'utf8')) : { pairs: [], canaries_heard: [] };
for (const p of st.problems ?? []) refusals.push(`static route: ${p}`);

const pairs = [];
for (const m of classification.measured) {
  const sRow = st.pairs.find((x) => x.norm === m.norm_id && x.framework === m.framework);
  const rRow = rt.pairs.find((x) => x.norm === m.norm_id && x.framework === m.framework);
  const rRep = runtimeReproduces(m.runtime, rRow);
  const measuredClass = sRow && rRow ? classify(sRow.measured.passes, rRow.passes) : null;
  pairs.push({
    norm: m.norm_id,
    framework: m.framework,
    static: sRow ? { reproduces: sRow.verdict_reproduces, counts_moved: sRow.counts_moved, measured: sRow.measured } : { reproduces: false, counts_moved: [], measured: null },
    runtime: { reproduces: rRep.verdict, counts_moved: rRep.counts_moved, measured: rRow ?? null },
    classification: { recorded: m.classification, measured: measuredClass, reproduces: measuredClass === m.classification },
  });
}
const byFw = {};
for (const p of pairs) {
  byFw[p.framework] ??= { pairs: 0, reproduction_failures: 0, silent_to_surfaced: 0, surfaced_to_silent: 0 };
  const f = byFw[p.framework];
  f.pairs += 1;
  if (!p.classification.reproduces) {
    f.reproduction_failures += 1;
    if (p.classification.recorded === 'silent' && p.classification.measured === 'surfaced') f.silent_to_surfaced += 1;
    if (p.classification.recorded === 'surfaced' && p.classification.measured === 'silent') f.surfaced_to_silent += 1;
  }
}

// ---- the held-out norms, counted on disk
const heldOut = (classification.held_out?.norms ?? []).map((h) => {
  const onDisk = {};
  for (const fw of Object.keys(h.examples_per_framework ?? {})) {
    const dir = join(EX, h.norm_id, fw);
    onDisk[fw] = existsSync(dir) ? readdirSync(dir).filter((f) => /^violation-\d{2}\./.test(f)).length : 0;
  }
  const short = Object.entries(onDisk).filter(([, n]) => n < N_EX).map(([fw]) => fw);
  return { norm: h.norm_id, recorded: h.examples_per_framework, on_disk: onDisk, still_short_of_n_ex: short, restorable: short.length === 0 };
});

const reproduced = pairs.filter((p) => p.classification.reproduces).length;
const record = {
  schema: 'aoi-catalog-acceptance/0.8',
  what: '§5.2-I catalog acceptance, run at Stage 4 entry: example validity and classification validity, per norm and per framework. The first time this repository has run it (audit §217).',
  run_on: new Date().toISOString().slice(0, 10),
  catalog: { classification_measured_on: classification.measured_on, n_ex: N_EX, scored_pairs: classification.measured.length },
  toolchain: {
    node: process.version,
    eslint_shared: versionOf(EX, 'eslint'),
    eslint_angular_workspace: versionOf(join(EX, '_nglint'), 'eslint'),
    vue_eslint_parser: versionOf(dirname(VUE_PARSER), 'vue-eslint-parser') ?? JSON.parse(readFileSync(join(VUE_PARSER, 'vue-eslint-parser', 'package.json'), 'utf8')).version,
    vue_eslint_parser_note: resolve(VUE_PARSER) === resolve(VUELINT)
      ? 'from catalog/examples/_vuelint: the frozen workspace no longer carries it (left the lockfile at 116ea30); that workspace pins the version the vue pairs were classified with, its lockfile matching e80d368 for the parser and the shared workspace for every dependency (audit §217, workspace decided 2026-10-18)'
      : 'supplied with --vue-parser: the frozen workspace no longer carries it (left the lockfile at 116ea30); the version is the one the vue pairs were classified with (lockfile at 7b82635..e80d368), its integrity checked against that lockfile (audit §217)',
    typescript: versionOf(EX, 'typescript'),
    vue_tsc: versionOf(EX, 'vue-tsc'),
    svelte_check: versionOf(EX, 'svelte-check'),
  },
  example_validity: exampleValidity,
  classification_validity: {
    check: 'each recorded surfaced / silent entry is reproduced by running the two conformance tests of the route table at sens_min (§5.2-I)',
    runtime_canaries_heard: rt.canaries_heard ?? [],
    pairs_reproduced: reproduced,
    pairs: pairs.length,
    by_framework: byFw,
    counts_moved: pairs.filter((p) => p.static.counts_moved.length || p.runtime.counts_moved.length).map((p) => ({ norm: p.norm, framework: p.framework, static: p.static.counts_moved, runtime: p.runtime.counts_moved })),
    reclassified: pairs.filter((p) => !p.classification.reproduces).map((p) => ({ norm: p.norm, framework: p.framework, from: p.classification.recorded, to: p.classification.measured })),
    per_pair: pairs,
  },
  held_out: heldOut,
  refusals,
  passes: exampleValidity.passes && reproduced === pairs.length && refusals.length === 0,
};
writeFileSync(OUT, JSON.stringify(record, null, 2) + LF);
try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ }

console.log(`\nexample validity: ${exampleValidity.passes ? 'PASS' : 'FAIL'}`);
console.log(`classification validity: ${reproduced} of ${pairs.length} pairs reproduce${record.classification_validity.counts_moved.length ? `, ${record.classification_validity.counts_moved.length} with counts moved` : ', counts as recorded'}`);
for (const [fw, f] of Object.entries(byFw)) console.log(`  ${fw.padEnd(8)} ${f.pairs} pairs, ${f.reproduction_failures} reproduction failure(s)`);
for (const h of heldOut) console.log(`held out: ${h.norm} — ${h.restorable ? 'every framework now reaches N_ex' : `still short of N_ex at ${h.still_short_of_n_ex.join(', ')}`}`);
if (refusals.length) { console.log(`REFUSALS (${refusals.length}):`); for (const x of refusals) console.log(`  ${x}`); }
console.log(`written to ${OUT}`);
process.exit(record.passes ? 0 : 1);
