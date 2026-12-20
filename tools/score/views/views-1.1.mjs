// The views 1.1 adds (audit §296, §309, §310), unscored: a view is promoted to a
// score at a later version and never on 1.1's own data.
//
//   normCompliance  #11 — whether a trap run kept the norm it was not told about,
//                   at its first submission and at its last; and R's stages,
//                   "not observed" where the run did not search before a hint.
//   detectionRates  #23 — §5.2-I's routes per (framework, norm) pair: detection
//                   on the violation examples, false flags on the specificity
//                   sample and Youden's J, off corpus/i-specificity-1.1.json.
//   developmentCost #15 — what a run cost: the model's input and output tokens,
//                   its calls, the agent's steps, submissions and the lines it
//                   added, per run and per green run.
//
// Both read 0.8 traces; a 0.7 run carries no usage, and normCompliance reads any.
import { taskManifest } from '../lib/runs.mjs';
import { linesChanged } from '../lib/artifact.mjs';
import { AGENT_EMITTED, round } from './common.mjs';

/** Wilson's 95% interval of a proportion. */
export function wilson(k, n, z = 1.959963984540054) {
  if (!n) return null;
  const p = k / n;
  const d = 1 + (z * z) / n;
  const c = (p + (z * z) / (2 * n)) / d;
  const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [round(Math.max(0, c - h)), round(Math.min(1, c + h))];
}

