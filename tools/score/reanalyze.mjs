#!/usr/bin/env node
// Re-read the first measurement, AOI@2026-12, without running anything (issue #10,
// step 1 of docs/AOI-spec-1.1-draft.md, audit §292).
//
//   node tools/score/reanalyze.mjs --dir <run dir> [--dir …] [--out file.json] [--no-replicates]
//
// The run directories are the scored ones (traces/runs/stage5-0.9-<model>). The
// output is a diagnostic of 1.0: it moves no published value (§14-2), and none of
// it is a rule of 1.0. It reads the first measurement before 1.1 makes its own, so
// 1.1 may design from it; it does not choose a task by a difference between
// frameworks (docs/AOI-spec-1.1-draft.md).
//
// WHAT IT READS, SECTION BY SECTION.
//
//   before_b          AOI-total with and without B's deduction, per point and
//                     framework, and the order each gives.
//   n_idle            A and AOI-total at N_idle from 4 to 12. At or below the
//                     registered 10 the reading is exact: the trace up to the first
//                     hint is what the agent did, and a lower N_idle only fires
//                     earlier on it. Above 10 it is a band: a run the hint at 10
//                     reached went on under the hint, so whether it would have gone
//                     green unaided is not in the trace. The lower end keeps it
//                     hinted, the upper end counts it unaided if it ended green.
//   steps             agent steps and reads before the first submission, per
//                     framework, task and model, beside the hint share.
//   outcomes          green at the first submission, green after more, never green.
//   failures          every run that did not end green, and every run whose first
//                     submission was not green, classified by what the trace says.
//   cost              what a run spent that the trace records: output tokens,
//                     steps, reads, submissions, files edited, and lines added and
//                     removed from the starting tree to the last submission (the
//                     removed lines are mostly the scaffold's demo app). Input
//                     tokens are not in the trace.
//   discrimination    for each axis and the composite: the variance between the
//                     frameworks' values against the variance of the same value
//                     over ten replicate parts of the runs (wording × seed mod 5),
//                     scaled to the full set. Skipped with --no-replicates.
//
// It scores through tools/score/score.mjs, with its mapRuns hook for the readings
// that change a run (a hint) or take part of the runs (a replicate).
import { writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scoreStage5 } from './score.mjs';
import { loadRuns } from './lib/runs.mjs';
import { composites } from './lib/composite.mjs';
import { loadContext } from './lib/context.mjs';
import { treesOf, lastSubmission } from './lib/trees.mjs';
import { mean } from './lib/stats.mjs';
import { AGENT_EMITTED, FRAMEWORKS, ladderLive } from './views/common.mjs';
import { guardArgs } from '../lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const AXES = ['I', 'R', 'P', 'V', 'K', 'T', 'A', 'L'];
const r2 = (x) => (x === null || x === undefined || Number.isNaN(x) ? null : Math.round(x * 100) / 100);
const r4 = (x) => (x === null || x === undefined || Number.isNaN(x) ? null : Math.round(x * 10000) / 10000);
const share = (n, d) => (d ? r4(n / d) : null);
const shortModel = (m) => String(m).replace(/^claude-/, '');
const variance = (xs) => {
  const v = xs.filter((x) => x !== null && x !== undefined);
  if (v.length < 2) return null;
  const m = mean(v);
  return v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1);
};
const axisValue = (p, a) => (a === 'R' ? p.axes.R.s_R : a === 'L' ? (p.axes.L.X ? null : p.axes.L.value) : p.axes[a].value);
const orderOf = (rows, key) => [...rows].sort((a, b) => b[key] - a[key]).map((r) => r.framework);

/**
 * The first idle firing on a run's recorded events at a given N_idle, as the
 * harness's loop detects it (tools/score/reach-of-readings.mjs firings(), which
 * mirrors tools/harness.mjs): the index of the event it fires at, or null.
 */
