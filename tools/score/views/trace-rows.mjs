// §7.5 rows read off Stage 5's traces (and, for wall clock, the run ledger).
// Each builder takes the runs of every point and returns the row: its grain,
// its figures per framework, and the readings it took where the row's text left
// the implementer a choice (published with the row so a reader can check them).
import {
  state, isState, FRAMEWORKS, mean, dist, round, pointsByFramework, overPoints, share, groupBy,
  cellOf, isComprehension, ladderLive, stepTypes, UNCHANGING,
} from './common.mjs';
import { checkpointVerdicts } from '../axes/gates.mjs';

const r4 = (v) => (isState(v) ? v : { value: round(v.value), between_model_sd: round(v.between_model_sd) });
const firstGreen = (r) => r.first?.accept?.green === true;
const highestStep = (r) => r.hints.reduce((m, h) => Math.max(m, h.step), 0);
const agentSteps = (r) => r.events.filter((e) => stepTypes(r).has(e.type)).length;

/** Pooled k / n at the framework grain, beside the mean over points. */
function pooled(points, inPop, hit) {
  const all = [...points.values()].flat().filter(inPop);
  return { k: all.filter(hit).length, n: all.length };
}

/** A share computed per point and published at the framework grain. */
function shareRow(points, inPop, hit, why) {
  const v = overPoints(points, (rs) => share(rs.filter(inPop).filter(hit).length, rs.filter(inPop).length), { why });
  return { ...r4(v), ...pooled(points, inPop, hit) };
}

// ---- FPSR (§7.5, L817) --------------------------------------------------------------
export function fpsr(runs) {
  const byFw = pointsByFramework(runs);
  const unitMean = (rs, conds) => {
    const units = groupBy(rs.filter((r) => !isComprehension(r) && conds.includes(r.cond)), (r) => `${cellOf(r)}|${r.cond}`);
    if (!units.size) return null;
    return mean([...units.values()].map((xs) => share(xs.filter(firstGreen).length, xs.length)));
  };
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = byFw.get(fw);
    if (!pts) continue;
    out[fw] = {
      c2_c3: r4(overPoints(pts, (rs) => unitMean(rs, ['c2', 'c3']))),
      c2: r4(overPoints(pts, (rs) => unitMean(rs, ['c2']))),
      c3: r4(overPoints(pts, (rs) => unitMean(rs, ['c3']))),
      runs: pooled(pts, (r) => !isComprehension(r) && (r.cond === 'c2' || r.cond === 'c3'), firstGreen),
    };
  }
  return {
    row: 'FPSR', line: 817,
    grain: 'per framework; the uniform mean over its (cell × condition) units under C2 and C3, as §7.1 aggregates §5.2-P\'s pass@1, with C2 and C3 beside it',
    readings: [
      'the row states no grain; the framework grain is the table default (the user\'s decision of 2026-12-13), and the units are aggregated by §7.1\'s rule because the row names §5.2-P\'s statistic',
      'Comprehension is outside the population: at 0.9 the Comprehension cells run without entering any view (corpus/stage-4-0.9.json, publication_duties)',
    ],
    frameworks: out,
  };
}

// ---- Effective context consumption (§7.5, L818) -------------------------------------
export function effectiveContext(runs) {
  const byFw = pointsByFramework(runs);
  const tokens = (rs, cond) => rs.filter((r) => r.cond === cond).reduce((s, r) => s + r.opens.reduce((t, o) => t + (o.tokens ?? 0), 0), 0);
  const c1Opens = runs.filter((r) => r.cond.startsWith('c1-')).reduce((s, r) => s + r.opens.length, 0);
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = byFw.get(fw);
    if (!pts) continue;
    out[fw] = {
      c2: { ...r4(overPoints(pts, (rs) => tokens(rs, 'c2'))), opens: [...pts.values()].flat().filter((r) => r.cond === 'c2').reduce((s, r) => s + r.opens.length, 0) },
      c1: c1Opens === 0
        ? state('zeroByConstruction', 'C1 has no pull channel (§3.2: pull none), so no doc.open can occur in its runs')
        : { opens: c1Opens },
      cmix: state('notRun', 'Stage 5\'s allocation runs no C-mix cell; the C-mix arm of Stage 4 (p25, react) is the Δ_mix / pull-suppression row\'s'),
    };
  }
  return {
    row: 'Effective context consumption', line: 818,
    grain: 'per framework and condition: the doc.open token total over the condition\'s runs, the mean over the framework\'s two points of each point\'s total',
    readings: ['a total is a per-point quantity under the model_axis reading, so the framework figure is the mean of the two points\' totals; the pooled count of doc.open events is beside it'],
    frameworks: out,
  };
}

