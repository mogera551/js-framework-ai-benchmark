#!/usr/bin/env node
// §7.5's auxiliary view rows, as far as a pilot's traces can fill them.
//
//   node tools/measure-aux-views.mjs [--dir traces/runs/pilot-p5] [--out corpus/aux-views-0.7.json]
//
// THREE ROWS, AND WHAT EACH ONE OWES. §7.5 states a row's content and its
// GRAIN, and the grain is the part a reader cannot reconstruct from a figure
// pooled past it — "the grain is stated at the condition because the three
// floors this row exists to make checkable do not operate at the cell". So
// every figure below carries the grain it was read at, and a grain this pilot
// cannot reach is NAMED rather than filled: a single-framework pilot at one
// condition fills one column of a per-framework, per-condition table, and a
// row that reads the multi-FW slice is not partly filled by it at all.
//
//   Submission and green rates       §7.5 — the shares the n_K / n_T / n_D
//                                    floors are checked against, per cell and
//                                    condition, plus the two states §0.3
//                                    distinguishes and the censored mass
//                                    n_sub's own decision rule cannot see.
//   Agent steps and unhinted phase   §7.5 — the step distribution, the achieved
//                                    unhinted phase, the post-green stretch the
//                                    ladder does not pace, the run_limit abort
//                                    breakdown, and the version-grain record of
//                                    which framework's tooling re-derived the
//                                    ceilings the whole panel runs under.
//   Gate evidence                    §7.5 — the per-gate, per-cell failing
//                                    shares behind gates.boot and gates.core,
//                                    with the SIZE of each gate's population,
//                                    because the cell-weighted share is a
//                                    fraction of it.
//
// WHAT THIS FILE DOES NOT DO: it publishes and it does not decide. §7.5 is an
// auxiliary view — the rows are read beside the composite, not into it — and
// no threshold in §6.4 is evaluated here.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { conditionOf } from './lib/condition.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--dirs', '--dir', '--ledger', '--out'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const BS = String.fromCharCode(92);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

// SEVERAL DIRECTORIES, BECAUSE THE GRAIN SPANS CONDITIONS. §7.5 states the
// grain at (framework, cell, condition) and one pilot runs one condition, so
// a tool that reads one directory can never fill the row it is filling —
// and §7.5's D condition set row, which asks which of C0 and C2 reached n_D,
// is unanswerable from either alone. --dir stays for one.
const dirNames = (flag('--dirs', null) ?? flag('--dir', 'traces/runs/pilot-p5'))
  .split(',').map((d) => d.trim()).filter(Boolean);
// A bare NAME means traces/runs/<name>; anything carrying a separator is a
// path already. Windows absolute paths use backslashes, so testing for '/'
// alone turned C:\...\dir into traces/runs/C:\...\dir — caught by the
// self-test, which passes absolute directories.
const isBare = (d) => !d.includes('/') && !d.includes(BS);
const dirs = dirNames.map((d) => resolve(ROOT, isBare(d) ? join('traces', 'runs', d) : d));
const ledgerPath = resolve(ROOT, flag('--ledger', 'tools/run-ledger.json'));
const outPath = resolve(ROOT, flag('--out', 'corpus/aux-views-0.7.json'));

const files = [];
for (const d of dirs) {
  if (!existsSync(d)) { console.error(`no ${d}`); process.exit(2); }
  for (const f of readdirSync(d).filter((x) => x.endsWith('.json')).sort()) files.push({ dir: d, f });
}
// A READ-OUT OVER NOTHING IS NOT A READ-OUT (§174): every share below is
// defined on the empty set and would print a page of zeros.
if (!files.length) { console.error(`no traces in ${dirNames.join(', ')}`); process.exit(2); }

// THE TASK'S TYPE AND LEVEL COME FROM THE CATALOGUE. A list of task ids typed
// into this file would be a literal describing data — the defect this
// repository keeps finding, and the one `tools/measure-knobs.mjs` still
// carries for its Comprehension set.
const manifestCache = new Map();
const manifestOf = (taskId) => {
  if (!manifestCache.has(taskId)) {
    const p = join(ROOT, 'tasks', taskId, 'task.json');
    manifestCache.set(taskId, existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null);
  }
  return manifestCache.get(taskId);
};

