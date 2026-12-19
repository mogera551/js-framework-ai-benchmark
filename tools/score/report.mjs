#!/usr/bin/env node
// A Markdown rendering of score.mjs's JSON report: the published values per
// framework (with the between-model spread), the axis vector, and the things a
// reader needs to trust them — the point's own units against the allocation, the
// demotions, the gate shares, the B counts and the confidence intervals where they
// were computed. The numbers are the JSON's; this file only lays them out.
//
//   node tools/score/report.mjs <report.json> [--out report.md]
import { readFileSync, writeFileSync } from 'node:fs';
import { guardArgs } from '../lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--out'], positionals: 1 });

const args = process.argv.slice(2);
const src = args.find((a) => !a.startsWith('--'));
if (!src) { console.error('usage: node tools/score/report.mjs <report.json> [--out report.md]'); process.exit(2); }
const outIdx = args.indexOf('--out');
const r = JSON.parse(readFileSync(src, 'utf8'));
const fmt = (x, d = 2) => (x === null || x === undefined || Number.isNaN(x) ? '–' : x.toFixed(d));
const L = [];
L.push(`# AOI ${r.version} — Stage 5 scored output`);
L.push('');
if (r.admission && !r.admission.admitted) {
  L.push(`**Not admitted — a development pass.** Scoring would refuse these runs (${r.admission.problems.length} problem(s)); the first: ${r.admission.problems[0]?.why ?? ''}.`);
  L.push('');
}
L.push('## Per framework (the uniform mean over its points)');
L.push('');
L.push('| Framework | Points | AOI-total | AOI-core | sd total | sd core | I | R | P | V | K | T | A | L |');
L.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const f of [...r.frameworks].sort((a, b) => a.framework.localeCompare(b.framework))) {
  L.push(`| ${f.framework} | ${f.points.join(', ')} | ${fmt(f.total)} | ${fmt(f.core)} | ${fmt(f.between_model_sd_total)} | ${fmt(f.between_model_sd_core)} | ${fmt(f.axes.I)} | ${fmt(f.axes.R)} | ${fmt(f.axes.P)} | ${fmt(f.axes.V)} | ${fmt(f.axes.K)} | ${fmt(f.axes.T)} | ${fmt(f.axes.A)} | ${fmt(f.axes.L)} |`);
}
L.push('');
if (r.ci) {
  L.push('## Confidence intervals (decision 2-8)');
  L.push('');
  L.push(`Resamples ${r.ci.method.resamples}, seed ${r.ci.method.seed}; ${r.ci.method.unit}; ${r.ci.method.bounds}.`);
  L.push('');
  L.push('| Framework | AOI-total 95% | AOI-core 95% |');
  L.push('|---|---|---|');
  for (const f of r.ci.frameworks) L.push(`| ${f.framework} | ${fmt(f.ci.total?.lo)} – ${fmt(f.ci.total?.hi)} | ${fmt(f.ci.core?.lo)} – ${fmt(f.ci.core?.hi)} |`);
  L.push('');
}
L.push('## Per point');
L.push('');
for (const p of r.points) {
  const c = p.composites;
  L.push(`### ${p.framework} — ${p.model} (${p.runs} runs)`);
  L.push('');
  L.push(`Total ${fmt(c.total)}, core ${fmt(c.core)}${c.missing ? ` (missing: ${c.missing.join(', ')})` : ''}. Allocation: ${p.allocation.kind ?? `not matched (${p.allocation.missing.length} unit(s) short of both, ${p.allocation.unplanned.length} unplanned)`}. Demoted: ${p.demoted.join(', ')}.${p.trees_present ? '' : ' **Checkpoint trees are missing for some runs.**'}`);
  L.push('');
  L.push('| Axis | Value | | Axis | Value |');
  L.push('|---|---|---|---|---|');
  const a = p.axes;
  L.push(`| I | ${fmt(a.I.value)} | | V | ${fmt(a.V.value)} (StG ${fmt(a.V.StG?.points)}, EOR ${fmt(a.V.EOR?.points)}) |`);
  L.push(`| R | ${fmt(a.R.s_R)} | | K | ${fmt(a.K.value)} |`);
  L.push(`| P | ${fmt(a.P.value)} | | T | ${fmt(a.T.value)} |`);
  L.push(`| L | ${a.L.X ? 'demoted' : fmt(a.L.value)} (${a.L.state ?? ''}) | | A | ${fmt(a.A.value)} |`);
  L.push('');
  L.push(`B count ${fmt(p.bCount, 0)}, deduction ${fmt(c.B, 3)}; gates: boot share ${fmt(p.gates.boot_share, 3)}, core share ${fmt(p.gates.core_share, 3)}${p.caps.boot ? `, **boot cap ${p.caps.boot}**` : ''}${p.caps.core ? `, **core cap ${p.caps.core}**` : ''}.`);
  const norm = a.R;
  L.push(`R: m ${norm.m}, trapped share ${fmt(norm.trapped_share, 3)}, R ${fmt(norm.R, 3)}, R_effective ${fmt(norm.R_effective, 4)}${norm.untrapped.length ? `; untrapped: ${norm.untrapped.map((u) => `${u.task} (${u.norm}, no gold document)`).join('; ')}` : ''}.`);
  L.push('');
}
L.push('## Readings applied (registry)');
L.push('');
for (const [k, v] of Object.entries(r.readings)) L.push(`- **${k}** — ${v}`);
L.push('');
const text = L.join('\n');
if (outIdx >= 0) writeFileSync(args[outIdx + 1], text + '\n');
else console.log(text);