// ---- Ladder-step distribution (§7.5, L819) ------------------------------------------
export function ladderSteps(runs) {
  const byFw = pointsByFramework(runs);
  const steps = [0, 1, 2, 3];
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = byFw.get(fw);
    if (!pts) continue;
    out[fw] = {};
    for (const cond of ['c2', 'c3']) {
      const inPop = (r) => ladderLive(r) && r.cond === cond;
      out[fw][cond] = {
        n: [...pts.values()].flat().filter(inPop).length,
        shares: Object.fromEntries(steps.map((s) => [s, r4(overPoints(pts, (rs) => share(rs.filter(inPop).filter((r) => highestStep(r) === s).length, rs.filter(inPop).length)))])),
      };
    }
  }
  return {
    row: 'Ladder-step distribution', line: 819,
    grain: 'per framework and condition (C2, C3): the share of runs whose highest ladder step reached is 0, 1, 2 or 3, over the runs the ladder is live in (code tasks; §2.3 keeps it out of Comprehension)',
    readings: ['the scored runs of the conditions the ladder fires under are taken as the code-task runs of C2 and C3: a Comprehension run is not scored at 0.9 and the ladder does not fire in it'],
    frameworks: out,
  };
}

// ---- R1_gap (§7.5, L821) ------------------------------------------------------------
export function r1Gap(runs) {
  const byFw = pointsByFramework(runs);
  const inPop = (r) => r.type === 'Trap' && highestStep(r) >= 1;
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = byFw.get(fw);
    if (!pts) continue;
    out[fw] = shareRow(pts, inPop, (r) => r.green, 'no trap run received a ladder step');
  }
  return {
    row: 'R1_gap', line: 821,
    grain: 'per framework: of the trap runs whose highest injected step was 1 or more, the share that reached green',
    readings: [
      'the numerator is every run of the denominator that reached green, whatever step it reached after step 1',
      'the row states no grain; the framework grain is the table default',
    ],
    frameworks: out,
  };
}

// ---- Submission and green rates (§7.5, L827) ----------------------------------------
export function submissionAndGreen(runs) {
  const byFw = pointsByFramework(runs);
  const intermediateGreen = (r) => r.submissions.some((s) => s.accept?.green) && !r.green;
  const capped = (r) => !isComprehension(r) && r.submissions.length >= (r.knobs?.n_sub ?? 10) && !r.green;
  const unaided = (r) => r.hints.length === 0;
  const rowFor = (pts, inUnit) => ({
    submitted: shareRow(pts, inUnit, (r) => r.submitted),
    green: shareRow(pts, inUnit, (r) => r.green),
    green_at_an_intermediate_index_not_at_the_highest: shareRow(pts, inUnit, intermediateGreen),
    unaided_ended_by_the_submission_cap_without_green: [...pts.values()].flat().some((r) => inUnit(r) && isComprehension(r))
      ? state('notApplicable', 'a Comprehension run is capped at one submission by §0.3, not by n_sub')
      : { ...shareRow(pts, (r) => inUnit(r) && unaided(r), capped, 'no unaided run'), denominator: 'the unaided runs of the unit' },
    harness_fault: {
      aborted: [...pts.values()].flat().filter((r) => inUnit(r) && r.stop_reason === 'harness_fault' && r.status === 'aborted').length,
      green_after_the_verdict: [...pts.values()].flat().filter((r) => inUnit(r) && r.stop_reason === 'harness_fault' && r.status === 'green').length,
    },
  });
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = byFw.get(fw);
    if (!pts) continue;
    const all = [...pts.values()].flat();
    const units = [...groupBy(all, (r) => `${cellOf(r)}|${r.cond}`).keys()].sort();
    out[fw] = {
      units: Object.fromEntries(units.map((u) => [u, rowFor(pts, (r) => `${cellOf(r)}|${r.cond}` === u)])),
      generation_pooled_per_condition: Object.fromEntries(
        [...new Set(all.filter((r) => r.type === 'Generation').map((r) => r.cond))].sort()
          .map((c) => [c, rowFor(pts, (r) => r.type === 'Generation' && r.cond === c)]),
      ),
    };
  }
  return {
    row: 'Submission and green rates', line: 827,
    grain: 'per framework, cell and condition, with the Generation cells pooled per condition beside them (n_D\'s unit); the harness_fault counts at the same grain, split by how the run ended',
    readings: [
      'green is read at the run\'s end (§0.3\'s row); "green at an intermediate index but not at the highest" is a run with a green exec.accept whose run ended not green',
      'the cap-ended share is over the unaided runs (no hint.given) of code tasks that spent n_sub submissions without a green verdict',
    ],
    frameworks: out,
  };
}

