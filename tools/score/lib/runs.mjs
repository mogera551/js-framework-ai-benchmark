// Scoring's data layer: run records read off the traces, joined to the frozen
// task data (audit §256).
//
// Everything a scored quantity reads off a run passes through here, so that each
// axis reads one record shape and the trace's event order is interpreted in one
// place. The record carries what the trace carries and nothing the rules must
// decide: the harness applied §2.2's 0.8 rule (a tree that does not build carries
// every core entry failed) before it wrote the trace, since §255, and this layer
// checks the trace agrees with itself rather than re-applying a rule.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const TRACE_SCHEMA = 'aoi-trace/0.7';
/** The schemas a run record is read from: the first measurement's, and 1.1's (audit §301). */
export const TRACE_SCHEMAS = new Set(['aoi-trace/0.7', 'aoi-trace/0.8']);

/** The condition label of §3's grid, off the header's (tau, pull). */
export function conditionLabel({ tau, pull }) {
  if (pull === 'none') return tau === 0 ? 'c0' : `c1-${tau}`;
  if (pull === 'clean') return tau === 0 ? 'c2' : 'cmix';
  if (pull === 'adversarial') return 'c3';
  throw new Error(`no condition for tau ${tau}, pull ${pull}`);
}

const manifestCache = new Map();
/**
 * The task's shipped test paths (§2.2). Up to 0.7, the files its runner manifest
 * names under src/. From 1.1 a task's shipped tests are laid into the tree from
 * tasks/<task>/shipped/<framework>/files — tests/ and the runner's configuration
 * (audit §303) — so for a 0.8 trace they are those files, read off the task. A 0.7
 * trace is read as before, so the first measurement's values do not move.
 */
export function shippedTestPaths(task, { root = null, framework = null, schema = TRACE_SCHEMA } = {}) {
  if (schema !== TRACE_SCHEMA && task.runner_manifest?.config_in_tree && root && framework) {
    const dir = join(root, 'tasks', task.id, 'shipped', framework, 'files');
    const out = [];
    const walk = (d, rel) => {
      if (!existsSync(d)) return;
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = rel ? `${rel}/${e.name}` : e.name;
        if (e.isDirectory()) walk(join(d, e.name), p); else out.push(p);
      }
    };
    walk(dir, '');
    return out.sort();
  }
  const d = task.runner_manifest?.discovers;
  if (typeof d !== 'string') return [];
  return d.split(/[ ,]+/).filter((w) => w.startsWith('src/') && (w.includes('.test.') || w.includes('.spec.')));
}

export function taskManifest(root, id) {
  const key = `${root}|${id}`;
  if (!manifestCache.has(key)) {
    const p = join(root, 'tasks', id, 'task.json');
    if (!existsSync(p)) throw new Error(`no tasks/${id}/task.json`);
    manifestCache.set(key, JSON.parse(readFileSync(p, 'utf8')));
  }
  return manifestCache.get(key);
}

/**
 * One run's record, read off its trace and its task. `file` is the trace's path
 * (its basename keys the run; a run directory is one model point's).
 */
