#!/usr/bin/env node
// Render tools/score/publish.mjs's output as the version's publication document.
//
//   node tools/score/render-publication.mjs <publication.json> [--out publication.md]
//
// Every figure is the JSON's; nothing is computed here. A state is written as its
// name and its reason, never as a number (the user's decision of 2026-12-13).
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const LF = '\n';
const isState = (x) => x && typeof x === 'object' && typeof x.state === 'string';
const num = (x) => (typeof x === 'number' ? (Number.isInteger(x) ? String(x) : String(Number(x.toFixed(4)))) : x);
const esc = (s) => String(s).replace(/\|/g, '\\|');

/** One value as table text: a state, a value ± sd, or compact JSON. */
export function cell(v) {
  if (v === null || v === undefined) return '—';
  if (isState(v)) return `*${v.state}*: ${esc(v.reason)}`;
  if (typeof v !== 'object') return esc(num(v));
  if ('value' in v && Object.keys(v).every((k) => ['value', 'between_model_sd', 'k', 'n', 'note'].includes(k))) {
    const sd = v.between_model_sd !== undefined && v.between_model_sd !== null ? ` (sd ${num(v.between_model_sd)})` : '';
    const kn = v.n !== undefined ? ` [${v.k}/${v.n}]` : '';
    return esc(`${num(v.value)}${sd}${kn}`);
  }
  return esc(JSON.stringify(v, (k, x) => (typeof x === 'number' ? Number(num(x)) : x)));
}

/** A framework-keyed object as a table: one line per (framework, field path). */
function frameworkTable(obj, depth = 1) {
  const lines = ['| Framework | Field | Value |', '|---|---|---|'];
  const walk = (fw, prefix, v, d) => {
    if (v && typeof v === 'object' && !Array.isArray(v) && !isState(v) && !('value' in v) && d < depth + 2) {
      for (const [k, x] of Object.entries(v)) walk(fw, prefix ? `${prefix} › ${k}` : k, x, d + 1);
    } else lines.push(`| ${fw} | ${esc(prefix || '—')} | ${cell(v)} |`);
  };
  for (const [fw, v] of Object.entries(obj)) walk(fw, '', v, 0);
  return lines.join(LF);
}

export function render(pub) {
  const out = [];
  const p = pub.published;
  out.push(`# AOI ${pub.version} — publication`, '');
  out.push('Every value is a framework\'s mean over its framework × model points with the between-model sd beside it; single-model values are not published (§7.2). A quantity that is not a number at this version is written as a state with its reason.', '');
  out.push('## Version stamp (§7.2)', '', '```');
  for (const [fw, s] of Object.entries(pub.stamp.string_per_framework)) out.push(`${fw}: ${s}`);
  out.push('```', '', `Annex: ${pub.stamp.annex.digest_rule}.`, '');
  out.push(`- corpus = ${pub.stamp.annex.corpus.digest_of.join(', ')}`);
  out.push(`- mode = ${pub.stamp.annex.mode.digest_of.join('; ')}`);
  out.push(`- catalog framework versions: ${pub.stamp.annex.catalog.framework_versions.join(', ')}`, '');
  out.push('## Published values (§7.2)', '');
  out.push('| Framework | AOI-total (95% CI) | sd | AOI-core (95% CI) | sd | I | R | P | V | K | T | A | L | D |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const fw of p.order_by_aoi_total) {
    const f = p.frameworks[fw];
    const ax = (a) => (isState(f.axes[a]) ? `*${f.axes[a].state}*` : num(f.axes[a].value));
    out.push(`| ${fw} | ${num(f.aoi_total.value)} (${f.aoi_total.ci95?.map(num).join('–') ?? '—'}) | ${num(f.aoi_total.between_model_sd)} | ${num(f.aoi_core.value)} (${f.aoi_core.ci95?.map(num).join('–') ?? '—'}) | ${num(f.aoi_core.between_model_sd)} | ${['I', 'R', 'P', 'V', 'K', 'T', 'A', 'L', 'D'].map(ax).join(' | ')} |`);
  }
  out.push('', '| Framework | AOI(0) | AOI(8,000) | AOI(32,000) | B | F |', '|---|---|---|---|---|---|');
  for (const fw of p.order_by_aoi_total) {
    const f = p.frameworks[fw];
    out.push(`| ${fw} | ${Object.values(f.aoi_curve).map(num).join(' | ')} | ${num(f.deductions.B.value)} | ${num(f.deductions.F.value)} |`);
  }
  out.push('', `- ${p.primary_data}`, `- ${p.single_model_values}`, `- Runs: ${p.runs.scored}, ${p.runs.allocation}. Aborted: ${p.runs.aborted}. harness_fault: ${p.runs.harness_fault.total} (${p.runs.harness_fault.aborted} aborted, ${p.runs.harness_fault.green_after_the_verdict} green after the verdict).`);
  for (const d of p.runs.departures) out.push(`- Departure: ${d}`);
  for (const n of p.notes ?? []) out.push(`- Note: ${n}`);
  out.push('', '## Variance (§7.4)', '', `- Seed and paraphrase variance: ${cell(pub.variance.seed_and_paraphrase_variance)}`, '');
  out.push(frameworkTable(Object.fromEntries(Object.entries(pub.variance.frameworks).map(([fw, v]) => [fw, v.between_model_sd])), 0), '');
  out.push('## Auxiliary views (§7.5)', '');
  for (const r of pub.rows) {
    out.push(`### ${r.row} (L${r.line})`, '', `Grain: ${r.grain ?? '—'}.`, '');
    for (const x of r.readings ?? []) out.push(`- Reading: ${x}`);
    if (r.readings?.length) out.push('');
    const rest = Object.fromEntries(Object.entries(r).filter(([k]) => !['row', 'line', 'grain', 'readings', 'frameworks', 'tasks'].includes(k)));
    for (const [k, v] of Object.entries(rest)) out.push(`- ${k}: ${cell(v)}`);
    if (Object.keys(rest).length) out.push('');
    if (r.frameworks) out.push(frameworkTable(r.frameworks), '');
    if (r.tasks) out.push(frameworkTable(r.tasks), '');
  }
  out.push('## Comparability declaration (§7.6)', '');
  for (const s of pub.comparability.statements) out.push(`- **${s.what}**${s.detail ? ` — ${s.detail}` : ''}${s.row ? ` (${s.row})` : ''}${s.rows ? ` (${s.rows.join('; ')})` : ''}`);
  return out.join(LF) + LF;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const src = args[0];
  if (!src) { console.error('usage: node tools/score/render-publication.mjs <publication.json> [--out publication.md]'); process.exit(2); }
  const md = render(JSON.parse(readFileSync(src, 'utf8')));
  const i = args.indexOf('--out');
  if (i >= 0) writeFileSync(args[i + 1], md); else process.stdout.write(md);
}
