#!/usr/bin/env node
// Read a pilot's traces and ledger entries into the §2.3 calibration read-out.
//
//   node tools/measure-pilot.mjs [--dir traces/runs/pilot-p1] [--out corpus/pilot-p1.json]
//
// §2.3 re-derives n_sub, N_stall, N_idle and run_limit "on the Stage 4
// pilot's observed distribution". This tool computes those distributions from
// the traces a pilot left behind — invocations, submissions, hints by kind
// and step, API calls and cost from the ledger — split by outcome and by
// condition, so the stand-ins the harness ran under can be judged against
// what runs actually did. It measures; it registers nothing.

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const dir = join(ROOT, flag('--dir', 'traces/runs/pilot-p1'));
const outPath = flag('--out', join(ROOT, 'corpus', 'pilot-p1.json'));

if (!existsSync(dir)) { console.error(`no ${dir}`); process.exit(2); }
const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
const ledger = JSON.parse(readFileSync(join(ROOT, 'tools', 'run-ledger.json'), 'utf8'));

const rows = [];
for (const f of files) {
  const t = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const ev = (type) => t.events.filter((e) => e.type === type);
  const end = ev('run.end')[0] ?? {};
  const accepts = ev('exec.accept');
  const last = accepts.at(-1);
  const row = {
    file: f,
    task: t.run.task.id,
    condition: t.run.condition.pull === 'none' ? 'c1' : 'pull',
    trial: t.run.trial,
    status: end.status,
    gates: end.gates,
    submissions: accepts.length,
    invocations: ev('agent.step').length + ev('gen.edit').length + ev('retrieval.query').length + ev('doc.open').length + accepts.length,
    hints: ev('hint.given').map((h) => `${h.kind}:${h.ladder_step}`),
    queries: ev('retrieval.query').length,
    opens: ev('doc.open').length,
    final_core: last ? `${last.core.filter((c) => c.passed).length}/${last.core.length}` : null,
    final_build_ok: ev('exec.build').at(-1)?.ok ?? null,
  };
  rows.push(row);
}

const dist = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const at = (q) => (s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : 0);
  return { min: s[0] ?? 0, p50: at(0.5), p90: at(0.9), max: s.at(-1) ?? 0 };
};
// TRUE COMPLETION IS BUILD AND CORE. §0.3: a run that failed to build is not
// green (§3.6 gate 3 is build THEN core). The pilot-p1 traces were produced by
// a harness that marked green on core alone, so its `status: green` counts
// four runs whose build failed; the corrected completion reads the build too.
// Both defects the harness now fixes are visible in these traces and named
// below rather than re-run — the calibration distributions key off submission
// count and greenness, not the mislabels.
const completed = rows.filter((r) => r.status === 'green' && r.final_build_ok !== false);
const green = rows.filter((r) => r.status === 'green');
const notGreen = rows.filter((r) => r.status !== 'green');
const byCond = (c) => rows.filter((r) => r.condition === c);
const greenRate = (xs) => `${xs.filter((r) => r.status === 'green').length}/${xs.length}`;

const out = {
  _what: "The §2.3 calibration read-out of pilot P1: the observed distributions n_sub, N_stall, N_idle and run_limit are stand-ins for, measured from the traces. This file registers nothing — it is the data a registration would read.",
  measured_by: 'tools/measure-pilot.mjs',
  runs: rows.length,
  completed_build_and_core: completed.length,
  green_by_trace_label: green.length,
  _label_note: 'green_by_trace_label counts the pilot traces status field, which the harness at the time set from core alone; completed_build_and_core reads the build too, which §0.3 requires. The two differ by the runs in green_with_failed_build.',
  green_rate_by_condition: { c1: greenRate(byCond('c1')), pull: greenRate(byCond('pull')) },
  invocations: { green: dist(green.map((r) => r.invocations)), not_green: dist(notGreen.map((r) => r.invocations)) },
  submissions: { green: dist(green.map((r) => r.submissions)), not_green: dist(notGreen.map((r) => r.submissions)) },
  hints_fired: rows.flatMap((r) => r.hints).reduce((m, h) => ({ ...m, [h]: (m[h] ?? 0) + 1 }), {}),
  runs_ended_by_n_sub: rows.filter((r) => r.submissions >= 6).length,
  green_with_failed_build: green.filter((r) => r.final_build_ok === false).map((r) => `${r.task}.${r.condition}.t${r.trial}`),
  pull_channel: { queries: dist(byCond('pull').map((r) => r.queries)), opens_total: byCond('pull').reduce((n, r) => n + r.opens, 0) },
  rows,
};
writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);

console.log(`${rows.length} run(s): ${completed.length} completed (build AND core); trace labels say ${green.length} green — c1 ${out.green_rate_by_condition.c1}, pull ${out.green_rate_by_condition.pull} (label)`);
console.log(`invocations  green min/p50/p90/max ${Object.values(out.invocations.green).join('/')}   not-green ${Object.values(out.invocations.not_green).join('/')}`);
console.log(`submissions  green ${Object.values(out.submissions.green).join('/')}   not-green ${Object.values(out.submissions.not_green).join('/')}`);
console.log(`hints fired: ${JSON.stringify(out.hints_fired)}`);
console.log(`runs ended by the n_sub ceiling: ${out.runs_ended_by_n_sub}`);
console.log(`green runs whose final build FAILED: ${out.green_with_failed_build.length} — ${out.green_with_failed_build.join(', ') || 'none'}`);
console.log(`pull channel: queries/run ${Object.values(out.pull_channel.queries).join('/')}, ${out.pull_channel.opens_total} doc.open total`);
console.log(`wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(corpus\/)/, '$1')}`);
