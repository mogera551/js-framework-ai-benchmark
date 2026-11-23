#!/usr/bin/env node
// The self-test of tools/measure-weights.mjs.
//
//   node tools/test-measure-weights.mjs
//
// The figures §7.5's effective-weight row works by hand are the controls: a
// tool that reproduces 8.51, 10.39, 11.05, 15.05, 23.58, 11.99 and u = 6.13 from
// the configurations that row names is computing the table that row defines.
// Then the rules §7.1 adds — a view that loses every cell leaves its axis, an
// axis that loses every view is reported — and §7.2's demotion factor.

import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOOL = join(ROOT, 'tools', 'measure-weights.mjs');
const work = mkdtempSync(join(tmpdir(), 'aoi-weights-'));
let seq = 0;
let ran = 0;
let failures = 0;
const check = (ok, why, detail) => {
  ran++;
  if (ok) console.log(`ok    ${why}`);
  else { failures++; console.log(`FAIL  ${why}${detail ? `\n      ${detail}` : ''}`); }
};
const near = (a, b, tol = 0.006) => typeof a === 'number' && Math.abs(a - b) <= tol;

const PANEL = ['react', 'vue'];
const selection = (levelsPerNorm) => {
  const p = join(work, `selection-${seq++}.json`);
  const sel = levelsPerNorm.flatMap((levels, j) => levels.map((level) => ({ norm: `n-${j}`, level })));
  writeFileSync(p, JSON.stringify({ selected_at_utc: 'stand-in', by_framework: Object.fromEntries(PANEL.map((fw) => [fw, { selection: sel }])) }));
  return p;
};
const FULL_ROW = selection([['L1'], ['L2'], ['L3'], ['L4']]);
const run = (exclusions, sel = FULL_ROW) => {
  const out = join(work, `w-${seq++}.json`);
  const r = spawnSync(process.execPath, [TOOL, '--exclusions', exclusions.join(';'), '--selection', sel, '--out', out], { encoding: 'utf8' });
  let json = null;
  try { json = JSON.parse(readFileSync(out, 'utf8')); } catch { /* none */ }
  return { status: r.status, stdout: r.stdout, stderr: r.stderr, json };
};
const row = (j, reading, cell, fw = 'react') => j?.readings?.[reading]?.per_framework.find((x) => x.framework === fw)?.rows.find((r) => r.cell === cell);
const fwr = (j, reading, fw = 'react') => j?.readings?.[reading]?.per_framework.find((x) => x.framework === fw);

