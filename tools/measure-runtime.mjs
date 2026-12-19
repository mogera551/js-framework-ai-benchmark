#!/usr/bin/env node
// Measure §5.2-I's runtime route for every (norm, framework) pair that has
// examples, and say for each whether it passes.
//
// The route: "executing the violation examples in the framework development
// mode and observing whether a diagnostic naming the violated norm is emitted".
// A route passes only when ALL N_ex violation examples produce one and NO
// reference implementation does.
//
//   node tools/measure-runtime.mjs [--n-ex 14] [--json <out>]
//
// Exit status: 0 when the sweep ran and could hear, 1 when it could not hear or
// could not attribute what it heard, 2 on usage error.
//
// Two things this refuses to do, both because it has already been done here
// under other names:
//
//   It will not report a result it cannot show it could have heard. The
//   behavior tests silence the console on purpose, so a sweep reading stderr
//   measures the silencing and writes "silent" over a framework that was
//   talking. catalog/examples/_sweep/canary.test.ts prints three diagnostics -
//   one plainly, one through a silencing spy, one on the warning channel - and
//   nothing is written unless all three came through.
//
//   It will not quietly drop a test it cannot attribute. A test whose name does
//   not say which example it drove is reported, not skipped, because a pair
//   that looks like "0 of 14 violations spoke" and is really "14 tests nobody
//   read" is the same wrong answer wearing a result's clothes.

import { readFileSync, readdirSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { runtimeVerdict } from './lib/static-route.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--n-ex', '--json'] });

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const EXAMPLES = join(ROOT, 'catalog', 'examples');
const OUT = join(EXAMPLES, '_sweep', 'out');

const argv = process.argv.slice(2);
const nIdx = argv.indexOf('--n-ex');
const N_EX = nIdx === -1 ? 14 : Number(argv[nIdx + 1]);
const jIdx = argv.indexOf('--json');
const JSON_OUT = jIdx === -1 ? null : argv[jIdx + 1];
if (!Number.isInteger(N_EX) || N_EX < 1) {
  console.error('--n-ex must be a positive integer (§6.4 registers it as 14)');
  process.exit(2);
}

// The three the canary prints. All of them, or no result is written.
const CANARIES = ['CANARY-PLAIN', 'CANARY-SILENCED', 'CANARY-WARN'];

if (existsSync(OUT)) rmSync(OUT, { recursive: true, force: true });

// Four runs, because the five frameworks cannot share one transform:
// vite-plugin-solid and @vitejs/plugin-react both claim .tsx and rewrite JSX to
// different runtimes, Angular needs its own compiler, and Angular version
// boundary pair needs that compiler in its just-in-time mode on both sides. All
// four write into the same out directory and all four carry the canary, so the
// result is one reading.
const CONFIGS = [
  'vitest.runtime.config.ts',
  'vitest.solid-runtime.config.ts',
  'vitest.angular-runtime.config.ts',
  'vitest.angular-jit-runtime.config.ts',
];

console.log('running the sweep (this drives every example in development mode)…');
for (const config of CONFIGS) {
  const run = spawnSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['vitest', 'run', '--config', config],
    { cwd: EXAMPLES, encoding: 'utf8', maxBuffer: 1 << 28, shell: process.platform === 'win32' },
  );
  if (run.error) {
    console.error(`the sweep could not be started for ${config}: ${run.error.message}`);
    process.exit(1);
  }
}

if (!existsSync(OUT)) {
  console.error(`the sweep wrote nothing to ${OUT} — no result`);
  process.exit(1);
}

const entries = [];
for (const f of readdirSync(OUT)) {
  entries.push(...JSON.parse(readFileSync(join(OUT, f), 'utf8')));
}

const heard = new Set();
for (const e of entries) {
  for (const d of e.diagnostics) {
    for (const c of CANARIES) if (d.includes(c)) heard.add(c);
  }
}
const deaf = CANARIES.filter((c) => !heard.has(c));
if (deaf.length) {
  console.error(`the sweep could not hear ${deaf.join(', ')} — no result is written.`);
  console.error('A sweep that cannot hear reports every framework as silent and looks convincing doing it.');
  process.exit(1);
}
console.log(`the sweep can hear: ${[...heard].join(', ')}\n`);