// §2.3's step unit: the agent-emitted events. A submission is an invocation for
// §6.4's ceiling but it is not an agent STEP, and this row counts steps.
const AGENT_EMITTED = new Set(['agent.step', 'gen.edit', 'retrieval.query', 'doc.open']);

const dist = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const at = (q) => s[Math.min(s.length - 1, Math.floor(q * s.length))];
  return { n: s.length, min: s[0], p50: at(0.5), p90: at(0.9), max: s.at(-1) };
};
const share = (k, n) => ({ k, n, share: n ? Number((k / n).toFixed(4)) : null });

// ---- read every trace once ----------------------------------------------------------
const runs = files.map(({ dir, f }) => {
  const t = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const ev = t.events ?? [];
  const end = ev.find((e) => e.type === 'run.end') ?? {};
  const m = manifestOf(t.run.task.id);
  const type = m?.type ?? null;
  const comprehension = type === 'Comprehension';

  // §2.2 AT 0.7, AND §196'S RULE: an exec.accept whose core[] is empty carries
  // no verdict. The acceptance set could not be run, and counting its failing
  // entries returns 0 — a green distance the run never reached.
  const accepts = ev.filter((e) => e.type === 'exec.accept');
  const graded = accepts.filter((e) => e.core.length > 0);
  const isGreen = (a) => a.green === true && a.core.length > 0;

  // §0.3: green is read at the HIGHEST submission index for every task type
  // except Comprehension, where it is read at index 1 — and that type is
  // capped at one submission.
  const decisive = comprehension ? accepts[0] : accepts.at(-1);
  const endedGreen = !!decisive && isGreen(decisive);

  // The two states §0.3 distinguishes and Steps to Green alone rewards: a run
  // green at an intermediate index whose highest index is not green.
  const greenPos = accepts.findIndex(isGreen);
  const greenAtIntermediateOnly = greenPos >= 0 && greenPos < accepts.length - 1 && !endedGreen;

  // §2.3: a run is unaided up to an event when no hint.given precedes it.
  const firstHintAt = ev.findIndex((e) => e.type === 'hint.given');
  const unaided = firstHintAt < 0;
  const unhintedPhase = (firstHintAt < 0 ? ev : ev.slice(0, firstHintAt))
    .filter((e) => AGENT_EMITTED.has(e.type)).length;

  const steps = ev.filter((e) => AGENT_EMITTED.has(e.type)).length;
  const firstGreenEventAt = greenPos >= 0 ? ev.indexOf(accepts[greenPos]) : -1;
  const postGreenSteps = firstGreenEventAt < 0 ? null
    : ev.slice(firstGreenEventAt + 1).filter((e) => AGENT_EMITTED.has(e.type)).length;

  const knobs = t.run.knobs ?? null;
  const cap = knobs?.n_sub ?? null;

  return {
    file: f,
    trace: `${dir.split(String.fromCharCode(92)).join('/').replace(/^.*\/(traces\/)/, '$1')}/${f}`,
    task: t.run.task.id,
    type,
    level: m?.level ?? null,
    cell: type && m?.level ? `${type} ${m.level}` : null,
    framework: t.run.framework.name,
    condition: conditionOf(t.run.condition),
    trial: t.run.trial,
    knobs,
    submissions: accepts.length,
    ungraded_submissions: accepts.length - graded.length,
    submitted: accepts.length > 0,
    ended_green: endedGreen,
    green_at_an_intermediate_index_only: greenAtIntermediateOnly,
    reached_the_submission_cap: cap !== null && accepts.length >= cap,
    unaided,
    unhinted_phase_steps: unhintedPhase,
    steps,
    post_green_steps: postGreenSteps,
    gates: end.gates ?? null,
    stop_reason: end.stop_reason ?? null,
    ceiling: end.ceiling ?? null,
    status: end.status ?? null,
  };
});

