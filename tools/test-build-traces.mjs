#!/usr/bin/env node
// The self-test of tools/build-traces.mjs — the generator of §6.4's synthetic
// sample, which had no control of its own (audit §174 counted it among the
// fourteen instruments that produce artifacts and are tested by nothing).
//
//   node tools/test-build-traces.mjs
//
// Three things a versioned, floor-checked generator has to be held to, each
// read off a build into a directory of its own:
//   - the 0.6 sample it rebuilds is the committed 0.6 sample, byte for byte —
//     the versioning did not move a trace 0.6's Stage 4 record was taken on;
//   - the 0.7 sample meets §6.4's floors, its key says so, and its traces are
//     0.7 traces with the registered knobs (validated by tools/validate-trace.mjs);
//   - a shape the floors refuse is refused, and NOTHING is written — a generator
//     that wrote first and checked after is one whose refusal leaves a sample
//     on disk for a check to read.

import { readFileSync, readdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { floorCounts } from './a-uniq-sample.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const BUILD = join(HERE, 'build-traces.mjs');
const VALIDATE = join(HERE, 'validate-trace.mjs');
const work = mkdtempSync(join(tmpdir(), 'aoi-build-traces-test-'));

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};
const build = (...extra) => spawnSync(process.execPath, [BUILD, ...extra], { encoding: 'utf8' });

// ---- the 0.6 sample is still the 0.6 sample ------------------------------------------
{
  const out = join(work, 's06'), key = join(work, 'key06.json');
  const r = build('--version', '0.6', '--out', out, '--key', key);
  check(r.status === 0, 'the 0.6 sample builds', `exit ${r.status}\n${r.stderr}`);
  const committed = join(ROOT, 'traces', 'synthetic');
  const ids = existsSync(committed) ? readdirSync(committed).filter((f) => f.endsWith('.json')).sort() : [];
  let same = 0, differ = [];
  for (const f of ids) {
    if (existsSync(join(out, f)) && readFileSync(join(out, f), 'utf8') === readFileSync(join(committed, f), 'utf8')) same++;
    else differ.push(f);
  }
  check(ids.length === 400 && same === 400,
    `the rebuilt 0.6 sample is the committed one, byte for byte, all ${same} of ${ids.length}`,
    `${same} of ${ids.length} identical; first differences: ${differ.slice(0, 3).join(', ')}`);
  const k = JSON.parse(readFileSync(key, 'utf8'));
  check(k.schema === 'aoi-traces-key/0.6' && k.seed === 'aoi-traces/0.6' && k.draw === 1 && k.floors === null,
    'the 0.6 key names its version and seed, and registers no floor (the floors are 0.7\'s)',
    `key: schema ${k.schema}, seed ${k.seed}, draw ${k.draw}, floors ${JSON.stringify(k.floors)}`);
}

// ---- the 0.7 sample meets the floors and is made of 0.7 traces -----------------------
{
  const out = join(work, 's07'), key = join(work, 'key07.json');
  const r = build('--version', '0.7', '--out', out, '--key', key);
  check(r.status === 0, 'the 0.7 sample builds at draw 1', `exit ${r.status}\n${r.stderr}`);
  const k = JSON.parse(readFileSync(key, 'utf8'));
  const need = floorCounts(k.n);
  const counts = {};
  for (const t of k.traces) for (const [c, on] of Object.entries(t.confounders)) if (on) counts[c] = (counts[c] ?? 0) + 1;
  check(Object.entries(need).every(([c, min]) => (counts[c] ?? 0) >= min),
    `the sample meets §6.4's floors, recounted from the key: ${JSON.stringify(counts)} against ${JSON.stringify(need)}`,
    `under a floor: ${JSON.stringify(counts)} against ${JSON.stringify(need)}`);
  check(JSON.stringify(k.confounder_counts) === JSON.stringify(counts) && JSON.stringify(k.floors) === JSON.stringify(need),
    'the key\'s own counts and floors agree with the recount',
    `key says ${JSON.stringify(k.confounder_counts)} / ${JSON.stringify(k.floors)}`);
  check(k.schema === 'aoi-traces-key/0.7' && k.seed === 'aoi-traces/0.7' && k.draw === 1,
    'the 0.7 key names its version, seed and draw', `key: ${k.schema} ${k.seed} draw ${k.draw}`);
  const one = JSON.parse(readFileSync(join(out, `${k.traces[0].id}.json`), 'utf8'));
  check(one.schema === 'aoi-trace/0.7' && one.run.index_version === '0.7' && one.run.knobs?.n_sub === 10 && one.run.knobs?.run_limit?.tool_calls === 600,
    'a 0.7 synthetic trace names 0.7 and carries §6.4\'s registered knobs',
    `schema ${one.schema}, knobs ${JSON.stringify(one.run.knobs)}`);
  const v = spawnSync(process.execPath, [VALIDATE, ...readdirSync(out).slice(0, 40).map((f) => join(out, f))], { encoding: 'utf8' });
  check(v.status === 0, 'the first forty 0.7 traces validate against the version they name', `validator exit ${v.status}\n${(v.stdout + v.stderr).split('\n').slice(0, 6).join('\n')}`);
}

// ---- a shape the floors refuse is refused, and nothing is written --------------------
{
  const out = join(work, 'refused'), key = join(work, 'refused-key.json');
  const r = build('--version', '0.7', '--shape', 'missing_accept=0', '--out', out, '--key', key);
  check(r.status === 1 && /REFUSED/.test(r.stderr) && /missing_accept: 0 of 400 is under the floor of 28/.test(r.stderr),
    'a sample under the missing_accept floor is refused, naming the shortfall',
    `exit ${r.status}\n${r.stderr.split('\n').slice(0, 4).join('\n')}`);
  check(!existsSync(out) && !existsSync(key), 'and nothing was written', `written: ${[out, key].filter(existsSync).join(', ')}`);
  check(/--draw 2/.test(r.stderr), 'the refusal names the next draw, which is how §6.4 (iii) is executed', 'no next draw named');
  const r2 = build('--version', '0.7', '--shape', 'regression_alongside_failure=0', '--out', out, '--key', key);
  check(r2.status === 1 && /regressed_and_failed: 0 of 400 is under the floor of 12/.test(r2.stderr) && !existsSync(out),
    'the other floor refuses on its own, with nothing written', `exit ${r2.status}\n${r2.stderr.split('\n').slice(0, 3).join('\n')}`);
}

// ---- a second draw is a different sample with the same shape ------------------------
{
  const out = join(work, 'draw2'), key = join(work, 'key-draw2.json');
  const r = build('--version', '0.7', '--draw', '2', '--out', out, '--key', key);
  const k = r.status === 0 ? JSON.parse(readFileSync(key, 'utf8')) : null;
  const first = JSON.parse(readFileSync(join(work, 'key07.json'), 'utf8'));
  check(k && k.seed === 'aoi-traces/0.7#2' && k.draw === 2 && JSON.stringify(k.shape) === JSON.stringify(first.shape),
    'draw 2 names its seed and draw and keeps the shape', k ? `seed ${k.seed}, draw ${k.draw}` : `exit ${r.status}: ${r.stderr.split('\n')[0]}`);
  check(k && k.traces.some((t, i) => t.planted !== first.traces[i].planted),
    'and it is a different draw', 'draw 2 planted the same stages as draw 1 in every trace');
}

try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ }
console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
