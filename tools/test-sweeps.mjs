#!/usr/bin/env node
// Self-test for tools/check-sweeps.mjs.
//
//   node tools/test-sweeps.mjs
//
// The specification must pass as it stands — which at this revision means every
// alternative returning its declared figure — and each mutation below must be
// caught. A sweep checker that cannot fail is the hand-run sweep it replaced,
// with a tool's face on.

import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const CHECK = join(HERE, 'check-sweeps.mjs');
const SPEC = join(HERE, '..', 'docs', 'AOI-spec-0.7.md');
const work = mkdtempSync(join(tmpdir(), 'aoi-sweeps-test-'));

const CR = String.fromCharCode(13), LF = String.fromCharCode(10);
const base = readFileSync(SPEC, 'utf8').split(CR + LF).join(LF);
const run = (f) => spawnSync(process.execPath, [CHECK, f], { encoding: 'utf8' });

const mutations = [
  [
    'a declared figure moved away from what the expression returns',
    (s) => s.replace('P1 returns 69', 'P1 returns 68'),
  ],
  [
    'text added that the expression returns and the declaration does not count',
    // (P2) is `(above|below)\s+rather than` and returns exactly one. A second
    // instance has to be caught, and this is the smallest edit that makes one.
    (s) => s + LF + LF + 'A sentence written below rather than beside it.' + LF,
  ],
  [
    'an expression declared and no longer registered',
    (s) => s.replace(/\*\*\(P4\)\*\*\s*(?:[—–-]\s*)?`[^`]+`/, '**(P4)** (the expression was removed by this mutation)'),
  ],
  [
    'an expression whose source no longer parses',
    (s) => s.replace(/(\*\*\(P2\)\*\*\s*(?:[—–-]\s*)?`)([^`]+)(`)/, '$1(above|below$3'),
  ],
];

let failures = 0;
// Counted rather than computed. The total here was an arithmetic expression
// over the mutation list, which is right until a check is added outside the
// loop and then is quietly wrong — tools/test-tasks.mjs printed 36 through a
// run of 37 that way. Every check below prints one line beginning "ok" or
// "FAIL", so the wrapper counts checks by counting those.
let ran = 0;
{
  const printed = console.log;
  console.log = (...a) => {
    if (/^(ok|FAIL)\b/.test(String(a[0]))) ran++;
    printed(...a);
  };
}


{
  const f = join(work, 'base.md');
  writeFileSync(f, base);
  const r = run(f);
  if (r.status === 0) console.log('ok    the specification passes as it stands');
  else { console.log('FAIL  the specification does not pass as it stands'); console.log(r.stdout); failures++; }
}

for (const [name, mutate] of mutations) {
  const f = join(work, name.replace(/[^a-z]+/gi, '-') + '.md');
  writeFileSync(f, mutate(base));
  const r = run(f);
  if (r.status === 1) console.log(`ok    caught — ${name}`);
  else { console.log(`FAIL  not caught (status ${r.status}) — ${name}`); failures++; }
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
