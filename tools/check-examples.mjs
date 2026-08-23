#!/usr/bin/env node
// Count what catalog/examples actually holds against what §5.2-I requires, and
// say what is missing.
//
// §5.2-I: both layers ship exactly N_ex violation examples per norm - exact and
// not a floor, because the all-flag rule certifies sensitivity through
// sens_min^N_ex. N_ex is 14 (§6.4). Admission needs one; the catalog needs all
// of them, and it needs them per (norm, framework) pair, because that is the
// grain §5.2-I classifies at.
//
//   node tools/check-examples.mjs [--n-ex 14]
//
// Exit status: 0 when every pair that has any examples has exactly N_ex,
// 1 when any is short or over, 2 on usage error.
//
// This tool was wrong until a second framework arrived, in two ways that both
// only showed up then: it matched only .tsx/.jsx/.ts/.js, so every Vue example
// counted as zero; and it compared the total against admitted x N_ex, a figure
// that silently assumed one framework and read "outstanding: 0" while eight
// pairs held nothing at all. The panel decides how many frameworks there are,
// so the requirement is read from catalog/panel.proposed.json rather than
// assumed here.

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const EXAMPLES = join(ROOT, 'catalog', 'examples');
const ADMISSION = join(ROOT, 'catalog', 'admission.json');
const PANEL = join(ROOT, 'catalog', 'panel.proposed.json');

const argv = process.argv.slice(2);
const nIdx = argv.indexOf('--n-ex');
const N_EX = nIdx === -1 ? 14 : Number(argv[nIdx + 1]);
if (!Number.isInteger(N_EX) || N_EX < 1) {
  console.error('--n-ex must be a positive integer (§6.4 registers it as 14)');
  process.exit(2);
}

const admission = JSON.parse(readFileSync(ADMISSION, 'utf8'));
const admitted = admission.candidates.filter((c) => c.status === 'admitted');

const panel = JSON.parse(readFileSync(PANEL, 'utf8'));
const panelFrameworks = (panel.proposed ?? []).map((f) => f.framework);
if (panelFrameworks.length === 0) {
  // Refuse to report a requirement of zero. Reading the panel and finding
  // nothing is how "examples present: 266 / 0, outstanding: 0" gets printed
  // over a catalog that is a third built.
  console.error(`no frameworks read from ${PANEL} — the requirement cannot be computed`);
  process.exit(2);
}

// A violation example is violation.<ext> or violation-NN.<ext>, in whichever
// language the framework is written in.
const IS_VIOLATION = /^violation(-\d+)?\.(tsx?|jsx?|vue|svelte|mjs)$/;

const dirs = (p) => (existsSync(p) ? readdirSync(p).filter((d) => statSync(join(p, d)).isDirectory()) : []);

let short = 0, over = 0, exact = 0, examples = 0;
const rows = [];
const built = new Set();

for (const c of admitted) {
  const normDir = join(EXAMPLES, c.id);
  if (!existsSync(normDir)) { rows.push([c.id, '-', 0, 'no directory']); short++; continue; }
  for (const fw of dirs(normDir)) {
    const fwDir = join(normDir, fw);
    const count = readdirSync(fwDir).filter((f) => IS_VIOLATION.test(f)).length;
    examples += count;
    built.add(`${c.id}|${fw}`);
    const state = count === N_EX ? 'exact' : count < N_EX ? `short by ${N_EX - count}` : `over by ${count - N_EX}`;
    if (count === N_EX) exact++; else if (count < N_EX) short++; else over++;
    rows.push([c.id, fw, count, state]);
  }
}

const w = Math.max(...rows.map((r) => r[0].length), 4);
for (const [id, fw, count, state] of rows) {
  console.log(`  ${id.padEnd(w)}  ${String(fw).padEnd(8)} ${String(count).padStart(3)} / ${N_EX}   ${state}`);
}

const pairsRequired = admitted.length * panelFrameworks.length;
const missingPairs = [];
for (const c of admitted) {
  for (const fw of panelFrameworks) {
    if (!built.has(`${c.id}|${fw}`)) missingPairs.push(`${c.id}/${fw}`);
  }
}

console.log(`\nadmitted norms: ${admitted.length}   panel frameworks: ${panelFrameworks.length} (${panelFrameworks.join(', ')})`);
console.log(`example sets exact: ${exact}, short: ${short}, over: ${over}`);
console.log(`pairs with examples: ${built.size} / ${pairsRequired}   examples present: ${examples} / ${pairsRequired * N_EX}`);
if (missingPairs.length) {
  console.log(`pairs not started: ${missingPairs.length}`);
  const byFw = new Map();
  for (const p of missingPairs) {
    const fw = p.split('/')[1];
    byFw.set(fw, (byFw.get(fw) || 0) + 1);
  }
  for (const [fw, n] of byFw) console.log(`  ${fw}: ${n} norm(s)`);
}

process.exit(short || over ? 1 : 0);
