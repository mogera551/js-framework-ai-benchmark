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
import { guardArgs } from '../lib/cli.mjs';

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
  out.push(`- catalog framework versions: ${pub.stamp.annex.catalog.framework_versions.join(', ')}`);
  const s5 = pub.stamp.annex.registry_stage5;
  if (s5 && !isState(s5)) out.push(`- registry, Stage 5 extension = ${s5.object}, extending ${s5.extends}: ${stage5Values(s5.values)} — ${s5.reading}`);
  else if (s5) out.push(`- registry, Stage 5 extension: ${cell(s5)}`);
  out.push('');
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
  if (pub.stage_5) out.push('', ...renderStage5(pub.stage_5));
  if (pub.publication_set) out.push('', ...renderPublicationSet(pub.publication_set));
  return out.join(LF) + LF;
}

/** §2.4's publication set: what is published, withheld and carried by reference (audit §272). */
function renderPublicationSet(s) {
  const t = s.traces;
  const out = ['## Publication set (§2.4)', ''];
  out.push(`- Traces: ${t.published} published, ${t.withheld} withheld — ${t.rule}.`);
  for (const [m, x] of Object.entries(t.per_model)) out.push(`  - ${m}: ${x.public} public, ${x.held_out} held-out`);
  out.push(`- Withheld traces: ${t.withheld_carried_as}.`, `- Submitted trees: ${t.submitted_trees}.`, `- Checkpoint trees: ${t.checkpoint_trees}.`);
  out.push('', '### What the set re-derives', '', `- Published values: ${s.re_derivability.published_values}.`, `- Run headers: ${s.re_derivability.header_label}.`);
  out.push('', '### Withheld members (§9-4)', '', '| Member | Carried by |', '|---|---|');
  for (const w of s.withheld_members) out.push(`| ${esc(w.member)} | ${esc(w.carried_by)} |`);
  const c = s.sealed_corpus;
  out.push('', '### The sealed corpus', '', `- Published as ${c.published_as}.`, `- Licences the pinned documentation sources state, one count per pinned version: ${Object.entries(c.licences_per_pinned_source).map(([l, n]) => `${l} ${n}`).join(', ')}.`, `- Departure: ${c.departure}.`);
  out.push('', `- Set aside: ${s.set_aside}.`);
  for (const n of s.not_published) out.push(`- Not published: ${n}.`);
  return out;
}

/** B's knots and F's slope as the frozen extension holds them. */
function stage5Values(v) {
  const b = typeof v.B?.lower_knot === 'number' ? `B's knots ${num(v.B.lower_knot)} / ${num(v.B.upper_knot)} ${v.B.unit}` : `B: ${v.B?.state}`;
  return `${b}; F's slope ${v.F?.slope ?? v.F?.state}`;
}

const testCell = (t) => esc(`${t.state} (ŝ ${num(t.s_hat)}, U ${num(t.U)}, median ${num(t.median)})`);

