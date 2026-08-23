#!/usr/bin/env node
// Count what catalog/examples actually holds against what §5.2-I requires, and
// say what is missing.
//
// §5.2-I: both layers ship exactly N_ex violation examples per norm - exact and
// not a floor, because the all-flag rule certifies sensitivity through
// sens_min^N_ex. N_ex is 14 (§6.4). Admission needs one; the catalog needs all
// of them, so the gap between the two is what this tool reports.
//
//   node tools/check-examples.mjs [--n-ex 14]
//
// Exit status: 0 when every admitted norm carries exactly N_ex examples per
// framework it is built in, 1 when any is short or over, 2 on usage error.

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const EXAMPLES = join(ROOT, 'catalog', 'examples');
const ADMISSION = join(ROOT, 'catalog', 'admission.json');

const argv = process.argv.slice(2);
const nIdx = argv.indexOf('--n-ex');
const N_EX = nIdx === -1 ? 14 : Number(argv[nIdx + 1]);
if (!Number.isInteger(N_EX) || N_EX < 1) {
  console.error('--n-ex must be a positive integer (§6.4 registers it as 14)');
  process.exit(2);
}

const admission = JSON.parse(readFileSync(ADMISSION, 'utf8'));
const admitted = admission.candidates.filter((c) => c.status === 'admitted');

const dirs = (p) => (existsSync(p) ? readdirSync(p).filter((d) => statSync(join(p, d)).isDirectory()) : []);

let short = 0, over = 0, exact = 0, examples = 0;
const rows = [];

for (const c of admitted) {
  const normDir = join(EXAMPLES, c.id);
  if (!existsSync(normDir)) { rows.push([c.id, '-', 0, 'no directory']); short++; continue; }
  for (const fw of dirs(normDir)) {
    const fwDir = join(normDir, fw);
    // A violation example is violation.tsx or violation-NN.tsx beside a test.
    const files = readdirSync(fwDir);
    const count = files.filter((f) => /^violation(-\d+)?\.[tj]sx?$/.test(f)).length;
    examples += count;
    const state = count === N_EX ? 'exact' : count < N_EX ? `short by ${N_EX - count}` : `over by ${count - N_EX}`;
    if (count === N_EX) exact++; else if (count < N_EX) short++; else over++;
    rows.push([c.id, fw, count, state]);
  }
}

const w = Math.max(...rows.map((r) => r[0].length), 4);
for (const [id, fw, count, state] of rows) {
  console.log(`  ${id.padEnd(w)}  ${String(fw).padEnd(8)} ${String(count).padStart(3)} / ${N_EX}   ${state}`);
}
console.log(`\nadmitted norms: ${admitted.length}   example sets exact: ${exact}, short: ${short}, over: ${over}`);
console.log(`violation examples present: ${examples}   required for a complete catalog: ${admitted.length * N_EX}`);
if (short || over) console.log(`outstanding: ${admitted.length * N_EX - examples}`);

process.exit(short || over ? 1 : 0);
