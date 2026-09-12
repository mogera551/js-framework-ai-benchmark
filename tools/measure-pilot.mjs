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
    framework: t.run.framework.name,
    // §3's grid from the stamp itself: a push budget is C1, no budget with the
    // pull channel open is C2, and neither is C0.
    condition: t.run.condition.tau > 0 ? 'c1' : (t.run.condition.pull === 'none' ? 'c0' : 'c2'),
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
const conditionsPresent = [...new Set(rows.map((r) => r.condition))].sort();
const frameworksPresent = [...new Set(rows.map((r) => r.framework))].sort();

// ACROSS FRAMEWORKS, WHICH IS THE WHOLE POINT OF A MULTI-FW SLICE. §7.5's
// d_min is a standard deviation ACROSS frameworks, and a single-framework
// pilot cannot produce one. This block is the shape that quantity would be
// read from: the completion rate per framework, and per (task, framework)
// cell. It computes the spread and does NOT call it d_min — §12's slice runs
// n_para x s_base per cell and this one runs 1 x 1, so the spread here mixes
// the between-framework difference with the single-run noise that seeds exist
// to average out. A number that cannot separate the two is not the registered
// one, and saying which is which is the only thing that keeps it honest.
const perFramework = Object.fromEntries(frameworksPresent.map((fw) => {
  const mine = rows.filter((r) => r.framework === fw);
  const done = mine.filter((r) => r.status === 'green' && r.final_build_ok !== false);
  return [fw, {
    runs: mine.length,
    completed: done.length,
    rate: mine.length ? Number((done.length / mine.length).toFixed(3)) : null,
    by_condition: Object.fromEntries(conditionsPresent
      .filter((c) => mine.some((r) => r.condition === c))
      .map((c) => [c, greenRate(mine.filter((r) => r.condition === c))])),
  }];
}));
// PER CELL, ACROSS SEEDS — the question §7.1's non-degeneracy test asks. A
// (task, condition) cell run on every framework either separates them or does
// not, and one that lands every framework on the same rate discriminates
// nothing: §7.1 excludes such a pair and §7.5 settles the empirical exclusions
// from this slice. THE SEEDS ARE WHAT MAKE THE READING POSSIBLE. "0/1 in every
// framework" is a guess — five unlucky runs look identical to a cell that
// cannot be passed. "0/3 in every framework" is evidence. The cell is keyed by
// task AND condition so the two Generation L1 tasks, which sit in both arms,
// are not read as one.
const cellKeys = [...new Set(rows.map((r) => `${r.task}|${r.condition}`))].sort();
const perCell = Object.fromEntries(cellKeys.map((key) => {
  const [task, cond] = key.split('|');
  const by = Object.fromEntries(frameworksPresent.map((fw) => {
    const mine = rows.filter((r) => r.task === task && r.condition === cond && r.framework === fw);
    const done = mine.filter((r) => r.status === 'green' && r.final_build_ok !== false).length;
    return [fw, { completed: done, runs: mine.length, rate: mine.length ? done / mine.length : null }];
  }));
  const rs = Object.values(by).map((c) => c.rate).filter((x) => x !== null);
  const spread = rs.length ? Math.max(...rs) - Math.min(...rs) : null;
  return [`${task} ${cond}`, {
    by_framework: Object.fromEntries(Object.entries(by).map(([fw, c]) => [fw, `${c.completed}/${c.runs}`])),
    spread: spread === null ? null : Number(spread.toFixed(3)),
    separates_frameworks: spread !== null && spread > 0,
    seeds_per_cell: Math.max(0, ...Object.values(by).map((c) => c.runs)),
  }];
}));
// THE ALLOCATION IS READ, NOT ASSERTED — and read in ONE place, so the file
// cannot say one thing in its JSON and another on its console. It said "one
// seed per cell" in both until --seeds existed; the console half was corrected
// and the JSON half, which is what gets committed, was not. Two copies of a
// sentence about the data is two chances for one of them to go stale.
const seedsSeen = [...new Set(Object.values(perCell).map((c) => c.seeds_per_cell))].sort((a, b) => a - b);
const seedsText = `${seedsSeen.join(' / ')} seed(s) per cell`;

const rates = frameworksPresent.map((fw) => perFramework[fw].rate).filter((x) => x !== null);
const mean = rates.length ? rates.reduce((a, b) => a + b, 0) / rates.length : null;
const sd = rates.length > 1
  ? Math.sqrt(rates.reduce((n, x) => n + (x - mean) ** 2, 0) / (rates.length - 1))
  : null;

