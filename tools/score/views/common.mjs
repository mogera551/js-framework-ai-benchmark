// What every §7.5 row builder shares: the named states a row publishes instead
// of a number, the framework grain, and the small statistics.
//
// THE GRAIN (the user's decision, 2026-12-13). A row publishes framework values
// only: §7.2 says "Single-model values are never published", and the registry's
// model_axis reading computes every view per framework × model point with the
// framework's value the uniform mean over its points and the between-model
// variance beside it. So a row computes its quantity per point and publishes
// the mean over the framework's points with the between-model sd. A point-level
// figure appears only where a row names the point grain (R's observation counts,
// the inter-axis correlation's unit), and never a point's composite or axis.
//
// THE STATES (the user's decision, 2026-12-13). A quantity that is not a number
// at this version is published as a state with its reason, never as 0:
//   not defined           — the statistic has no value on the population it was
//                           asked of (an empty denominator, a constant regressor)
//   zero by construction  — the instrument cannot produce a non-zero value, so a
//                           0 would be a property of the harness and not a
//                           measurement (carry-forward 8)
//   not measured          — no instrument was run or exists for it at 0.9
//   not run at Stage 5    — the condition or arm is not in Stage 5's allocation
//   not applicable        — a registered reading or demotion takes the row out
export const STATES = Object.freeze({
  notDefined: 'not defined',
  zeroByConstruction: 'zero by construction (not a measurement)',
  notMeasured: 'not measured',
  notRun: 'not run at Stage 5',
  notApplicable: 'not applicable',
});

export const state = (kind, reason) => ({ state: STATES[kind] ?? kind, reason });
export const isState = (x) => x !== null && typeof x === 'object' && typeof x.state === 'string';

export const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'];

export const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
export const sampleSd = (xs) => {
  if (xs.length < 2) return null;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
};
export const quantile = (sorted, q) => {
  if (!sorted.length) return null;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
};
/** A distribution's summary: n, min, quartiles, p90, max, mean. */
export function dist(xs) {
  const s = [...xs].sort((a, b) => a - b);
  if (!s.length) return { n: 0 };
  return { n: s.length, min: s[0], p25: quantile(s, 0.25), median: quantile(s, 0.5), p75: quantile(s, 0.75), p90: quantile(s, 0.9), max: s.at(-1), mean: mean(s) };
}
/** A count histogram: value → share, over the runs given. */
export function histogram(xs) {
  const h = {};
  for (const x of xs) h[x] = (h[x] ?? 0) + 1;
  return Object.fromEntries(Object.entries(h).sort((a, b) => Number(a[0]) - Number(b[0])).map(([k, v]) => [k, { k: v, share: v / xs.length }]));
}

export const round = (x, d = 4) => (x === null || x === undefined || isState(x) ? x : Number(x.toFixed(d)));

/** The framework × model points of a run list: Map framework → Map model → runs. */
export function pointsByFramework(runs) {
  const by = new Map();
  for (const r of runs) {
    if (!by.has(r.framework)) by.set(r.framework, new Map());
    const m = by.get(r.framework);
    const model = r.model?.name ?? r.model;
    if (!m.has(model)) m.set(model, []);
    m.get(model).push(r);
  }
  return by;
}

/**
 * A framework's value of a per-point statistic: the uniform mean over its points
 * and the between-model sd. `f(runs)` returns a number, null where the statistic
 * has no value on that point's population, or a state. Any point without a value
 * leaves the framework without one, and the state says how many points lacked it.
 */
export function overPoints(points, f, { why = 'the population is empty' } = {}) {
  const vals = [...points.values()].map((rs) => f(rs));
  const bad = vals.filter((v) => v === null || v === undefined || isState(v));
  if (bad.length) {
    const st = bad.find(isState);
    if (st && bad.every((v) => isState(v) && v.state === st.state)) return st;
    return state('notDefined', `${why} at ${bad.length} of the framework's ${vals.length} points`);
  }
  return { value: mean(vals), between_model_sd: sampleSd(vals) };
}

/** A share's pooled count at the framework grain: k and n summed over its points. */
export const share = (k, n) => (n ? k / n : null);

/** Group runs by a key function. */
export function groupBy(xs, key) {
  const m = new Map();
  for (const x of xs) {
    const k = key(x);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(x);
  }
  return m;
}

export const cellOf = (r) => `${r.type} ${r.level}`;
export const isComprehension = (r) => r.type === 'Comprehension';
/** §2.3: the ladder fires under C2 and C3 alone, and never in a Comprehension run. */
export const ladderLive = (r) => (r.cond === 'c2' || r.cond === 'c3') && !isComprehension(r);
/** §2.2's agent-emitter events: §2.3's step unit (the submission is harness-emitted). */
export const AGENT_EMITTED = new Set(['agent.step', 'gen.edit', 'retrieval.query', 'doc.open']);
// aoi-trace/0.8 (1.1): the agent's own exec.build and exec.test and a refused call
// are agent steps too; a 0.7 trace's exec.build was the harness's own build.
export const AGENT_EMITTED_08 = new Set([...AGENT_EMITTED, 'exec.build', 'exec.test', 'agent.rejected']);
/** The event types that are agent steps in this run's trace. */
export const stepTypes = (r) => (r.schema === 'aoi-trace/0.8' ? AGENT_EMITTED_08 : AGENT_EMITTED);
/** 1.1's §2.3: the steps that change nothing, which N_idle counts under unchanging_steps. */
export const UNCHANGING = new Set(['agent.step', 'retrieval.query', 'doc.open', 'agent.rejected']);