// Which example a test drove, from its name. The behavior tests name every
// per-example test with the two-digit id and the word violation or reference.
const pairs = new Map();
const unattributed = [];

for (const e of entries) {
  const path = e.file.split('\\').join('/');
  // Vitest reports the path relative to its root, so this must not anchor on
  // catalog/examples. It matched nothing when it did, and the sweep printed a
  // clean "pairs measured: 0" over forty files of real readings.
  const m = path.match(/(n-[^/]+)\/([^/]+)\/behavior\.test\.(ts|tsx)$/);
  if (!m) continue; // the canary and anything outside a pair
  const [, norm, framework] = m;
  const key = `${norm}|${framework}`;
  if (!pairs.has(key)) {
    pairs.set(key, { norm, framework, v: new Map(), r: new Map(), diagnostics: new Set(), skipped: 0 });
  }
  const p = pairs.get(key);

  const id = (e.test.match(/(?:^|\D)(\d{2})(?=\D|$)/) || [])[1];
  const kind = /\bviolation\b/i.test(e.test) ? 'v' : /\breference\b/i.test(e.test) ? 'r' : null;
  if (!id || !kind) {
    // A test that names no example - "ships exactly fourteen examples" and its
    // kind - drove nothing, so it is counted rather than silently dropped.
    p.skipped++;
    if (e.diagnostics.length) unattributed.push([norm, framework, e.test, e.diagnostics.length]);
    continue;
  }
  const spoke = e.diagnostics.length > 0;
  const bucket = p[kind];
  bucket.set(id, (bucket.get(id) ?? false) || spoke);
  for (const d of e.diagnostics) p.diagnostics.add(d.slice(0, 120));
}

// THE VERDICT IS TAKEN OVER THE SAMPLE (audit §217). This loop judged every
// example driven and required that count to equal N_EX, so from a3d8a8c, when
// each pair gained its two surplus examples, no pair could pass whatever it
// said — the error tools/check-examples.mjs had already been corrected for.
// The counts below are the sample's, which is what the classification record
// counted when sample and pair were the same fourteen; the surplus is reported
// beside them, and the per-example readings go into the JSON.
const rows = [];
let passing = 0;
for (const [, p] of [...pairs].sort()) {
  const v = runtimeVerdict({ v: p.v, r: p.r, nEx: N_EX });
  if (v.passes) passing++;
  rows.push({
    norm: p.norm,
    framework: p.framework,
    ...v,
    per_example: Object.fromEntries([...p.v.keys()].sort().map((id) => [id, { violation: p.v.get(id) === true, reference: p.r.get(id) === true }])),
    diagnostics_seen: [...p.diagnostics],
  });
}

const w = Math.max(...rows.map((r) => r.norm.length), 4);
console.log(`  ${'norm'.padEnd(w)}  ${'fw'.padEnd(8)} violations spoke  references spoke  route`);
for (const r of rows) {
  const v = `${r.violations_with_a_diagnostic} / ${r.violations_driven}`;
  const q = `${r.references_with_a_diagnostic} / ${r.references_driven}`;
  console.log(`  ${r.norm.padEnd(w)}  ${r.framework.padEnd(8)} ${v.padStart(16)}  ${q.padStart(16)}  ${r.passes ? 'PASSES' : 'silent'}`);
}

console.log(`\npairs measured: ${rows.length}   runtime route passes: ${passing}`);
if (unattributed.length) {
  console.log(`\ntests that said something but name no example (${unattributed.length}):`);
  for (const [norm, fw, test, n] of unattributed.slice(0, 20)) {
    console.log(`  ${norm}/${fw}: ${n} diagnostic(s) during "${test}"`);
  }
}

if (JSON_OUT) {
  writeFileSync(JSON_OUT, JSON.stringify({ n_ex: N_EX, canaries_heard: [...heard], pairs: rows, unattributed }, null, 2) + '\n');
  console.log(`\nwritten to ${JSON_OUT}`);
}

const shortDriven = rows.filter((r) => r.violations_driven !== N_EX && r.violations_driven !== 0);
if (shortDriven.length) {
  console.log(`\npairs where fewer than ${N_EX} violations could be attributed:`);
  for (const r of shortDriven) console.log(`  ${r.norm}/${r.framework}: ${r.violations_driven}`);
}

process.exit(0);
