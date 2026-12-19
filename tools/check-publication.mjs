#!/usr/bin/env node
// Re-derive the first measurement's publication from its traces and compare it
// with the published files byte for byte (issue #20, audit §290).
//
//   node tools/check-publication.mjs [--keep]
//
// It runs what audit §270 ran to publish AOI@2026-12, into a temporary directory:
//
//   node tools/score/score.mjs --dir stage5-0.9-claude-sonnet-5-5 --dir stage5-0.9-claude-opus-5-5 --out score.json
//   node tools/score/publish.mjs --score score.json --dir … --dir … --out publication.json
//   node tools/score/render-publication.mjs publication.json --out publication.md
//
// and compares publication.json with corpus/publication-0.9.json and
// publication.md with docs/AOI-0.9-publication.md. Audit §285 did this by hand
// once and found both byte-identical; 1.0 moved no published value (§14-2).
//
// WHY IT IS A CHECK. 1.1 changes the scorer and the tools it imports. Until a
// change is meant to move the scorer, the report on the 5,600 runs stays the
// published one, and this is what says so. A change that is meant to move it
// makes this fail, and the change is recorded with what it moved; 1.0's values
// stay re-derivable at commit 66eddafaebba from the publication set (audit §288).
//
// It needs the Stage 5 traces under traces/runs, which are not committed (the
// publication set holds them), and takes a few minutes. Nothing under the
// repository is written: the outputs go to the temporary directory, which is
// removed unless --keep is given.
//
// Exit status: 0 when both files are identical, 1 when either differs or a step
// fails, 2 on usage error.
import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { boolean: ['--keep'] });
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['stage5-0.9-claude-sonnet-5-5', 'stage5-0.9-claude-opus-5-5'];
const PUBLISHED = [
  ['publication.json', 'corpus/publication-0.9.json'],
  ['publication.md', 'docs/AOI-0.9-publication.md'],
];

for (const d of DIRS) {
  if (!existsSync(join(ROOT, 'traces', 'runs', d))) {
    console.error(`traces/runs/${d} is not here: the first measurement's traces are in the publication set (aoi-1.0/traces/runs)`);
    process.exit(1);
  }
}

const work = mkdtempSync(join(tmpdir(), 'aoi-check-publication-'));
const dirArgs = DIRS.flatMap((d) => ['--dir', d]);
const steps = [
  ['score', ['tools/score/score.mjs', ...dirArgs, '--out', join(work, 'score.json')]],
  ['publish', ['tools/score/publish.mjs', '--score', join(work, 'score.json'), ...dirArgs, '--out', join(work, 'publication.json')]],
  ['render', ['tools/score/render-publication.mjs', join(work, 'publication.json'), '--out', join(work, 'publication.md')]],
];

let failed = false;
for (const [name, argv] of steps) {
  const s = Date.now();
  const r = spawnSync(process.execPath, argv, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) {
    console.error(`FAIL  ${name} ended with ${r.status ?? r.signal}\n${(r.stderr || r.stdout).slice(-4000)}`);
    failed = true;
    break;
  }
  console.log(`ok    ${name} (${((Date.now() - s) / 1000).toFixed(0)}s)`);
}

if (!failed) {
  const sha = (b) => createHash('sha256').update(b).digest('hex');
  for (const [made, published] of PUBLISHED) {
    const a = readFileSync(join(work, made));
    const b = readFileSync(join(ROOT, ...published.split('/')));
    if (a.equals(b)) console.log(`ok    ${published} re-derived byte for byte (sha256 ${sha(a).slice(0, 16)})`);
    else {
      failed = true;
      console.log(`FAIL  ${published} differs: published ${sha(b).slice(0, 16)}, re-derived ${sha(a).slice(0, 16)}`);
      const la = a.toString('utf8').split('\n');
      const lb = b.toString('utf8').split('\n');
      const at = la.findIndex((l, i) => l !== lb[i]);
      console.log(`      first difference at line ${at + 1}:\n      published:  ${(lb[at] ?? '(end)').slice(0, 200)}\n      re-derived: ${(la[at] ?? '(end)').slice(0, 200)}`);
    }
  }
}

if (process.argv.includes('--keep')) console.log(`outputs kept in ${work}`);
else rmSync(work, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
