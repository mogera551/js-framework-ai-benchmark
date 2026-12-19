#!/usr/bin/env node
// Read a pilot's traces into the §2.3 calibration read-out.
//
//   node tools/measure-pilot.mjs [--dir traces/runs/pilot-p1] [--out corpus/pilot-p1.json]
//
// §2.3 re-derives n_sub, N_stall, N_idle and run_limit "on the Stage 4
// pilot's observed distribution". This tool computes those distributions from
// the traces a pilot left behind — invocations, submissions, hints by kind and
// step — split by outcome and by condition, so the stand-ins the harness ran
// under can be judged against what runs actually did. It measures; it
// registers nothing.
//
// WHAT IT DOES NOT READ: the ledger. This file opened and parsed
// tools/run-ledger.json and then used nothing from it, under a header
// sentence that promised "API calls and cost from the ledger" — the promise
// and the dead read propped each other up. The join is not available: a
// ledger entry carries at/task/framework/model/driver/calls/tokens/cost and
// NO key naming the trace it paid for, so entries cannot be attributed to
// runs across trials, conditions and pilots. Per-run cost needs the harness
// to write a trace key into the entry first; until then the pilot's own
// output is where the money is reported.

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { conditionOf } from './lib/condition.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--dir', '--out'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
// resolve, not join: an absolute --dir — a fixture in a temp directory, which
// is how this tool's own control has to drive it — must replace ROOT, not be
// pasted onto the end of it.
const dir = resolve(ROOT, flag('--dir', 'traces/runs/pilot-p1'));
const outPath = flag('--out', join(ROOT, 'corpus', 'pilot-p1.json'));

if (!existsSync(dir)) { console.error(`no ${dir}`); process.exit(2); }
const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
// A READ-OUT OVER NOTHING IS NOT A READ-OUT. Every distribution below is
// defined on the empty set, so a directory with no traces would print a full
// page of zeros and exit 0 — a green that says "nothing is wrong" where it
// means "nothing was looked at". Refuse instead.
if (!files.length) { console.error(`no traces in ${dir}`); process.exit(2); }

