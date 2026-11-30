#!/usr/bin/env node
// The self-test of tools/measure-gates.mjs's --frozen mode (audit §250).
//
//   node tools/test-measure-gates.mjs
//
// --frozen lays tools/scaffolds/<fw> instead of running the spec's scaffold
// command, and it must refuse the tree the harness would refuse: a file that
// moved, a digest that does not recompute, a frozen version that is not the
// panel's, a scaffold that is not there. Each refusal is checked here on a
// mutated copy (--scaffolds), and each must stop before npm is run at all, so
// the test costs no install. The whole path — install, baseline, the per-file
// and the joint pass — is exercised by the run itself (tools/measure-gate3.mjs)
// and its 85 records.

import { spawnSync } from 'node:child_process';
import { mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOOL = join(ROOT, 'tools', 'measure-gates.mjs');
const SPEC = join(ROOT, 'tools', 'gate-specs', 'react.json');
let ran = 0;
let failures = 0;
const check = (ok, why, detail) => {
  ran++;
  if (ok) console.log(`ok    ${why}`);
  else { failures++; console.log(`FAIL  ${why}${detail ? `\n      ${detail}` : ''}`); }
};

const work = mkdtempSync(join(tmpdir(), 'aoi-test-gates-'));
let seq = 0;
function copyScaffolds(mutate) {
  const d = join(work, `scaffolds-${seq++}`);
  cpSync(join(ROOT, 'tools', 'scaffolds', 'react'), join(d, 'react'), { recursive: true });
  mutate?.(join(d, 'react'));
  return d;
}
function run(scaffolds, extra = []) {
  const out = join(work, `out-${seq++}.json`);
  const r = spawnSync(process.execPath, [TOOL, SPEC, '--frozen', '--scaffolds', scaffolds, '--out', out, ...extra], { encoding: 'utf8', timeout: 120000 });
  const json = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null;
  return { status: r.status, stderr: r.stderr ?? '', json };
}
const noInstall = (j) => j && !j.steps?.install && !j.steps?.baseline;

{
  const d = copyScaffolds((dir) => {
    const p = join(dir, 'files', 'index.html');
    writeFileSync(p, readFileSync(p, 'utf8') + '<!-- one byte more -->');
  });
  const r = run(d);
  check(r.status === 1 && r.json?.verdict?.g1 === 'failed' && /does not match its record at index\.html/.test(r.json?.note ?? '') && noInstall(r.json),
    'a frozen file that moved is refused, named, and nothing is installed',
    JSON.stringify([r.status, r.json?.verdict, r.json?.note, Object.keys(r.json?.steps ?? {})]));
}
{
  const d = copyScaffolds((dir) => {
    const p = join(dir, 'scaffold.json');
    const rec = JSON.parse(readFileSync(p, 'utf8'));
    rec.digest = '0000000000000000';
    writeFileSync(p, JSON.stringify(rec));
  });
  const r = run(d);
  check(r.status === 1 && /digest is [0-9a-f]{16} and its record says 0000000000000000/.test(r.json?.note ?? '') && noInstall(r.json),
    'a digest that does not recompute from the files is refused',
    JSON.stringify([r.status, r.json?.note]));
}
{
  const d = copyScaffolds((dir) => {
    const p = join(dir, 'scaffold.json');
    const rec = JSON.parse(readFileSync(p, 'utf8'));
    rec.frozen_version = '19.3.0';
    writeFileSync(p, JSON.stringify(rec));
  });
  const r = run(d);
  check(r.status === 1 && /carries 19\.3\.0 and the panel freezes 19\.2\.8/.test(r.json?.note ?? '') && noInstall(r.json),
    'a frozen version that is not the panel\'s is refused — §12 pins the mode to the catalog\'s version',
    JSON.stringify([r.status, r.json?.note]));
}
{
  const d = join(work, 'empty');
  const r = run(d);
  check(r.status === 1 && /no frozen scaffold at/.test(r.json?.note ?? '') && noInstall(r.json),
    'a missing frozen scaffold is refused',
    JSON.stringify([r.status, r.json?.note]));
}
{
  // The refusal record says which mode it was in, so a reader of a red record
  // can tell a frozen tree that would not lay from a spec scaffold that failed.
  const d = copyScaffolds((dir) => rmSync(join(dir, 'files', 'index.html')));
  const r = run(d);
  check(r.json?.mode === 'frozen-scaffold' && r.json?.steps?.scaffold?.status === 'refused',
    'the record names its mode and the refused step',
    JSON.stringify([r.json?.mode, r.json?.steps?.scaffold]));
}

rmSync(work, { recursive: true, force: true });
console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