// ---- exec.test invocations (§7.5, L829) ---------------------------------------------
export function execTest(runs) {
  const byFw = pointsByFramework(runs);
  const execByAgent = runs.reduce((s, r) => s + r.events.filter((e) => e.type === 'exec.test').length, 0);
  // Every exec.build is the harness's own build at a submission (carry-forward 8): as
  // many as there are snapshots, each following one.
  // From aoi-trace/0.8 the harness's builds are harness.build, and exec.build is the agent's.
  const harnessBuilds = runs.every((r) => r.events.filter((e) => e.type === 'exec.build').length === r.submissions.length);
  const zeroExec = execByAgent === 0 && harnessBuilds
    ? state('zeroByConstruction', 'the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness\'s build at a submission (carry-forward 8)')
    : null;
  const regressed = (r) => {
    const seen = new Set();
    for (const s of r.submissions) {
      for (const a of s.accept?.core ?? []) {
        if (a.passed) seen.add(a.test_id);
        else if (seen.has(a.test_id)) return true;
      }
    }
    return false;
  };
  const c2gen = (r) => r.type === 'Generation' && r.cond === 'c2';
  const c2genSub = (r) => c2gen(r) && r.submitted;
  const firstSubAt = (r) => r.first?.at ?? Infinity;
  const hintBeforeFirst = (r) => r.hints.some((h) => h.at < firstSubAt(r));
  const stepBeforeFirst = (r) => r.hints.filter((h) => h.at < firstSubAt(r)).reduce((m, h) => Math.max(m, h.step), 0);
  const firstNotEvidential = (r) => {
    const v = checkpointVerdicts(r, { writesFor: (x) => x.toolingWrites });
    const first = v.find((c) => c.kind === 'submission');
    return first ? first.evidential === false : false;
  };
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = byFw.get(fw);
    if (!pts) continue;
    out[fw] = {
      exec_test_per_run: zeroExec ?? { note: 'agent exec.test events found' },
      intermediate_index_regressions: { ...shareRow(pts, (r) => !isComprehension(r) && r.submissions.length >= 2, regressed, 'no run made two submissions'), population: 'code-task runs with two or more submissions' },
      c2_generation_with_a_first_submission: {
        any_exec: zeroExec ?? null,
        exec_test: zeroExec ?? null,
        exec_build: zeroExec ?? null,
        hint_given_before_the_first_submission: {
          any: shareRow(pts, c2genSub, hintBeforeFirst),
          by_step_reached: Object.fromEntries([1, 2, 3].map((s) => [s, shareRow(pts, c2genSub, (r) => stepBeforeFirst(r) === s)])),
        },
        first_checkpoint_not_evidential: shareRow(pts, c2genSub, firstNotEvidential),
      },
      c2_generation_with_no_first_submission: shareRow(pts, c2gen, (r) => !r.submitted),
    };
  }
  return {
    row: 'exec.test invocations', line: 829,
    grain: 'per framework: the per-run exec.test distribution, the intermediate-index regressions, and the pre-submission shares over the C2 Generation runs that have a first submission (the C2 Generation runs with none beside them)',
    readings: [
      'an intermediate-index regression is a core assertion that passed at one submission and failed at a later one; the share is over the code-task runs that made two or more submissions',
      'evidential is §2.2\'s predicate as the scorer computes it from the kept checkpoint trees (tools/score/lib/evidential.mjs), not the harness\'s all-true flag (carry-forward 8)',
    ],
    frameworks: out,
  };
}