// ---- §7.5's worked figures, on the nominal reading (X = ∅) -------------------------
{
  const j = run([]).json;
  check(j && near(fwr(j, 'nominal').u, 6.13) && near(row(j, 'nominal', 'Repair L2').bound, 12.26),
    'u = 98.08/16 = 6.13 and a one-task bound e_cap·u = 12.26', JSON.stringify([fwr(j, 'nominal')?.u, row(j, 'nominal', 'Repair L2')?.bound]));
  check(j && near(row(j, 'nominal', 'Generation L1').bound, 24.52), 'a two-task cell: e_cap·2·u = 24.52, not e_cap²·u', JSON.stringify(row(j, 'nominal', 'Generation L1')));
  check(j && near(row(j, 'nominal', 'Modification L3').total, 8.51),
    'Modification L3 with no exclusion of K\'s context side: 2.5 + 1.875 + 3.75 + 5/13 = 8.51', JSON.stringify(row(j, 'nominal', 'Modification L3')));
}
{
  const j = run(['K_ctx × Comprehension L2 (c2)', 'K_ctx × Comprehension L3 (c2)']).json;
  check(j && near(row(j, 'nominal', 'Modification L3').total, 10.39),
    'K\'s context side excluded at Comprehension: 2.5 + 3.75 + 3.75 + 0.385 = 10.39', JSON.stringify(row(j, 'nominal', 'Modification L3')));
  check(j && row(j, 'nominal', 'Comprehension L2').total === 0, 'the Comprehension cells then carry nothing (A is off them structurally)', JSON.stringify(row(j, 'nominal', 'Comprehension L2')));
}
{
  const j = run(['D × Generation L1 (c0+c2)']).json;
  const g = row(j, 'nominal', 'Generation L2');
  check(g && near(g.total, 11.05) && near(g.ratio, 1.80, 0.01),
    'Generation L1 out of D\'s pool, D split evenly: 10/3 + 10/3 + w_D/2 + 5/13 = 11.05, 1.80 times its share', JSON.stringify(g));
  check(g && near(g.total_all_greens_here, 15.05) && g.breach_all_greens_here === true && g.class === 'per-framework',
    '... and every green in the cell: 15.05, 2.46 times — a breach, and a per-framework one', JSON.stringify(g));
}
{
  const j = run([], selection([['L1']])).json;
  const t = row(j, 'nominal', 'Trap L1');
  check(t && near(t.total, 23.58) && t.breach && t.class === 'per-framework',
    'a silent set that fills one trap cell with one norm: 23.08 + 5/10 = 23.58 against 12.26 — a per-framework breach', JSON.stringify(t));
}
{
  const j = run([], selection([['L1'], ['L1']])).json;
  const t = row(j, 'nominal', 'Trap L1');
  check(t && near(t.total, 23.58) && near(t.bound, 24.52) && !t.breach,
    'two norms at one level: a two-task cell, bound 24.52, no breach', JSON.stringify(t));
}
{
  const j = run([], selection([['L1'], ['L2']])).json;
  const t = row(j, 'nominal', 'Trap L1');
  check(t && near(t.total, 11.99) && !t.breach, 'two trap cells: 11.54 + 5/11 = 11.99, under 12.26', JSON.stringify(t));
}
{
  // A norm anchoring three levels puts 1/3m on each; one anchoring one level a full 1/m.
  const j = run([], selection([['L1', 'L2', 'L3'], ['L4']])).json;
  const t1 = row(j, 'nominal', 'Trap L1');
  const t4 = row(j, 'nominal', 'Trap L4');
  check(t1 && t4 && near(t1.parts.R, 23.0769 / 6, 0.002) && near(t4.parts.R, 23.0769 / 2, 0.002),
    'R\'s share is Σ (1/m)(1/L_j): 1/6 of R on each level a three-level norm anchors, 1/2 on the single-level norm\'s', JSON.stringify([t1?.parts, t4?.parts]));
}

// ---- §7.1's rules on what an exclusion leaves -----------------------------------------
{
  const j = run(['V_reg × Modification L3 (c2)', 'V_reg × Modification L4 (c2)']).json;
  const views = fwr(j, 'nominal')?.views?.V;
  check(views && !views.reg && near(views.StG.weight, 2 / 3) && near(views.EOR.weight, 1 / 3),
    'a view with every cell excluded leaves its axis: V\'s regression view goes, StG and EOR renormalize to 2/3 and 1/3', JSON.stringify(views));
  check(j && near(row(j, 'nominal', 'Repair L2').parts.V, 10), 'so V\'s whole 20 lands on the two Repair cells', JSON.stringify(row(j, 'nominal', 'Repair L2')));
}
{
  const j = run(['K_ctx × Comprehension L2 (c2)', 'K_ctx × Comprehension L3 (c2)', 'K_ctx × Modification L3 (c2)', 'K_ctx × Modification L4 (c2)']).json;
  check(j && near(row(j, 'nominal', 'Modification L3').parts.K, 7.5) && near(fwr(j, 'nominal').views.K.touch.weight, 1),
    'K\'s context side excluded everywhere: the touch side is K, 15 over the two Modification cells', JSON.stringify(row(j, 'nominal', 'Modification L3')));
}
{
  const j = run(['K_ctx × Comprehension L2 (c2)', 'K_ctx × Comprehension L3 (c2)', 'K_ctx × Modification L3 (c2)', 'K_ctx × Modification L4 (c2)', 'K_touch × Modification L3 (c2)', 'K_touch × Modification L4 (c2)']).json;
  check(j && j.verdict.state === 'axis-lost' && /every view of K/.test(j.verdict.why),
    'every view of an axis excluded: reported as the version not publishable with the axis as it stands, not resolved here', JSON.stringify(j?.verdict));
}
{
  const j = run(['A × Modification L3 (c2)', 'A × Modification L4 (c2)']).json;
  check(j && near(row(j, 'nominal', 'Repair L2').parts.A, 5 / 11) && row(j, 'nominal', 'Modification L3').parts.A === undefined,
    'A loses two cells: 5/11 on each of the eleven it keeps', JSON.stringify(row(j, 'nominal', 'Repair L2')));
}
{
  const j = run(['P × Generation L1 (c0)']).json;
  check(j && near(row(j, 'nominal', 'Generation L2').parts.P, 5) && row(j, 'nominal', 'Generation L1').parts.P === undefined,
    'P loses Generation L1: 10 over the two cells it keeps', JSON.stringify(row(j, 'nominal', 'Generation L2')));
}