const frameworks = [...new Set(runs.map((r) => r.framework))].sort();
const conditions = [...new Set(runs.map((r) => r.condition))].sort();
const cells = [...new Set(runs.map((r) => r.cell).filter(Boolean))].sort();
const oneFramework = frameworks.length === 1;

// ---- ROW: Submission and green rates -------------------------------------------------
// The grain §7.5 states is (framework, cell, condition), because the floors the
// row exists to make checkable do not operate at the cell: n_K floors a cell,
// n_T a Migration cell × condition and a Modification cell, and n_D a condition
// POOLED over D's Generation cells — the one unit of the three that is not a
// restriction of the (cell × condition) grid, and the row publishes it beside.
const atGrain = {};
for (const fw of frameworks) {
  for (const cell of cells) {
    for (const cond of conditions) {
      const mine = runs.filter((r) => r.framework === fw && r.cell === cell && r.condition === cond);
      if (!mine.length) continue;
      const unaidedCapped = mine.filter((r) => r.unaided && r.reached_the_submission_cap);
      atGrain[`${fw} | ${cell} | ${cond}`] = {
        runs: mine.length,
        submitted_at_least_once: share(mine.filter((r) => r.submitted).length, mine.length),
        ended_green: share(mine.filter((r) => r.ended_green).length, mine.length),
        green_at_an_intermediate_index_but_not_the_highest: share(mine.filter((r) => r.green_at_an_intermediate_index_only).length, mine.length),
        unaided_runs_the_submission_cap_ended_without_a_green_verdict: {
          ...share(unaidedCapped.filter((r) => !r.ended_green).length, unaidedCapped.length),
          _denominator: 'the unaided runs of this grain that reached the submission cap — NOT every run, and not the denominator §6.4\'s registered interruption share is read against, which excludes exactly these runs',
        },
        runs_a_harness_fault_stopped: mine.filter((r) => r.stop_reason === 'harness_fault').length,
      };
    }
  }
}

const generationPooled = {};
for (const fw of frameworks) {
  for (const cond of conditions) {
    const mine = runs.filter((r) => r.framework === fw && r.type === 'Generation' && r.condition === cond);
    if (!mine.length) continue;
    generationPooled[`${fw} | Generation pooled | ${cond}`] = {
      runs: mine.length,
      cells_pooled: [...new Set(mine.map((r) => r.cell))].sort(),
      submitted_at_least_once: share(mine.filter((r) => r.submitted).length, mine.length),
      ended_green: share(mine.filter((r) => r.ended_green).length, mine.length),
    };
  }
}

const submissionAndGreenRates = {
  _row: "§7.5's submission and green rates row: the share that submitted at least once and the share that ended green, at the (framework, cell, condition) grain, so that a 0 under the n_K / n_T / n_D floors can be seen to rest on an empty population rather than on measured dispersion.",
  at_the_stated_grain: atGrain,
  generation_pooled_per_condition: {
    _why: "§5.2-D's n_D floors a condition POOLED over D's Generation cells, which is the only one of the three floor units that is not a restriction of the (cell × condition) grid, so the row publishes this share beside the per-cell ones.",
    ...generationPooled,
  },
  totals_over_this_pilot: {
    runs: runs.length,
    submitted_at_least_once: share(runs.filter((r) => r.submitted).length, runs.length),
    ended_green: share(runs.filter((r) => r.ended_green).length, runs.length),
    green_at_an_intermediate_index_but_not_the_highest: share(runs.filter((r) => r.green_at_an_intermediate_index_only).length, runs.length),
    runs_a_harness_fault_stopped: runs.filter((r) => r.stop_reason === 'harness_fault').length,
    submissions_that_could_not_be_graded: runs.reduce((s, r) => s + r.ungraded_submissions, 0),
  },
  not_filled_by_this_pilot: [
    ...(oneFramework ? [`the per-framework grain: this pilot ran one framework (${frameworks[0]}), so every figure above is one column of the table the row asks for`] : []),
    ...(conditions.length === 1 ? [`the per-condition grain: this pilot ran one condition (${conditions[0]}), and the row's own purpose — making the floors checkable — needs the conditions those floors are stated at`] : []),
    'the cells this pilot did not run, which include every Comprehension cell',
  ],
};