// THE TASK TYPE COMES FROM THE TASK CATALOGUE, NOT FROM A LIST TYPED HERE.
// §0.3's reading below applies to one type, and a type is a property of the
// task manifest — the field the harness itself reads. A list of task ids in
// this file would be a literal describing data, which is the defect this
// repository keeps finding; the catalogue moves and the list would not.
const typeCache = new Map();
const typeOf = (taskId) => {
  if (!typeCache.has(taskId)) {
    const p = join(ROOT, 'tasks', taskId, 'task.json');
    typeCache.set(taskId, existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')).type ?? null) : null);
  }
  return typeCache.get(taskId);
};

const rows = [];
for (const f of files) {
  const t = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const ev = (type) => t.events.filter((e) => e.type === type);
  const end = ev('run.end')[0] ?? {};
  const accepts = ev('exec.accept');
  const comprehension = typeOf(t.run.task.id) === 'Comprehension';
  // §0.3's green row: green is "read at the HIGHEST submission index for every
  // task type except Comprehension, where it is read at index 1", and the same
  // row caps that type at one submission. The harness ran one ceiling for every
  // type until §179, so traces written before it hold later submissions that
  // §0.3 does not read — 46 of them across the pilots, and ten runs recorded
  // green whose FIRST answer was not. A reader applies the rule the harness
  // missed, exactly as §176 applied §2.3's ladder predicates to traces a
  // harness without the domain boundary had produced.
  const decisive = comprehension ? accepts[0] : accepts.at(-1);
  const recorded = end.status;
  const corrected = (comprehension && recorded !== 'aborted')
    ? (decisive?.green === true ? 'green' : 'not_green')
    : recorded;
  const row = {
    file: f,
    task: t.run.task.id,
    task_type: typeOf(t.run.task.id),
    framework: t.run.framework.name,
    // §3's grid from the stamp itself: a push budget is C1, no budget with the
    // pull channel open is C2, and neither is C0.
    condition: conditionOf(t.run.condition),
    trial: t.run.trial,
    status: corrected,
    // NOT HIDDEN. What the harness wrote stays beside what §0.3 reads, and the
    // two are listed by name wherever they differ.
    status_recorded: recorded,
    read_at_index_1: comprehension && corrected !== recorded,
    gates: end.gates,
    submissions: accepts.length,
    submissions_beyond_the_cap: comprehension ? Math.max(0, accepts.length - 1) : 0,
    invocations: ev('agent.step').length + ev('gen.edit').length + ev('retrieval.query').length + ev('doc.open').length + accepts.length,
    hints: ev('hint.given').map((h) => `${h.kind}:${h.ladder_step}`),
    queries: ev('retrieval.query').length,
    opens: ev('doc.open').length,
    final_core: decisive ? `${decisive.core.filter((c) => c.passed).length}/${decisive.core.length}` : null,
    // The harness's last build: exec.build up to aoi-trace/0.7, harness.build from 0.8.
    final_build_ok: ev(t.schema === 'aoi-trace/0.8' ? 'harness.build' : 'exec.build').at(-1)?.ok ?? null,
    // §2.2 at 0.7: why the harness stopped the run, where it did, and which
    // of run_limit's ceilings bound; §2.1 at 0.7: what the run executed under.
    // A 0.6 trace carries none of these, and null here says so.
    stop_reason: end.stop_reason ?? null,
    ceiling: end.ceiling ?? null,
    knobs: t.run.knobs ?? null,
  };
  rows.push(row);
}

const dist = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const at = (q) => (s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : 0);
  return { min: s[0] ?? 0, p50: at(0.5), p90: at(0.9), max: s.at(-1) ?? 0 };
};
// AN `aborted` RUN IS IN THE DENOMINATOR, AND §5.2-A SAYS SO IN ITS OWN WORDS:
// "its denominator is EVERY SCORED RUN of the population defined below,
// including runs that received a ladder injection; those count as
// non-completions. Excluding them would compute the rate over exactly the runs
// that never needed help, which is close to one by construction and measures
// nothing."
//
// §174 built the opposite rule here, on a reading of `aborted` the spec does
// not have. §2.2 gives that status one meaning — "the harness stopped the run
// on run_limit (registry §6.4) and §0.3's reading is not green" — so an
// aborted run is a run that spent the resource ceiling, which is the subject's
// conduct and not an instrument fault. Excluding those is precisely the
// exclusion §5.2-A forbids, and the cost was measured before this was changed:
// 77 of 206 pilot runs ended at that ceiling, and dropping them moves p3 from
// .500 to .843 and reorders the panel. A rate close to one by construction.
//
// THE SET IS EMPTY AND THE MACHINERY STAYS. A harness that fails for its own
// reasons — a driver throw, an unknown tool, a search on a channel §3 closed —
// is a real category, and the frozen schema has nowhere to record it: status
// is closed to green / not_green / aborted and run.end takes no further
// properties (hole 12). When an artifact outside the trace carries that mark,
// it goes in this set and every run it names leaves the denominators with its
// name published. Until then nothing does, and the read-out says so rather
// than quietly excluding on a guess.
const HARNESS_FAILURE = new Set();
const scored = rows.filter((r) => !HARNESS_FAILURE.has(r.status));
const excluded = rows.filter((r) => HARNESS_FAILURE.has(r.status));