const out = {
  // Named from the directory actually read, not from the pilot this tool was
  // first written for: p2's and p3's read-outs both called themselves "pilot
  // P1" while carrying p2's and p3's numbers.
  _what: `The §2.3 calibration read-out of ${dir.split(/[\\/]/).filter(Boolean).at(-1)}: the observed distributions n_sub, N_stall, N_idle and run_limit are stand-ins for, measured from the traces. This file registers nothing — it is the data a registration would read.`,
  measured_by: 'tools/measure-pilot.mjs',
  runs: rows.length,
  completed_build_and_core: completed.length,
  green_by_trace_label: green.length,
  _label_note: 'green_by_trace_label counts the pilot traces status field, which the harness at the time set from core alone; completed_build_and_core reads the build too, which §0.3 requires. The two differ by the runs in green_with_failed_build.',
  green_rate_by_condition: Object.fromEntries(conditionsPresent.map((c) => [c, greenRate(byCond(c))])),
  frameworks: frameworksPresent.length > 1 ? perFramework : undefined,
  across_frameworks: frameworksPresent.length > 1 ? {
    completion_rate_mean: mean === null ? null : Number(mean.toFixed(3)),
    completion_rate_sd: sd === null ? null : Number(sd.toFixed(3)),
    _not_d_min: `§7.5's d_min is a standard deviation across frameworks, and this is one — but not that one. This slice runs one paraphrase and ${seedsText} where §12 asks n_para x s_base, so the spread here still mixes the between-framework difference with the run-to-run noise seeds exist to average out. It is the shape d_min would be read from, below the floor allocation.`,
  } : undefined,
  invocations: { green: dist(green.map((r) => r.invocations)), not_green: dist(notGreen.map((r) => r.invocations)) },
  submissions: { green: dist(green.map((r) => r.submissions)), not_green: dist(notGreen.map((r) => r.submissions)) },
  hints_fired: rows.flatMap((r) => r.hints).reduce((m, h) => ({ ...m, [h]: (m[h] ?? 0) + 1 }), {}),
  runs_ended_by_n_sub: rows.filter((r) => r.submissions >= 6).length,
  // EVERY STATUS THE RUNS ENDED IN, COUNTED. `aborted` is the harness-failure
  // status — the run did not end because the subject failed but because the
  // harness stopped it — and every rate above counts those runs in its
  // denominator exactly like a run the subject lost. Which of the two is right
  // is not settled here; what is settled is that the read-out no longer hides
  // that the question exists. §168 is the precedent for how much a status can
  // cost: seven runs wearing the wrong one moved the number A is read from.
  statuses: rows.reduce((m, r) => ({ ...m, [r.status]: (m[r.status] ?? 0) + 1 }), {}),
  // Keyed by framework too: two frameworks failing the same task in the same
  // condition would otherwise collapse into one entry and under-count.
  green_with_failed_build: green.filter((r) => r.final_build_ok === false).map((r) => `${r.task}.${r.framework}.${r.condition}.t${r.trial}`),
  // The pull channel is open under C2 and closed under C0 and C1 (§3), so the
  // queries and opens are counted over the C2 runs. This read byCond('pull')
  // until the grid's names replaced that one, and an unmatched name would have
  // reported an empty channel rather than no channel.
  pull_channel: { queries: dist(byCond('c2').map((r) => r.queries)), opens_total: byCond('c2').reduce((n, r) => n + r.opens, 0) },
  cells: frameworksPresent.length > 1 ? perCell : undefined,
  rows,
};
writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);

const byCondText = Object.entries(out.green_rate_by_condition).map(([c, v]) => `${c} ${v}`).join(', ');
console.log(`${rows.length} run(s): ${completed.length} completed (build AND core); trace labels say ${green.length} green — ${byCondText} (label)`);
console.log(`invocations  green min/p50/p90/max ${Object.values(out.invocations.green).join('/')}   not-green ${Object.values(out.invocations.not_green).join('/')}`);
console.log(`submissions  green ${Object.values(out.submissions.green).join('/')}   not-green ${Object.values(out.submissions.not_green).join('/')}`);
console.log(`hints fired: ${JSON.stringify(out.hints_fired)}`);
console.log(`runs ended by the n_sub ceiling: ${out.runs_ended_by_n_sub}`);
console.log(`statuses: ${Object.entries(out.statuses).map(([s, n]) => `${s} ${n}`).join(', ')}` +
  `${out.statuses.aborted ? '  <- aborted is a HARNESS failure, and every rate above counts it as a lost run' : ''}`);
console.log(`green runs whose final build FAILED: ${out.green_with_failed_build.length} — ${out.green_with_failed_build.join(', ') || 'none'}`);
console.log(`pull channel (C2): queries/run ${Object.values(out.pull_channel.queries).join('/')}, ${out.pull_channel.opens_total} doc.open total`);
if (out.frameworks) {
  console.log(`${LF}across frameworks — completion rate per framework:`);
  for (const fw of frameworksPresent) {
    const p = out.frameworks[fw];
    const conds = Object.entries(p.by_condition).map(([c, v]) => `${c} ${v}`).join('  ');
    console.log(`  ${fw.padEnd(8)} ${p.completed}/${p.runs}  rate ${p.rate}   ${conds}`);
  }
  console.log(`  mean ${out.across_frameworks.completion_rate_mean}, sd ${out.across_frameworks.completion_rate_sd}`);
  console.log(`  This is the SHAPE d_min is read from and not d_min: ${seedsText},`);
  console.log('  one paraphrase, against §12 s n_para x s_base — so the spread still mixes the');
  console.log('  between-framework difference with the run-to-run noise seeds exist to average out.');
}
if (out.cells) {
  console.log(`${LF}per cell (task x condition), across seeds — does the cell separate frameworks?`);
  console.log(`  ${'cell'.padEnd(28)}${frameworksPresent.map((f) => f.slice(0, 3).padStart(5)).join('')}   spread`);
  for (const [key, c] of Object.entries(out.cells)) {
    const line = frameworksPresent.map((fw) => (c.by_framework[fw] ?? '-').padStart(5)).join('');
    console.log(`  ${key.padEnd(28)}${line}   ${c.spread}${c.separates_frameworks ? '' : '   <- separates nothing'}`);
  }
  console.log(`${LF}  A cell that separates nothing is what §7.1 s non-degeneracy test excludes and what`);
  console.log('  §7.5 settles from this slice. At one seed per cell that reading is a guess — five');
  console.log('  unlucky runs look exactly like a cell nobody can pass; it becomes evidence as the');
  console.log('  seeds rise, which is what §12 s n_para x s_base is for.');
}
console.log(`wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(corpus\/)/, '$1')}`);