// ---- ROW: Agent steps and unhinted phase ---------------------------------------------
// The version-grain half of this row is a RECORD and not a distribution: which
// framework's tooling re-derived the ceilings the whole panel runs under, and
// the tool-latency distribution that re-derivation read. It is here because no
// other row carries the identity behind the confound.
const ledger = existsSync(ledgerPath) ? JSON.parse(readFileSync(ledgerPath, 'utf8')) : { runs: [] };
const byTrace = new Map();
for (const e of ledger.runs ?? []) if (typeof e.trace === 'string') byTrace.set(e.trace.split(String.fromCharCode(92)).join('/'), e);
const joined = runs.map((r) => ({ r, e: byTrace.get(r.trace) })).filter((x) => x.e);
const converging = joined.filter((x) => x.r.ended_green);
const invocationsOf = (r) => r.steps + r.submissions;

const crossed = runs.filter((r) => r.post_green_steps !== null && !r.ended_green);
const limited = runs.filter((r) => r.stop_reason === 'run_limit');

const agentStepsAndUnhintedPhase = {
  _row: "§7.5's agent steps and unhinted phase row: the step distribution and the achieved unhinted phase per framework, the post-boundary stretch the green boundary leaves uninterruptible, the run_limit abort breakdown by ceiling, and — at the version grain — the pilot framework and the tool latencies its re-derivation read.",
  per_framework: Object.fromEntries(frameworks.map((fw) => {
    const mine = runs.filter((r) => r.framework === fw);
    const mineCrossed = mine.filter((r) => r.post_green_steps !== null && !r.ended_green);
    return [fw, {
      runs: mine.length,
      agent_steps_per_run: dist(mine.map((r) => r.steps)),
      _step_unit: "§2.3's step unit counts working-tree reads among the agent-emitted events, so a framework whose scaffold spreads code over more files consumes the interval faster and reaches the ladder sooner — the dependence this row publishes the distribution to make visible.",
      achieved_unhinted_phase_steps: dist(mine.map((r) => r.unhinted_phase_steps)),
      runs_that_never_reached_the_ladder: share(mine.filter((r) => r.unaided).length, mine.length),
      crossed_the_green_boundary_and_ended_not_green: {
        ...share(mineCrossed.length, mine.length),
        post_boundary_agent_steps: dist(mineCrossed.map((r) => r.post_green_steps)),
        _why: "§2.3's green boundary closes the ladder's domain: past the first green neither trigger fires, so this stretch is uninterruptible and priced by no ladder charge. It is disclosed for that reason.",
      },
      post_green_stretch_of_every_run_that_crossed: dist(mine.filter((r) => r.post_green_steps !== null).map((r) => r.post_green_steps)),
    }];
  })),
  run_limit_aborts: {
    total: limited.length,
    by_ceiling: limited.reduce((m, r) => ({ ...m, [r.ceiling ?? 'unnamed']: (m[r.ceiling ?? 'unnamed'] ?? 0) + 1 }), {}),
    wall_clock_seconds_beside_it: dist(joined.map((x) => ((x.e.api_ms ?? 0) + (x.e.harness_ms ?? 0)) / 1000).filter((s) => s > 0)),
    _note: limited.length === 0
      ? 'no run of this pilot was stopped by a ceiling, so the breakdown is empty by measurement and not by absence of the field — every trace carries stop_reason (§2.2 at 0.7).'
      : 'read from run.end.stop_reason and run.end.ceiling, which only a 0.7 trace carries.',
  },
  at_the_version_grain: {
    _why: "One framework's tooling is what re-derives the call and token ceilings the whole panel runs under and, through §2.3's pair constraint, the pacing of every framework's ladder. No other row carries the identity behind that confound.",
    pilot_framework: frameworks.join(', '),
    pilot_model: joined.length ? [...new Set(joined.map((x) => x.e.model))].join(', ') : null,
    converging_runs_the_re_derivation_read: converging.length,
    tool_latency_api_seconds_per_invocation: dist(converging.map((x) => x.e.api_ms / 1000 / invocationsOf(x.r)).filter((v) => Number.isFinite(v))),
    _latency_note: "§6.4 excludes the harness's own evaluation from every ceiling, so this is the agent-facing latency and not the run's wall-clock. tools/measure-run-limit.mjs reads the same quantity and derives the ceilings from it.",
  },
  not_filled_by_this_pilot: [
    ...(oneFramework ? ['the cross-framework comparison this row exists for: the step unit\'s dependence on a framework\'s scaffold is visible only against another framework'] : []),
  ],
};