export function firstIdleAt(events, nIdle) {
  let inv = 0;
  let since = 0;
  let green = false;
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (AGENT_EMITTED.has(e.type)) inv += 1;
    if (e.type === 'artifact.snapshot') since = inv;
    if (e.type === 'exec.accept' && e.green === true) green = true;
    if (e.type === 'hint.given') since = inv;
    if (AGENT_EMITTED.has(e.type) && !green && inv - since >= nIdle) return i;
  }
  return null;
}

/**
 * A run's hints at another N_idle: 'exact' at or below the registered value, or one
 * of the two ends of the band above it. At the registered value they are the
 * recorded ones. Below it the first firing is read off the events up to the first
 * recorded hint, which the agent made unhinted; a simulated hint sits just after
 * the step that fires it, where the harness writes one.
 */
export function hintsAt(r, n, end = 'exact') {
  const registered = r.knobs?.N_idle ?? 10;
  // The ladder runs under C2 and C3 and never on a Comprehension task (§2.3).
  if (n === registered || !ladderLive(r)) return r.hints;
  if (n < registered) {
    const upTo = r.hints.length ? r.events.slice(0, r.hints[0].at) : r.events;
    const at = firstIdleAt(upTo, n);
    return at === null ? r.hints : [{ step: 1, kind: 'idle', at: at + 1, simulated: true }];
  }
  // Above the registered value: a run with no hint had none at a higher value
  // either. A run the hint reached keeps it at the lower end; at the upper end the
  // idle hints go, and a stall hint before the first idle one stays.
  if (!r.hints.length || end === 'lower') return r.hints;
  const firstIdle = r.hints.findIndex((h) => h.kind === 'idle');
  return firstIdle === -1 ? r.hints : r.hints.slice(0, firstIdle);
}

/** Lines in the new text and not the old (added), and the other way (removed), as multisets. */
export function churnOf(a, b) {
  const count = (t) => {
    const m = new Map();
    for (const l of (t ?? '').split(/\r?\n/)) m.set(l, (m.get(l) ?? 0) + 1);
    return m;
  };
  const ca = count(a);
  const cb = count(b);
  let removed = 0;
  let added = 0;
  for (const [l, k] of ca) removed += Math.max(0, k - (cb.get(l) ?? 0));
  for (const [l, k] of cb) added += Math.max(0, k - (ca.get(l) ?? 0));
  return { added, removed };
}

/** The lines a code run changed from its starting tree to its last submission. */
function linesChanged(r) {
  const t = treesOf(r);
  if (!t) return null;
  const last = lastSubmission(t);
  if (!last) return null;
  const start = t.manifest.start ?? {};
  const text = (sha) => t.blob(sha).toString('utf8');
  const writes = new Set(r.toolingWrites ?? []);
  const n = { added: 0, removed: 0 };
  const add = (c) => { n.added += c.added; n.removed += c.removed; };
  for (const [p, sha] of Object.entries(last.changed ?? {})) {
    if (writes.has(p)) continue;
    add(churnOf(p in start ? text(start[p]) : '', text(sha)));
  }
  for (const p of last.deleted ?? []) if (!writes.has(p) && p in start) add(churnOf(text(start[p]), ''));
  return n;
}

/** What the trace records of one run, read once. */
function facts(r) {
  const firstSnap = r.events.findIndex((e) => e.type === 'artifact.snapshot');
  const before = firstSnap === -1 ? r.events : r.events.slice(0, firstSnap);
  const reads = before.filter((e) => e.type === 'agent.step' && e.tool === 'read');
  return {
    steps: r.events.filter((e) => AGENT_EMITTED.has(e.type)).length,
    steps_before_first: before.filter((e) => AGENT_EMITTED.has(e.type)).length,
    reads_before_first: reads.length,
    distinct_reads_before_first: new Set(reads.map((e) => e.args_digest)).size,
    tokens_out: r.events.filter((e) => e.type === 'gen.edit').reduce((s, e) => s + (e.tokens_out ?? 0), 0),
    doc_opens: r.opens.length,
    submissions: r.submissions.length,
    files_edited: r.editedFiles.length,
    first_green: r.first?.accept?.green === true,
    hinted: r.hints.length > 0,
  };
}