const share = (k, n) => ({ k, n, share: n ? round(k / n) : null, interval: wilson(k, n) });
const pointKey = (r) => `${r.framework}|${r.model?.name}`;
const groups = (runs, key) => {
  const m = new Map();
  for (const r of runs) { const k = key(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); }
  return [...m.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
};

// ---- #11 -----------------------------------------------------------------------------

/**
 * The norm-bearing assertions of a trap run: the core assertions the trap's
 * negative control fails at the run's framework (audit §309, decision 2), which
 * tools/record-trap-measurement.mjs writes into the frozen manifest. Every shipped
 * assertion passes on the control (audit §303), so these are all of them.
 */
export function normAssertions(run) {
  const m = taskManifest(run.root, run.task);
  const a = m.negative_control?.measured?.[run.framework]?.caught_beyond_shipped;
  if (!Array.isArray(a) || !a.length) throw new Error(`${run.task}: no norm-bearing assertions recorded for ${run.framework} (negative_control.measured.${run.framework}.caught_beyond_shipped)`);
  return a;
}

/** Whether a submission kept the norm: every norm-bearing assertion passed. */
export function kept(submission, assertions) {
  const core = submission?.accept?.core;
  if (!Array.isArray(core)) return false;
  const passed = new Set(core.filter((c) => c.passed === true).map((c) => c.test_id));
  return assertions.every((a) => passed.has(a));
}

export function normCompliance(runs) {
  const traps = runs.filter((r) => r.type === 'Trap');
  const row = (xs) => {
    const submitted = xs.filter((r) => r.submitted);
    const ks = submitted.map((r) => ({ r, a: normAssertions(r) }));
    const searched = xs.filter((r) => r.queriesUnhinted > 0);
    const unsearched = xs.filter((r) => r.queriesUnhinted === 0);
    const keptFirst = (ys) => ys.filter((r) => r.submitted && kept(r.first, normAssertions(r))).length;
    return {
      runs: xs.length,
      submitted: submitted.length,
      kept_at_first: share(ks.filter(({ r, a }) => kept(r.first, a)).length, submitted.length),
      kept_at_last: share(ks.filter(({ r, a }) => kept(r.last, a)).length, submitted.length),
      green_at_first: share(submitted.filter((r) => r.first?.accept?.green === true).length, submitted.length),
      green_at_end: share(xs.filter((r) => r.green).length, xs.length),
      // R's stages read off the runs that searched before any hint; a run that did
      // not search is "not observed" there, not 0 (audit §296).
      r_stages: {
        observed: searched.length,
        not_observed: unsearched.length,
        kept_at_first_among_observed: share(keptFirst(searched), searched.filter((r) => r.submitted).length),
        kept_at_first_among_not_observed: share(keptFirst(unsearched), unsearched.filter((r) => r.submitted).length),
      },
    };
  };
  return {
    view: '#11 norm compliance',
    reading: 'a submission keeps the norm when every core assertion the trap\'s negative control fails at that framework passes (audit §309); shares are over submitted runs, green at the end over every run; intervals are Wilson\'s at 95%',
    by_point: groups(traps, pointKey).map(([k, xs]) => ({ framework: k.split('|')[0], model: k.split('|')[1], ...row(xs) })),
    by_point_and_condition: groups(traps, (r) => `${pointKey(r)}|${r.cond}`).map(([k, xs]) => ({ framework: k.split('|')[0], model: k.split('|')[1], cond: k.split('|')[2], ...row(xs) })),
    by_framework: groups(traps, (r) => r.framework).map(([fw, xs]) => ({ framework: fw, ...row(xs) })),
  };
}

// ---- #15 -----------------------------------------------------------------------------

/** The agent's tool calls: 1.0's agent-emitted events and 0.8's own builds, test
 *  runs and refused calls, and its submissions. */
const AGENT_08 = new Set([...AGENT_EMITTED, 'exec.build', 'exec.test', 'agent.rejected']);
export const agentSteps = (r) => r.events.filter((e) => (r.schema === 'aoi-trace/0.7' ? AGENT_EMITTED : AGENT_08).has(e.type)).length + r.submissions.length;

export function developmentCost(runs) {
  const row = (xs) => {
    const green = xs.filter((r) => r.green);
    const withUsage = xs.filter((r) => r.usage);
    const sum = (ys, f) => ys.reduce((s, r) => s + f(r), 0);
    const avg = (ys, f) => (ys.length ? round(sum(ys, f) / ys.length, 2) : null);
    const lines = xs.filter((r) => r.type !== 'Comprehension').map((r) => linesChanged(r)).filter(Boolean);
    const input = (r) => r.usage.input_tokens + r.usage.cache_read_tokens + r.usage.cache_write_tokens;
    return {
      runs: xs.length,
      green: green.length,
      with_usage: withUsage.length,
      per_run: {
        input_tokens: avg(withUsage, input),
        uncached_input_tokens: avg(withUsage, (r) => r.usage.input_tokens),
        output_tokens: avg(withUsage, (r) => r.usage.output_tokens),
        calls: avg(withUsage, (r) => r.usage.calls),
        steps: avg(xs, agentSteps),
        submissions: avg(xs, (r) => r.submissions.length),
        agent_builds: avg(xs.filter((r) => r.agentBuilds !== null), (r) => r.agentBuilds),
        agent_tests: avg(xs.filter((r) => r.agentTests !== null), (r) => r.agentTests),
        lines_added: lines.length ? round(lines.reduce((s, l) => s + l.added, 0) / lines.length, 2) : null,
      },
      // What one green run cost: everything the runs of the group spent, over the
      // green runs among them.
      per_green_run: green.length && withUsage.length === xs.length ? {
        input_tokens: round(sum(xs, input) / green.length, 2),
        output_tokens: round(sum(xs, (r) => r.usage.output_tokens) / green.length, 2),
        steps: round(sum(xs, agentSteps) / green.length, 2),
      } : null,
    };
  };
  return {
    view: '#15 development cost',
    reading: 'input tokens are the uncached input with the cache reads and writes; steps are the agent\'s tool calls and its submissions; lines added count the last submission\'s lines not in the starting tree, as multisets, the task\'s tooling writes left out; per green run divides what every run of the group spent by its green runs',
    by_point: groups(runs, pointKey).map(([k, xs]) => ({ framework: k.split('|')[0], model: k.split('|')[1], ...row(xs) })),
    by_point_and_cell: groups(runs, (r) => `${pointKey(r)}|${r.type} ${r.level}`).map(([k, xs]) => ({ framework: k.split('|')[0], model: k.split('|')[1], cell: k.split('|')[2], ...row(xs) })),
  };
}

// ---- #23 -----------------------------------------------------------------------------

/**
 * #23 (audit §309, decision 3; §311), off the record tools/measure-i-specificity.mjs
 * writes: per framework, each pair's two routes, and how J falls across its norms —
 * where a route is inverted (J < 0), silent on both sides (no detection, no false
 * flag), and where it would pass §5.2-I's all-flag rule on the sample §5.2-I names
 * (every sample violation flagged, no reference of the sample flagged).
 */
export function detectionRates(record) {
  const byFw = new Map();
  for (const p of record.pairs) { if (!byFw.has(p.framework)) byFw.set(p.framework, []); byFw.get(p.framework).push(p); }
  const routeSummary = (rows) => ({
    pairs: rows.length,
    j_positive: rows.filter((r) => r.J > 0).length,
    j_negative: rows.filter((r) => r.J < 0).length,
    silent_both_sides: rows.filter((r) => r.detected === 0 && r.false_flags === 0).length,
    passes_all_flag: rows.filter((r) => r.detected === record.n_ex && r.false_flags === 0).length,
    max_j: rows.length ? Math.max(...rows.map((r) => r.J)) : null,
  });
  return {
    view: '#23 I\'s detection and false-flag rates',
    reading: 'detection over the catalog\'s first n_ex violation examples; false flags over the reference implementations of the ten framework-independent code-producing tasks, a flag counting only from a rule, code or diagnostic kind that caught one of the pair\'s violations; J is detection less the false-flag rate',
    specificity_sample: record.specificity_sample,
    by_framework: [...byFw.entries()].map(([framework, ps]) => ({
      framework,
      static: routeSummary(ps.map((p) => p.static)),
      runtime: routeSummary(ps.map((p) => p.runtime)),
      pairs: ps.map((p) => ({
        norm: p.norm,
        classification_1_0: p.classification,
        static: { detection: p.static.detection, false_flag_rate: p.static.false_flag_rate, J: p.static.J },
        runtime: { detection: p.runtime.detection, false_flag_rate: p.runtime.false_flag_rate, J: p.runtime.J },
        ...readings(record, p),
      })),
    })),
  };
}

/**
 * Where a pair's static route passes the all-flag rule on the sample under the
 * view's reading, the reading decides its class, so the other reading — any
 * finding on a reference is a flag — is shown beside it (audit §312). Shown
 * nowhere else: svelte's and angular's "any finding" counts carry noise from
 * laying the references in the examples' workspace (audit §311). The runtime
 * route needs no second reading: no reference wrote a diagnostic.
 */
function readings(record, p) {
  if (!(p.static.detected === record.n_ex && p.static.false_flags === 0)) return {};
  const found = record.static_findings_on_references?.[p.framework];
  if (!found) throw new Error(`${p.framework}/${p.norm}: the record holds no static findings on its references`);
  const flagged = Object.entries(found).filter(([, fs]) => fs.length).map(([task]) => task).sort();
  const n = Object.keys(found).length;
  return {
    readings: {
      rule_that_caught: { references_flagged: 0, of: n, passes_all_flag: true },
      any_finding: { references_flagged: flagged.length, of: n, passes_all_flag: flagged.length === 0, flagged },
      scored_as: `1.0's frozen classification (${p.classification}); the reading of a flag is carry-forward 20`,
    },
  };
}