// ---- ROW: Gate evidence ---------------------------------------------------------------
// The SIZE of each gate's population is published with the shares, because the
// cell-weighted share is a fraction of it and a reader checking a share against
// a denominator read off §4.1's matrix is checking it against a count no
// version is obliged to have.
const gateEvidence = {
  _row: "§7.5's gate evidence row: the per-gate, per-cell failing shares behind gates.boot and gates.core, each over the whole C2 population of the cell, with the number of cells in each gate's population published beside them.",
  per_framework: Object.fromEntries(frameworks.map((fw) => {
    const pop = runs.filter((r) => r.framework === fw && r.condition === 'c2');
    const perCell = {};
    for (const cell of cells) {
      const mine = pop.filter((r) => r.cell === cell);
      if (!mine.length) continue;
      perCell[cell] = {
        runs: mine.length,
        boot_failing: share(mine.filter((r) => r.gates?.boot === false).length, mine.length),
        core_failing: share(mine.filter((r) => r.gates?.core === false).length, mine.length),
      };
    }
    return [fw, {
      cells_in_each_gate_population: Object.keys(perCell).length,
      _population_note: "§6.1 gives each gate one share over the whole C2 population of the cell. The count above is what this pilot ran, not what §4.1's matrix admits — fifteen cells only at a full trap row, falling with n_lev and with §4.5-c's two removals.",
      c2_runs: pop.length,
      per_cell: perCell,
      pooled: {
        boot_failing: share(pop.filter((r) => r.gates?.boot === false).length, pop.length),
        core_failing: share(pop.filter((r) => r.gates?.core === false).length, pop.length),
      },
    }];
  })),
  not_filled_by_this_pilot: [
    'the per-gate failing shares of every cell this pilot did not run, and of every framework but the one it ran',
    "the checkpoint evidence the row also carries — the checkpoints at which a change hunk was left without a formatting-only verdict — which reads a field this pilot's traces do not record",
  ],
};

// ---- ROW: D condition set --------------------------------------------------------
// §7.5: "per FW: which of C0 and C2 reached n_D and therefore which conditions D
// was estimated on (§5.2-D), beside the green counts". §3.2 makes D primary on
// C0 AND C2, and §6.4's n_D floors a condition POOLED over D's Generation cells
// — the pooling the submission and green rates row publishes separately for the
// same reason. A row that names two conditions cannot be answered from a pilot
// that ran one, which is why this file reads several directories.
const N_D = { value: 10, row: "§6.4's n_D row — the minimum green runs per condition for D" };
const dConditionSet = {
  _row: "§7.5's D condition set row: which of C0 and C2 reached n_D, and therefore which conditions D was estimated on, beside the green counts.",
  n_D: N_D,
  per_framework: Object.fromEntries(frameworks.map((fw) => {
    const per = {};
    for (const cond of ['c0', 'c2']) {
      const mine = runs.filter((r) => r.framework === fw && r.type === 'Generation' && r.condition === cond);
      per[cond] = {
        runs: mine.length,
        green: mine.filter((r) => r.ended_green).length,
        cells_pooled: [...new Set(mine.map((r) => r.cell))].sort(),
        reaches_n_D: mine.filter((r) => r.ended_green).length >= N_D.value,
      };
    }
    const reached = Object.entries(per).filter(([, v]) => v.reaches_n_D).map(([c]) => c);
    return [fw, {
      ...per,
      conditions_D_was_estimated_on: reached,
      verdict: reached.length === 2
        ? 'both conditions reached n_D, so D is estimated on both (§5.2-D)'
        : reached.length === 1
          ? `only ${reached[0]} reached n_D, so D rests on one condition and §5.2-D's branch for that state applies`
          : `NEITHER condition reached n_D — ${per.c0.green} green at c0 and ${per.c2.green} at c2 against ${N_D.value} — so D is estimated on no condition here and §5.2-D takes its demotion branch. The count is over the Generation cells these pilots ran, pooled per condition, which is n_D's own unit.`,
    }];
  })),
  not_filled_by_this_pilot: [
    ...(conditions.includes('c0') && conditions.includes('c2') ? [] : ['one of C0 and C2 is missing from these traces, so the comparison the row exists for is not available']),
    'the Generation cells these pilots did not run, which change the pooled count n_D is read against',
  ],
};