// ---- §7.2's demotion factor, and the version's X read from the manifests ---------------
{
  const j = run([]).json;
  check(j && j.d_demoted.demoted === true && j.readings.version.X.join() === 'D' && j.d_demoted.manifests.length === 10,
    'every pool task with a pair set (10) registers the no-validated-out-of-class branch, so the version\'s X is {D}', JSON.stringify(j?.d_demoted?.manifests?.filter((m) => !m.demotes_D)));
  const x = fwr(j, 'version');
  check(x && near(x.pi, 100 / 92, 0.0001) && near(row(j, 'version', 'Repair L2').parts.V, 10 * 100 / 92 * 0.75, 0.01),
    'with D in X, π = 100/92 and every other axis carries π times its weight', JSON.stringify([x?.pi, row(j, 'version', 'Repair L2')?.parts]));
  check(x && near(x.u, (98.0769 - 8) * (100 / 92) / 16, 0.002), 'u is taken on the same weights E is: (98.08 − 8)·π / 16', JSON.stringify(x?.u));
  check(j && row(j, 'version', 'Generation L2').class === 'weights-alone' && row(j, 'version', 'Generation L2').D_even === undefined,
    'with D in X, no D term lands on a Generation cell, which is then weights-alone', JSON.stringify(row(j, 'version', 'Generation L2')));
}

// ---- the verdict fires on a breach the weights alone make --------------------------------
{
  // V's three views pushed onto one Repair cell: 20 + 5/13 there, against 12.26.
  const j = run(['V_reg × Modification L3 (c2)', 'V_reg × Modification L4 (c2)', 'V_StG × Repair L3 (c2)', 'V_EOR × Repair L3 (c2)']).json;
  const r = row(j, 'version', 'Repair L2');
  check(j && j.verdict.state === 'breach-by-weights' && r.breach && r.class === 'weights-alone'
      && j.readings.version.weights_alone.breaches.some((b) => b.cell === 'Repair L2'),
    'a cell over its bound on the weights alone turns the verdict to breach-by-weights and is named', JSON.stringify([j?.verdict, r]));
}

// ---- refusals -----------------------------------------------------------------------------
{
  const r = run(['Q_x × Generation L1 (c2)']);
  check(r.status === 2 && /does not model/.test(r.stderr), 'an exclusion on a view the tool does not model is refused', r.stderr);
  const r2 = run(['not a label']);
  check(r2.status === 2 && /cannot read/.test(r2.stderr), 'a label it cannot parse is refused', r2.stderr);
}

rmSync(work, { recursive: true, force: true });
console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