// TRUE COMPLETION IS BUILD AND CORE. §0.3: a run that failed to build is not
// green (§3.6 gate 3 is build THEN core). The pilot-p1 traces were produced by
// a harness that marked green on core alone, so its `status: green` counts
// four runs whose build failed; the corrected completion reads the build too.
// Both defects the harness now fixes are visible in these traces and named
// below rather than re-run — the calibration distributions key off submission
// count and greenness, not the mislabels.
const completed = scored.filter((r) => r.status === 'green' && r.final_build_ok !== false);
const green = scored.filter((r) => r.status === 'green');
const notGreen = scored.filter((r) => r.status !== 'green');
const byCond = (c) => scored.filter((r) => r.condition === c);
const greenRate = (xs) => `${xs.filter((r) => r.status === 'green').length}/${xs.length}`;
// ATTEMPTED, not scored: a framework or condition whose every run was a
// harness failure names itself here rather than vanishing from the read-out.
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
  const mine = scored.filter((r) => r.framework === fw);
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
    const mine = scored.filter((r) => r.task === task && r.condition === cond && r.framework === fw);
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
  // EVERY RATE BELOW IS OVER THE SCORED RUNS, AND TODAY THAT IS EVERY TRACE
  // READ. §5.2-A fixes A's denominator as "every scored run", so nothing is
  // taken out for having ended badly — an `aborted` run spent the resource
  // ceiling (§2.2) and is a non-completion, not an absence. The two numbers
  // stay side by side because the set that would separate them is defined and
  // empty: when an artifact outside the trace marks a run an instrument fault
  // (hole 12), it lands in excluded_as_harness_failure and the gap opens with
  // every run in it named.
  runs_scored: scored.length,
  excluded_as_harness_failure: excluded.map((r) => ({
    file: r.file,
    status: r.status,
    why: 'an artifact outside the trace marks this run an instrument fault, which is the only ground that removes a run from A\'s denominator — §5.2-A counts every scored run, and §2.2\'s `aborted` is the resource ceiling and therefore the subject\'s conduct (§184, hole 12)',
  })),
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
  hints_fired: scored.flatMap((r) => r.hints).reduce((m, h) => ({ ...m, [h]: (m[h] ?? 0) + 1 }), {}),
  // The cap is each run's own where the trace says what it executed under
  // (0.7); a 0.6 trace says nothing, and 6 is the stand-in every 0.6 pilot ran.
  runs_ended_by_n_sub: scored.filter((r) => r.submissions >= (r.knobs?.n_sub ?? 6)).length,
  // §2.2 AT 0.7, AND THE ROWS OF §7.5 THAT READ IT. The submission and green
  // rates row counts the runs carrying `harness_fault`, split by whether they
  // ended aborted or green; the agent steps row breaks the runs aborted on
  // run_limit down by which of the three ceilings bound. Both are read here
  // from the trace fields and not inferred from the status, which is what
  // 0.6 traces made impossible (hole 12): for them every field is null and
  // the counts below are over the traces that carry the field.
  stops: (() => {
    const faults = rows.filter((r) => r.stop_reason === 'harness_fault');
    const limits = rows.filter((r) => r.stop_reason === 'run_limit');
    return {
      _what: "§2.2 (0.7): runs the harness stopped, by reason; the fault count is §7.5's submission and green rates row's and the ceiling breakdown is its agent steps row's. Over the traces carrying stop_reason; a 0.6 trace carries none.",
      // NOT a count of traces carrying stop_reason: the field is absent exactly
      // where the run ended on its own or at the cap (§2.2), so its absence is a
      // verdict and not a gap. What this counts is the traces that COULD carry it
      // — the 0.7 ones — and the name said otherwise until a review read it as
      // written (audit §206).
      traces_that_could_carry_stop_reason: rows.filter((r) => r.knobs !== null).length,
      harness_fault: { total: faults.length, ended_aborted: faults.filter((r) => r.status === 'aborted').length, ended_green: faults.filter((r) => r.status === 'green').length, files: faults.map((r) => r.file) },
      run_limit: { total: limits.length, ended_aborted: limits.filter((r) => r.status === 'aborted').length, ended_green: limits.filter((r) => r.status === 'green').length, by_ceiling: limits.reduce((m, r) => ({ ...m, [r.ceiling ?? 'unnamed']: (m[r.ceiling ?? 'unnamed'] ?? 0) + 1 }), {}) },
      ended_on_their_own_or_at_the_cap: rows.filter((r) => r.knobs !== null && r.stop_reason === null).length,
    };
  })(),
  // §2.1 (0.7): the values the runs executed under, as distinct sets, so a
  // reader sees at once whether one population ran under one set of values.
  executed_under: (() => {
    const sets = {};
    for (const r of rows) { const k = r.knobs ? JSON.stringify(r.knobs) : 'not recorded (0.6 trace)'; sets[k] = (sets[k] ?? 0) + 1; }
    return sets;
  })(),
  // EVERY STATUS THE RUNS ENDED IN — over every trace READ, not over the
  // scored ones. This is the one place an excluded run has to remain visible,
  // and it is why the exclusion above is a reading of the data rather than a
  // deletion of it.
  statuses: rows.reduce((m, r) => ({ ...m, [r.status]: (m[r.status] ?? 0) + 1 }), {}),
  // §0.3's index-1 reading, and what applying it moved. A correction that
  // changes a published rate has to be visible beside the rate, not folded
  // into it: these are the runs §172 and §173 counted as completions and §0.3
  // does not.
  comprehension_read_at_index_1: {
    _rule: "§0.3's green row reads a Comprehension run's green at submission index 1 and caps that type at one submission; the harness ran one ceiling for every type until §179.",
    comprehension_runs: rows.filter((r) => r.task_type === 'Comprehension').length,
    submissions_beyond_the_cap: rows.reduce((n, r) => n + r.submissions_beyond_the_cap, 0),
    hints_in_a_type_that_forbids_them: rows
      .filter((r) => r.task_type === 'Comprehension')
      .reduce((n, r) => n + r.hints.length, 0),
    readings_changed: rows.filter((r) => r.read_at_index_1).length,
    changed: rows.filter((r) => r.read_at_index_1)
      .map((r) => `${r.task}.${r.framework}.${r.condition}.t${r.trial} (${r.submissions} submissions, recorded ${r.status_recorded})`),
  },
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
console.log(`${rows.length} trace(s) read, ${scored.length} scored: ${completed.length} completed (build AND core); trace labels say ${green.length} green — ${byCondText} (label)`);
console.log(`invocations  green min/p50/p90/max ${Object.values(out.invocations.green).join('/')}   not-green ${Object.values(out.invocations.not_green).join('/')}`);
console.log(`submissions  green ${Object.values(out.submissions.green).join('/')}   not-green ${Object.values(out.submissions.not_green).join('/')}`);
console.log(`hints fired: ${JSON.stringify(out.hints_fired)}`);
console.log(`runs ended by the n_sub ceiling: ${out.runs_ended_by_n_sub}`);
console.log(`statuses: ${Object.entries(out.statuses).map(([s, n]) => `${s} ${n}`).join(', ')}`);
if (out.stops.traces_that_could_carry_stop_reason) {
  console.log(`stops (§2.2, 0.7): harness_fault ${out.stops.harness_fault.total} (${out.stops.harness_fault.ended_aborted} aborted, ${out.stops.harness_fault.ended_green} green), run_limit ${out.stops.run_limit.total} by ceiling ${JSON.stringify(out.stops.run_limit.by_ceiling)}, ${out.stops.ended_on_their_own_or_at_the_cap} ended on their own or at the cap`);
  console.log(`executed under: ${Object.entries(out.executed_under).map(([k, n]) => `${n}x ${k}`).join(' | ')}`);
} else {
  console.log('stops: no trace carries stop_reason (0.6 traces) — why a run ended is not readable from them (hole 12)');
}
for (const e of out.excluded_as_harness_failure) {
  console.log(`  OUT OF EVERY RATE — ${e.file} ended "${e.status}" and is marked an instrument fault outside the trace; §5.2-A would otherwise count it (§184)`);
}
const c03 = out.comprehension_read_at_index_1;
if (c03.comprehension_runs) {
  console.log(`§0.3 index-1 reading over ${c03.comprehension_runs} Comprehension run(s): ${c03.readings_changed} reading(s) changed` +
    `${c03.submissions_beyond_the_cap ? `, ${c03.submissions_beyond_the_cap} submission(s) past the one-submission cap` : ''}` +
    `${c03.hints_in_a_type_that_forbids_them ? `, ${c03.hints_in_a_type_that_forbids_them} hint(s) in a type §0.3 forbids them in` : ''}`);
  for (const x of c03.changed) console.log(`  recorded green, §0.3 reads not_green — ${x}`);
}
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