const out = {
  _what: "§7.5's auxiliary view rows, as far as one pilot's traces fill them. §7.5 is read BESIDE the composite and not into it: nothing here is a score and no threshold is evaluated.",
  measured_by: 'tools/measure-aux-views.mjs',
  read_from: dirNames,
  _grain_note: dirNames.length > 1 ? 'Several pilots are read together because §7.5 states its grain at the condition and one pilot runs one condition. Each figure below still carries the grain it was read at.' : 'One pilot, so every per-condition figure is that pilot\'s condition.',
  traces_read: runs.length,
  frameworks,
  conditions,
  cells,
  rows: {
    submission_and_green_rates: submissionAndGreenRates,
    agent_steps_and_unhinted_phase: agentStepsAndUnhintedPhase,
    gate_evidence: gateEvidence,
    d_condition_set: dConditionSet,
  },
  rows_this_pilot_cannot_fill_at_all: [
    "every row that reads the Stage 4 multi-FW slice — non-degeneracy evidence, the inter-axis correlation over the n_panel points, d_min / d_near — because a single-framework pilot produces no cross-framework spread",
    "L1 saturation rate, which reads S_C1 under C1 at τ_max, and Δ_mix / pull-suppression rate, which read §3.5's mixed condition: this pilot ran neither arm",
    'D judge FN / FP rates and judged-instrument agreement, which are measured on authored pair sets rather than on runs (corpus/judge-conformance.json carries them)',
  ],
};

writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);

const t = out.rows.submission_and_green_rates.totals_over_this_pilot;
console.log(`${runs.length} trace(s) from ${dirNames.join(', ')}: ${frameworks.join(', ')} at ${conditions.join(', ')}, ${cells.length} cell(s)`);
console.log(`submitted at least once ${t.submitted_at_least_once.k}/${t.submitted_at_least_once.n}, ended green ${t.ended_green.k}/${t.ended_green.n}, green at an intermediate index only ${t.green_at_an_intermediate_index_but_not_the_highest.k}, stopped by a harness fault ${t.runs_a_harness_fault_stopped}`);
for (const fw of frameworks) {
  const a = out.rows.agent_steps_and_unhinted_phase.per_framework[fw];
  console.log(`${fw}: agent steps ${Object.values(a.agent_steps_per_run).slice(1).join('/')}; unhinted phase ${Object.values(a.achieved_unhinted_phase_steps).slice(1).join('/')} (min/p50/p90/max)`);
  console.log(`  never reached the ladder ${a.runs_that_never_reached_the_ladder.k}/${a.runs_that_never_reached_the_ladder.n}; crossed the green boundary and ended not_green ${a.crossed_the_green_boundary_and_ended_not_green.k}`);
  const g = out.rows.gate_evidence.per_framework[fw];
  console.log(`  gates over ${g.c2_runs} C2 run(s) in ${g.cells_in_each_gate_population} cell(s): boot failing ${g.pooled.boot_failing.k}, core failing ${g.pooled.core_failing.k}`);
}
for (const fw of frameworks) console.log(`D condition set (${fw}): ${out.rows.d_condition_set.per_framework[fw].verdict}`);
console.log(`run_limit aborts ${out.rows.agent_steps_and_unhinted_phase.run_limit_aborts.total}; ${out.rows_this_pilot_cannot_fill_at_all.length} row group(s) this pilot cannot fill at all`);
console.log(`${LF}wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(corpus\/)/, '$1')}`);