// ---- Agent steps and unhinted phase (§7.5, L830), the trace-side items ---------------
/**
 * §2.3's two detections, counted by the trace predicates rather than off hint.given:
 * the idle detection — N_idle agent steps since the start, the last submission or
 * the last idle detection, before the first green; the stall detection — N_stall
 * consecutive submissions whose green distance did not shrink from its immediate
 * predecessor's, before the first green. Mirrors tools/harness.mjs's loop as it
 * ran at 0.9; a run made under 1.1's unit is replayed by detections08.
 */
export function detections(r) {
  if (r.knobs?.idle_counts === 'unchanging_steps') return detections08(r);
  const AGENT_EMITTED = stepTypes(r);
  const nIdle = r.knobs?.N_idle ?? 10;
  const nStall = r.knobs?.N_stall ?? 3;
  let inv = 0;
  let idleSince = 0;
  let prev = null;
  let stall = 0;
  let green = false;
  let idle = 0;
  let stalls = 0;
  for (const e of r.events) {
    if (AGENT_EMITTED.has(e.type)) inv += 1;
    if (e.type === 'artifact.snapshot') idleSince = inv;
    if (e.type === 'exec.accept') {
      const d = (e.core ?? []).filter((a) => !a.passed).length;
      const shrank = prev === null || d < prev;
      prev = d;
      if (e.green === true) green = true;
      if (shrank) stall = 0;
      else if (!green) { stall += 1; if (stall >= nStall) { stall = 0; stalls += 1; } }
    }
    if (AGENT_EMITTED.has(e.type) && !green && inv - idleSince >= nIdle) { idleSince = inv; idle += 1; }
  }
  return { idle, stall: stalls };
}

/**
 * 1.1's §2.3 (audit §294, §301, §318), as tools/harness.mjs runs it under
 * unchanging_steps: the idle count is the consecutive steps that change nothing,
 * reset by a write, an agent exec.* or a submission; either detection resets both
 * counts; neither fires from the first green on, read on the core set's verdict.
 */
export function detections08(r) {
  const nIdle = r.knobs?.N_idle ?? 10;
  const nStall = r.knobs?.N_stall ?? 3;
  let idleCount = 0;
  let stall = 0;
  let prev = null;
  let green = false;
  let idle = 0;
  let stalls = 0;
  for (const e of r.events) {
    if (e.type === 'exec.accept') {
      const core = e.core ?? [];
      const d = core.filter((a) => !a.passed).length;
      const shrank = prev === null || d < prev;
      prev = d;
      if (e.green === true || (core.length > 0 && d === 0)) green = true;
      if (shrank) stall = 0;
      else if (!green) { stall += 1; if (stall >= nStall) { stall = 0; idleCount = 0; stalls += 1; } }
    } else if (e.type === 'artifact.snapshot' || e.type === 'gen.edit' || e.type === 'exec.build' || e.type === 'exec.test') {
      idleCount = 0;
    } else if (UNCHANGING.has(e.type)) {
      idleCount += 1;
      if (!green && idleCount >= nIdle) { idleCount = 0; stall = 0; idle += 1; }
    }
  }
  return { idle, stall: stalls };
}