function group(rows, keyOf) {
  const m = new Map();
  for (const x of rows) {
    const k = keyOf(x);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(x);
  }
  return m;
}

export function reanalyze({ root = ROOT, dirs, replicates = true, log = () => {} }) {
  const ctx = loadContext({ root, version: '0.9' });
  log('scoring as published');
  const base = scoreStage5({ root, dirs });
  // The runs themselves, read once for the sections that do not score.
  const all = dirs.flatMap((d) => loadRuns({ root, dir: d }));
  log(`${all.length} runs`);
  const runs = all.map((r) => ({ r, f: facts(r) }));

  // ---- before_b ---------------------------------------------------------------
  const pointRows = base.points.map((p) => {
    const c = p.composites;
    const noB = composites({ scores: c.scores, weights: ctx.weights, demoted: new Set(p.demoted), F: 0, B: 0, caps: p.caps }).total;
    return { framework: p.framework, model: p.model, total: c.total, B: r4(c.B), pi: r4(c.pi), B_times_pi: r4((c.B ?? 0) * c.pi), total_before_B: noB, demoted: [...p.demoted].sort() };
  });
  const fwRows = FRAMEWORKS.map((fw) => {
    const mine = pointRows.filter((x) => x.framework === fw);
    return { framework: fw, total: mean(mine.map((x) => x.total)), total_before_B: mean(mine.map((x) => x.total_before_B)) };
  });
  const before_b = {
    points: pointRows.map((x) => ({ ...x, total: r2(x.total), total_before_B: r2(x.total_before_B) })),
    frameworks: fwRows.map((x) => ({ ...x, total: r2(x.total), total_before_B: r2(x.total_before_B) })),
    order_published: orderOf(fwRows, 'total'),
    order_before_B: orderOf(fwRows, 'total_before_B'),
  };

  // ---- n_idle -------------------------------------------------------------------
  // First, that the simulation is the harness's: at the registered value it fires
  // on no unhinted run, and on every hinted run at the step before its first hint.
  const hintedRuns = all.filter((r) => r.hints.length);
  const n_idle_check = {
    unhinted_runs_the_simulation_fires_on: all.filter((r) => ladderLive(r) && !r.hints.length && firstIdleAt(r.events, r.knobs?.N_idle ?? 10) !== null).map((r) => r.file),
    hinted_runs: hintedRuns.length,
    runs_where_the_ladder_is_off_that_would_cross_it: all.filter((r) => !ladderLive(r) && firstIdleAt(r.events, r.knobs?.N_idle ?? 10) !== null).length,
    hinted_runs_whose_first_hint_it_reproduces: hintedRuns.filter((r) => firstIdleAt(r.events, r.knobs?.N_idle ?? 10) === r.hints[0].at - 1).length,
    hint_kinds: Object.fromEntries([...group(hintedRuns.flatMap((r) => r.hints), (h) => h.kind)].map(([k, v]) => [k, v.length])),
  };
  const n_idle = [];
  for (let n = 4; n <= 12; n++) {
    const ends = n <= 10 ? ['exact'] : ['lower', 'upper'];
    for (const end of ends) {
      log(`N_idle ${n}${end === 'exact' ? '' : ` (${end})`}`);
      const s = scoreStage5({ root, dirs, mapRuns: (rs) => rs.map((r) => ({ ...r, hints: hintsAt(r, n, end) })) });
      const hinted = all.filter((r) => hintsAt(r, n, end).length > 0).length;
      n_idle.push({
        n_idle: n,
        reading: end,
        hinted_runs: hinted,
        points: s.points.map((p) => ({ framework: p.framework, model: p.model, A: r2(p.axes.A.value), R: r2(p.axes.R.s_R), total: r2(p.composites.total) })),
        frameworks: s.frameworks.map((f) => ({ framework: f.framework, A: r2(f.axes.A), total: r2(f.total) })),
        order: orderOf(s.frameworks.map((f) => ({ framework: f.framework, total: f.total })), 'total'),
      });
    }
  }

  // ---- steps ----------------------------------------------------------------------
  const stepsRow = (xs) => ({
    runs: xs.length,
    steps_before_first: r2(mean(xs.map((x) => x.f.steps_before_first))),
    reads_before_first: r2(mean(xs.map((x) => x.f.reads_before_first))),
    distinct_reads_before_first: r2(mean(xs.map((x) => x.f.distinct_reads_before_first))),
    max_steps_before_first: Math.max(...xs.map((x) => x.f.steps_before_first)),
    hinted: xs.filter((x) => x.f.hinted).length,
  });
  const steps = {
    by_framework_model: [...group(runs, (x) => `${x.r.framework}|${x.r.model.name}`)].map(([k, xs]) => ({ framework: k.split('|')[0], model: shortModel(k.split('|')[1]), ...stepsRow(xs) })),
    by_framework_task: [...group(runs, (x) => `${x.r.framework}|${x.r.task}`)].map(([k, xs]) => ({ framework: k.split('|')[0], task: k.split('|')[1], ...stepsRow(xs) })),
    hinted_vs_not: ['hinted', 'not'].map((h) => {
      const xs = runs.filter((x) => x.f.hinted === (h === 'hinted'));
      return { runs: h, ...stepsRow(xs) };
    }),
  };

  // ---- outcomes -------------------------------------------------------------------
  const outcomeRow = (xs) => ({
    runs: xs.length,
    green_first: xs.filter((x) => x.f.first_green).length,
    green_after_more: xs.filter((x) => x.r.green && !x.f.first_green).length,
    never_green: xs.filter((x) => !x.r.green).length,
    two_or_more_submissions: xs.filter((x) => x.f.submissions >= 2).length,
    no_submission: xs.filter((x) => x.f.submissions === 0).length,
    hinted: xs.filter((x) => x.f.hinted).length,
  });
  const outcomes = {
    all: outcomeRow(runs),
    by_framework_model: [...group(runs, (x) => `${x.r.framework}|${x.r.model.name}`)].map(([k, xs]) => ({ framework: k.split('|')[0], model: shortModel(k.split('|')[1]), ...outcomeRow(xs) })),
    by_type: [...group(runs, (x) => `${x.r.type} ${x.r.level}`)].sort(([a], [b]) => a.localeCompare(b)).map(([k, xs]) => ({ cell: k, ...outcomeRow(xs) })),
    // The trap tasks at the first submission: whether the norm was kept before the
    // core set said anything (the R-compliance of issue #11, read here as a count).
    trap_first_submission: [...group(runs.filter((x) => x.r.type === 'Trap'), (x) => `${x.r.framework}|${x.r.model.name}`)]
      .map(([k, xs]) => ({ framework: k.split('|')[0], model: shortModel(k.split('|')[1]), runs: xs.length, green_first: xs.filter((x) => x.f.first_green).length, share: share(xs.filter((x) => x.f.first_green).length, xs.length) })),
    trap_first_submission_by_task: [...group(runs.filter((x) => x.r.type === 'Trap' && !x.f.first_green), (x) => `${x.r.task}|${x.r.framework}|${x.r.model.name}`)]
      .map(([k, xs]) => ({ task: k.split('|')[0], framework: k.split('|')[1], model: shortModel(k.split('|')[2]), not_green_first: xs.length }))
      .sort((a, b) => b.not_green_first - a.not_green_first),
  };

  // ---- failures -------------------------------------------------------------------
  const failedAssertions = (s) => (s?.accept?.core ?? []).filter((a) => !a.passed).map((a) => a.test_id);
  const firstKind = (x) => {
    if (x.f.submissions === 0) return 'no submission';
    if (x.r.first.build_ok === false) return 'did not build';
    const n = failedAssertions(x.r.first).length;
    return n ? 'core assertions failed' : 'not green, no failed assertion recorded';
  };
  const notGreen = runs.filter((x) => !x.r.green);
  const firstNotGreen = runs.filter((x) => !x.f.first_green);
  const failures = {
    not_green_at_end: notGreen.map((x) => ({
      run: x.r.file, framework: x.r.framework, model: shortModel(x.r.model.name), task: x.r.task, cell: `${x.r.type} ${x.r.level}`, cond: x.r.cond,
      status: x.r.status, stop_reason: x.r.stop_reason, submissions: x.f.submissions, hints: x.r.hints.length, steps: x.f.steps,
      last_build_ok: x.r.last?.build_ok ?? null, last_failed_assertions: failedAssertions(x.r.last),
    })),
    first_not_green: {
      runs: firstNotGreen.length,
      by_kind: Object.fromEntries([...group(firstNotGreen, firstKind)].map(([k, xs]) => [k, xs.length])),
      by_framework: Object.fromEntries([...group(firstNotGreen, (x) => x.r.framework)].sort().map(([k, xs]) => [k, xs.length])),
      by_cell: Object.fromEntries([...group(firstNotGreen, (x) => `${x.r.type} ${x.r.level}`)].sort().map(([k, xs]) => [k, xs.length])),
      by_task: Object.fromEntries([...group(firstNotGreen, (x) => x.r.task)].sort(([, a], [, b]) => b.length - a.length).map(([k, xs]) => [k, xs.length])),
      then: { green_later: firstNotGreen.filter((x) => x.r.green).length, never_green: firstNotGreen.filter((x) => !x.r.green).length },
      most_failed_assertions: [...group(firstNotGreen.flatMap((x) => failedAssertions(x.r.first).map((a) => ({ a: `${x.r.task}: ${a}` }))), (y) => y.a)]
        .map(([k, ys]) => ({ assertion: k, runs: ys.length })).sort((a, b) => b.runs - a.runs).slice(0, 15),
    },
  };

  // ---- cost -----------------------------------------------------------------------
  log('lines changed');
  for (const x of runs) x.f.lines_changed = x.r.type === 'Comprehension' ? null : linesChanged(x.r);
  const costRow = (xs) => {
    const green = xs.filter((x) => x.r.green);
    const lc = xs.map((x) => x.f.lines_changed).filter((v) => v !== null);
    const avg = (k) => (lc.length ? r2(mean(lc.map((v) => v[k]))) : null);
    return {
      runs: xs.length,
      tokens_out: r2(mean(xs.map((x) => x.f.tokens_out))),
      steps: r2(mean(xs.map((x) => x.f.steps))),
      reads_before_first: r2(mean(xs.map((x) => x.f.reads_before_first))),
      submissions: r2(mean(xs.map((x) => x.f.submissions))),
      files_edited: r2(mean(xs.map((x) => x.f.files_edited))),
      lines_added: avg('added'),
      lines_removed: avg('removed'),
      doc_opens: r2(mean(xs.map((x) => x.f.doc_opens))),
      tokens_out_per_green_run: green.length ? r2(xs.reduce((s, x) => s + x.f.tokens_out, 0) / green.length) : null,
    };
  };
  const cost = {
    note: 'Means per run. Input tokens and per-call usage are not in the trace (issue #15). lines_added and lines_removed count, as multisets, the lines of the last submission not in the starting tree and the other way, tooling writes left out; Comprehension runs have no tree. lines_removed is mostly the scaffold: react, solid and vue start from a demo app of 86 to 123 lines that a run replaces, svelte from a page of 3.',
    by_framework: FRAMEWORKS.map((fw) => ({ framework: fw, ...costRow(runs.filter((x) => x.r.framework === fw)) })),
    by_framework_model: [...group(runs, (x) => `${x.r.framework}|${x.r.model.name}`)].map(([k, xs]) => ({ framework: k.split('|')[0], model: shortModel(k.split('|')[1]), ...costRow(xs) })),
    by_framework_type: [...group(runs, (x) => `${x.r.framework}|${x.r.type}`)].sort(([a], [b]) => a.localeCompare(b)).map(([k, xs]) => ({ framework: k.split('|')[0], type: k.split('|')[1], ...costRow(xs) })),
  };

  // ---- discrimination ---------------------------------------------------------------
  let discrimination = null;
  if (replicates) {
    const repKey = (r) => `${r.variant}|${Number(r.seed) % 5}`;
    const keys = [...new Set(all.map(repKey))].sort();
    const reps = keys.map((k) => {
      log(`replicate ${k}`);
      const s = scoreStage5({ root, dirs, mapRuns: (rs) => rs.filter((r) => repKey(r) === k) });
      return { key: k, points: s.points };
    });
    const pointKey = (p) => `${p.framework}|${p.model}`;
    const rows = [...AXES, 'total'].map((a) => {
      const val = (p) => (a === 'total' ? p.composites.total : axisValue(p, a));
      const fwValues = base.frameworks.map((f) => (a === 'total' ? f.total : f.axes[a]));
      const between = variance(fwValues);
      // The within-point variance over the replicates, averaged over the points,
      // and scaled to a framework value: a point is the mean of about R replicates'
      // worth of runs, a framework the mean of two points.
      const within = base.points.map((p) => variance(reps.map((rep) => {
        const q = rep.points.find((x) => pointKey(x) === pointKey(p));
        return q ? val(q) : null;
      })));
      const w = within.filter((x) => x !== null);
      const noise = w.length ? mean(w) / keys.length / 2 : null;
      return {
        view: a,
        framework_values: Object.fromEntries(base.frameworks.map((f, i) => [f.framework, r2(fwValues[i])])),
        between_framework_variance: r4(between),
        replicate_noise_variance: r4(noise),
        ratio: between === null || noise === null ? null : noise === 0 ? (between === 0 ? 'constant' : 'no replicate noise') : r2(between / noise),
      };
    });
    discrimination = {
      method: `${keys.length} replicates (prompt variant × seed mod 5), each scored on its own; the noise is the replicate variance averaged over the ${base.points.length} points, divided by ${keys.length} replicates and 2 points per framework. A ratio near 1 says the frameworks differ by about as much as the runs do; "constant" says neither moves.`,
      replicates: keys,
      rows,
    };
  }

  return {
    _what: 'A reanalysis of AOI@2026-12, the first measurement, with no new run (issue #10). A diagnostic of 1.0: it moves no published value (§14-2) and none of it is a rule of 1.0.',
    measured_by: 'tools/score/reanalyze.mjs',
    run_directories: dirs,
    runs: all.length,
    published_frameworks: base.frameworks.map((f) => ({ framework: f.framework, total: r2(f.total) })),
    before_b, n_idle_check, n_idle, steps, outcomes, failures, cost, discrimination,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  guardArgs(import.meta.url, { string: ['--dir', '--out'], boolean: ['--no-replicates'], multiple: ['--dir'] });
  const args = process.argv.slice(2);
  const dirs = args.filter((x, i) => args[i - 1] === '--dir');
  if (!dirs.length) { console.error('usage: node tools/score/reanalyze.mjs --dir <run dir> [--dir …] [--out file.json] [--no-replicates]'); process.exit(2); }
  const t0 = Date.now();
  const out = reanalyze({ dirs, replicates: !args.includes('--no-replicates'), log: (m) => console.error(`[${((Date.now() - t0) / 1000).toFixed(0)}s] ${m}`) });
  const json = JSON.stringify(out, null, 2) + '\n';
  const i = args.indexOf('--out');
  if (i >= 0) writeFileSync(args[i + 1], json); else console.log(json);
}