export function runRecord({ trace, file, root, path = null }) {
  const t = trace;
  if (!TRACE_SCHEMAS.has(t.schema)) throw new Error(`${file}: schema ${t.schema}, not one of ${[...TRACE_SCHEMAS].join(', ')}`);
  // Which event carries the harness's build of a submission: exec.build up to
  // 0.7, harness.build from 0.8, where exec.build is the agent's (carry-forward 8).
  const harnessBuild = t.schema === 'aoi-trace/0.7' ? 'exec.build' : 'harness.build';
  if (!Array.isArray(t.events) || t.events.at(-1)?.type !== 'run.end') throw new Error(`${file}: a trace that does not end in run.end`);
  const r = t.run;
  const task = taskManifest(root, r.task.id);
  const end = t.events.at(-1);
  const rec = {
    file,
    path,
    root,
    task: r.task.id,
    type: task.type,
    level: task.level,
    framework: r.framework.name,
    model: r.model,
    cond: conditionLabel(r.condition),
    tau: r.condition.tau,
    pull: r.condition.pull,
    variant: r.prompt_variant,
    // The header's own side label. The harness writes it as the constant "public"
    // (audit §272), so a side is read from variant against the task's split, never
    // from this; it is carried so the publication can count where the two differ.
    header_variant: r.task.variant,
    seed: r.seed,
    trial: r.trial,
    // A stage of a continuous-change series (audit §327): { id, stage, stages, … }, or null.
    series: r.series ?? null,
    index_version: r.index_version,
    stamps: r.components,
    knobs: r.knobs,
    given: task.given ?? [],
    toolingWrites: task.handed_over_in?.tooling_writes?.[r.framework.name] ?? [],
    norm: task.targets_norm ?? task.turns_on_norm ?? null,
    shippedTests: shippedTestPaths(task, { root, framework: r.framework.name, schema: t.schema }),
    schema: t.schema,
    core_assertions: task.core_assertions ?? [],
    status: end.status,
    green: end.status === 'green',
    stop_reason: end.stop_reason ?? null,
    gates: end.gates,
    checkpoints: end.checkpoints,
    submissions: [],
    hints: [],
    queries: 0,
    // The queries of the phase before the first hint.given: R1's evidence (§5.2-R).
    queriesUnhinted: 0,
    opens: [],
    edits: [],
    localized: [],
    seeds: [],
    events: t.events,
    // From 0.8 (audit §301, §310): the model's usage per call, and the agent's own
    // builds and test runs. A 0.7 trace has neither, and carries null.
    usage: null,
    agentBuilds: t.schema === TRACE_SCHEMA ? null : 0,
    agentTests: t.schema === TRACE_SCHEMA ? null : 0,
  };
  if (t.schema !== TRACE_SCHEMA) {
    const calls = t.events.filter((e) => e.type === 'model.call');
    const sum = (k) => calls.reduce((s, e) => s + (e[k] ?? 0), 0);
    rec.usage = { calls: calls.length, input_tokens: sum('input_tokens'), output_tokens: sum('output_tokens'), cache_read_tokens: sum('cache_read_tokens'), cache_write_tokens: sum('cache_write_tokens') };
    rec.agentBuilds = t.events.filter((e) => e.type === 'exec.build').length;
    rec.agentTests = t.events.filter((e) => e.type === 'exec.test').length;
  }
  // The submissions: each artifact.snapshot, the build that follows it and the
  // acceptance verdict. The harness emits them in that order, one set per index.
  let cur = null;
  let hinted = false;
  t.events.forEach((e, i) => {
    switch (e.type) {
      case 'artifact.snapshot':
        cur = { index: e.submission_index, tree_hash: e.tree_hash, files: e.files, build_ok: null, accept: null, at: i };
        rec.submissions.push(cur);
        break;
      case 'exec.build':
      case 'harness.build':
        if (e.type === harnessBuild && cur && cur.build_ok === null) cur.build_ok = e.ok === true;
        break;
      case 'exec.accept':
        if (!cur || e.submission_index !== cur.index) throw new Error(`${file}: exec.accept ${e.submission_index} without its snapshot`);
        cur.accept = { core: e.core, green: e.green === true, new_regressions: e.new_regressions, at: i };
        break;
      case 'hint.given':
        hinted = true;
        rec.hints.push({ step: e.ladder_step, kind: e.kind, at: i });
        break;
      case 'retrieval.query':
        rec.queries += 1;
        if (!hinted) rec.queriesUnhinted += 1;
        break;
      case 'doc.open':
        rec.opens.push({ doc_id: e.doc_id, version_tag: e.version_tag, tokens: e.tokens, scaffold: e.scaffold === true, at: i, unhinted: !hinted });
        break;
      case 'gen.edit':
        rec.edits.push(...e.files);
        break;
      case 'inject.seed': rec.seeds.push({ inject_id: e.inject_id, kind: e.kind }); break;
      case 'inject.localized': rec.localized.push({ inject_id: e.inject_id, correct: e.correct === true }); break;
      default: break;
    }
  });
  rec.editedFiles = [...new Set(rec.edits)].sort();
  rec.submitted = rec.submissions.length > 0;
  rec.first = rec.submissions[0] ?? null;
  rec.last = rec.submissions.at(-1) ?? null;
  // §2.2 holds the trace to itself: a submission of a code task that does not
  // build is not green, whichever way its entries read.
  if (rec.type !== 'Comprehension') {
    for (const s of rec.submissions) {
      if (s.accept && s.build_ok === false && s.accept.green) throw new Error(`${file}: submission ${s.index} did not build and reads green — the trace predates §255's grading, and §2.2's 0.8 rule was not applied to it`);
    }
  }
  return rec;
}

/** Every trace of a run directory (a path, or a name under traces/runs). */
export function loadRuns({ root, dir }) {
  const p = resolve(root, existsSync(resolve(root, dir)) ? dir : join('traces', 'runs', dir));
  if (!existsSync(p) || !statSync(p).isDirectory()) throw new Error(`no run directory ${dir}`);
  const out = [];
  for (const f of readdirSync(p).filter((x) => x.endsWith('.json') && !x.endsWith('.rejected.json')).sort()) {
    let trace;
    try { trace = JSON.parse(readFileSync(join(p, f), 'utf8')); } catch (err) { throw new Error(`${f}: ${err.message}`); }
    out.push(runRecord({ trace, file: f, root, path: join(p, f) }));
  }
  return out;
}

/** The unit key of §7.1: (type, level) and the condition. */
export const cellKey = (r) => `${r.type} ${r.level}`;
export const unitKey = (r) => `${r.type} ${r.level}|${r.cond}`;