export function agentSteps_(runs, { wallClock = () => null } = {}) {
  const byFw = pointsByFramework(runs);
  const code = (r) => !isComprehension(r);
  const unhintedLength = (r) => {
    const first = r.hints[0]?.at ?? Infinity;
    return r.events.filter((e, i) => i < first && stepTypes(r).has(e.type)).length;
  };
  const boundaryAt = (r) => r.submissions.find((s) => s.accept?.green)?.accept.at ?? null;
  const crossedThenNotGreen = (r) => boundaryAt(r) !== null && !r.green;
  const postBoundarySteps = (r) => r.events.filter((e, i) => i > boundaryAt(r) && stepTypes(r).has(e.type)).length;
  // The trace predicates and the injections agree up to the ladder's exhaustion: a
  // task with a norm has three steps to inject, a task without one has step 1 alone
  // (steps 2 and 3 state the norm; tools/harness.mjs's inject), and a detection past
  // the last injectable step injects nothing and still counts (§2.3).
  const mismatch = runs.filter((r) => ladderLive(r)).filter((r) => {
    const d = detections(r);
    const injectable = r.norm ? 3 : 1;
    return r.hints.length !== Math.min(d.idle + d.stall, injectable);
  });
  const uninjected = runs.filter((r) => ladderLive(r)).reduce((s, r) => { const d = detections(r); return s + (d.idle + d.stall - r.hints.length); }, 0);
  const out = {};
  const pooledTrig = { idle: { fired: 0, live: 0 }, stall: { fired: 0, live: 0 } };
  for (const fw of FRAMEWORKS) {
    const pts = byFw.get(fw);
    if (!pts) continue;
    const all = [...pts.values()].flat();
    const crossed = all.filter(crossedThenNotGreen);
    const walls = all.filter(code).map((r) => wallClock(r)).filter((x) => x !== null);
    const live = all.filter(ladderLive);
    const fired = (kind) => live.filter((r) => detections(r)[kind] > 0).length;
    for (const k of ['idle', 'stall']) { pooledTrig[k].fired += fired(k); pooledTrig[k].live += live.length; }
    out[fw] = {
      agent_steps_per_run: dist(all.filter(code).map(agentSteps)),
      unhinted_phase_length: { ...dist(live.map(unhintedLength)), population: 'the runs the ladder is live in (code tasks under C2 and C3)' },
      crossed_the_green_boundary_and_ended_not_green: {
        ...shareRow(pts, code, crossedThenNotGreen),
        post_boundary_agent_steps: crossed.length ? dist(crossed.map(postBoundarySteps)) : state('notDefined', 'no run crossed the green boundary and ended not_green'),
      },
      aborted_on_run_limit: (() => {
        const ab = all.filter((r) => r.status === 'aborted' && r.stop_reason !== 'harness_fault');
        // The breakdown needs the ceiling that bound, which a 0.9 trace does not carry;
        // with no such run there is nothing to break down, and a run would stop this.
        if (ab.length) throw new Error(`${fw}: ${ab.length} run(s) aborted on run_limit, and the trace names no ceiling to break them down by`);
        return { runs: 0, by_ceiling: { wall_clock: 0, tokens: 0, tool_calls: 0 } };
      })(),
      wall_clock_minutes: walls.length ? dist(walls) : state('notMeasured', 'the traces carry no time and no ledger entry was joined'),
      trigger_firing: {
        live_runs: live.length,
        idle: { ...shareRow(pts, ladderLive, (r) => detections(r).idle > 0) },
        stall: { ...shareRow(pts, ladderLive, (r) => detections(r).stall > 0) },
        union: { ...shareRow(pts, ladderLive, (r) => { const d = detections(r); return d.idle + d.stall > 0; }) },
      },
    };
  }
  const annotation = (k) => (pooledTrig[k].fired === 0 ? 'never fired' : pooledTrig[k].fired === pooledTrig[k].live ? 'fired in every run' : null);
  return {
    row: 'Agent steps and unhinted phase', line: 830,
    grain: 'per framework (distributions pooled over the framework\'s two points, which hold equal run counts); the trigger annotations over the version\'s live runs pooled across frameworks',
    readings: [
      'an agent step is one agent-emitted event (§2.2: agent.step, gen.edit, retrieval.query, doc.open); the submission is harness-emitted and costs none (§2.3)',
      'the unhinted phase\'s achieved length is the agent steps before the first hint.given, or the whole run where none was injected, over the runs the ladder is live in',
      'the green boundary is the first exec.accept reporting green (§2.3); "crossed and ended not_green" is a run past that boundary whose run ended not green',
      'the detections are counted by §2.3\'s trace predicates as tools/harness.mjs applies them (idle: N_idle agent steps since the start, the last submission or the last idle detection; stall: N_stall consecutive non-shrinking submissions), before the first green',
      'wall clock is the ledger\'s harness_ms for the run\'s entry (the traces carry no time); a sonnet trace path with two entries takes the re-run\'s (at or after 2026-12-07T19:50:00Z, audit §261)',
    ],
    detections_agree_with_injections: mismatch.length === 0 ? true : mismatch.map((r) => r.file),
    detections_past_the_last_injectable_step: uninjected,
    version_grain: {
      trigger_annotations: { idle: annotation('idle'), stall: annotation('stall'), pooled: pooledTrig },
    },
    frameworks: out,
  };
}
export { agentSteps_ as agentStepsRow };