/** §12 Stage 5's items, as the frozen record holds them. */
function renderStage5(s) {
  if (isState(s)) return ['## Stage 5 record (§12)', '', cell(s)];
  const out = ['## Stage 5 record (§12)', ''];
  out.push(`Read from ${s.record} (sha256 ${s.record_sha256}), the record of the items ${s.spec_site} lists; the two registry values in it are frozen in ${s.registry_stage5.object} (${s.registry_stage5.path}), extending ${s.registry_stage5.extends}, the registry the ${num(s.panel.runs)} runs stamped.`, '');
  const c = s.cross_fw_registry;
  out.push('### Cross-FW registry parameters', '', '| Parameter | Value | Reading |', '|---|---|---|');
  const b = c.b_knots;
  out.push(`| B's absolute knots | ${typeof b.lower_knot === 'number' ? `${num(b.lower_knot)} / ${num(b.upper_knot)} tokens` : esc(b.state)} | ${esc([b.rule, b.population, b.panel, b.anchoring].filter(Boolean).join('; '))} |`);
  out.push(`| F's slope | ${esc(c.f_slope.state)} | ${esc([c.f_slope.why, c.f_slope.named_panels, c.f_slope.consequence].join('; '))} |`);
  const v = c.saturation.verdict;
  out.push(`| Cross-FW saturation | removed from the P_L1 pool: ${v.excluded_from_the_pool.length ? esc(v.excluded_from_the_pool.join(', ')) : 'none'}; decided on no evidence: ${esc(v.tasks_with_an_empty_coverage_complete_set.join(', ') || 'none')} | ${esc(`${c.saturation.reading}; θ_sat ${c.saturation.theta_sat}; ${v.note}`)} |`);
  out.push(`| R's merge configuration | ${esc(c.r_merge_configuration.configuration)} | ${esc(c.r_merge_configuration.reading)} |`, '');
  if (Array.isArray(b.counts)) {
    out.push('| Framework | B count (mean over its points) |', '|---|---|');
    for (const x of b.counts) out.push(`| ${x.framework} | ${num(x.count)} |`);
    out.push('');
  }
  const L = c.s50_curve_levels;
  const taus = Object.values(L.levels)[0].map((x) => x.tau);
  out.push(`The cross-FW AOI(τ) curve levels S₅₀ (${L.s50}) is read against — ${L.reading}.`, '');
  out.push(`| Framework | ${taus.map((t) => `AOI(${t.toLocaleString('en-US')})`).join(' | ')} |`, `|---|${taus.map(() => '---').join('|')}|`);
  for (const [fw, xs] of Object.entries(L.levels)) out.push(`| ${fw} | ${xs.map((x) => `${num(x.aoi)} (sd ${num(x.between_model_sd)})`).join(' | ')} |`);
  out.push('');
  const e = s.exclusion_set;
  const models = Object.keys(e.tested[0]?.per_model ?? {});
  out.push('### The Stage 4 exclusion set against the panel', '', `${e.item}. The test is §7.1's (d_min ${e.registered.d_min}, d_near ${e.registered.d_near}), at ${e.excluded_at}.`, '');
  for (const g of e.grains) out.push(`- Grain: ${g}`);
  out.push(`- D: ${cell(e.d_pairs)}`);
  out.push(`- Tested at Stage 4: ${e.summary.tested_pairs} pairs, ${e.summary.agree_at_every_grain} agreeing at every grain; disagreeing: ${e.summary.disagree.length ? e.summary.disagree.map((d) => `${d.view} × ${d.cell} (${d.condition}), kept at Stage 4`).join('; ') : 'none'}; under-powered: ${e.summary.under_powered.length ? e.summary.under_powered.join('; ') : 'none'}`);
  out.push(`- Not tested at Stage 4: ${e.summary.untested_pairs} pairs, of which the test would exclude ${e.summary.untested_the_test_would_exclude.length} at one grain or more; they keep their weight (§13-10)`, '');
  out.push(`| View | Cell | Condition | Stage 4 | ${models.join(' | ')} | Framework means | Agrees |`, `|---|---|---|---|${models.map(() => '---').join('|')}|---|---|`);
  for (const r of e.tested) {
    const ag = Object.entries(r.agrees).map(([k, x]) => `${k}: ${x === null ? 'under-powered' : x ? 'yes' : 'no'}`).join('; ');
    out.push(`| ${r.view} | ${r.cell} | ${r.condition} | ${r.stage_4} | ${models.map((m) => testCell(r.per_model[m].test)).join(' | ')} | ${testCell(r.framework_means.test)} | ${esc(ag)} |`);
  }
  out.push('', `| View | Cell | Condition | ${models.join(' | ')} | Framework means |`, `|---|---|---|${models.map(() => '---').join('|')}|---|`);
  for (const r of e.untested) out.push(`| ${r.view} | ${r.cell} | ${r.condition} | ${models.map((m) => testCell(r.per_model[m].test)).join(' | ')} | ${testCell(r.framework_means.test)} |`);
  out.push('');
  const w = s.view_weights;
  out.push('### The view weights against the panel', '', `${w.item}. The registered view weights stand (${w.weights_at}); the largest effective-weight ratio to the uniform share is ${num(w.largest_ratio_to_uniform_share)} against e_cap ${w.e_cap}. ${w.reading}.`, '');
  if (w.cells_past_e_cap.length) {
    out.push('| Framework | Cell | Ratio to the uniform share | Points past e_cap | Class |', '|---|---|---|---|---|');
    for (const x of w.cells_past_e_cap) out.push(`| ${x.framework} | ${x.cell} | ${num(x.ratio_to_uniform_share)} | ${x.breach} | ${esc(x.class)} |`);
    out.push('');
  }
  const a = s.redundancy_audit;
  out.push('### The inter-axis redundancy audit (§11-8)', '', `- Unit: ${a.unit}`, `- V·K·I decision rule: ${cell(a.vki_decision_rule)}`, `- Defined pairs: ${a.defined_pairs.length ? a.defined_pairs.map((p) => `${p.pair} ρ ${num(p.rho)} (95% ${p.ci95_two_sided.map(num).join('–')})`).join('; ') : 'none'}`, `- Published in: ${a.published_in}`, '');
  out.push('### The first published measurement', '', `- ${s.first_publication.publication}`, `- §2.4 residue: ${s.first_publication.section_2_4_residue}`);
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  guardArgs(import.meta.url, { string: ['--out'], positionals: 1 });
  const args = process.argv.slice(2);
  const src = args[0];
  if (!src) { console.error('usage: node tools/score/render-publication.mjs <publication.json> [--out publication.md]'); process.exit(2); }
  const md = render(JSON.parse(readFileSync(src, 'utf8')));
  const i = args.indexOf('--out');
  if (i >= 0) writeFileSync(args[i + 1], md); else process.stdout.write(md);
}
