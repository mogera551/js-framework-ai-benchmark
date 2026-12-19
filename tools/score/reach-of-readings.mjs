#!/usr/bin/env node
// Which of the places where 0.9 contradicts itself reached AOI@2026-12 (step 2 of
// docs/AOI-spec-1.0-draft.md, audit §282).
//
//   node tools/score/reach-of-readings.mjs --dir <run dir> [--dir …] [--out file.json]
//
// docs/AOI-spec-0.9-contradictions.md lists, first, the entries that can reach a
// score, a gate or a published value. For each one a trace can speak to, this tool
// recounts Stage 5's runs under BOTH readings and prints what moves. It scores
// nothing and publishes nothing: the scorer's reading is the one
// tools/score/score.mjs applies, and the other is computed here only to see how far
// the two part on the runs the version published.
//
// What a figure here means: "0 runs part" says the first measurement does not depend
// on the choice. It does not say the two readings are the same rule.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRuns, taskManifest } from './lib/runs.mjs';
import { loadContext } from './lib/context.mjs';
import { loadTrap, placementsFor, trapMatrix } from './lib/trap.mjs';
import { trappedNorms, chain } from './axes/r.mjs';
import { effectiveTests } from './axes/k.mjs';
import { boilerplateTokens, CELLS as B_CELLS } from './axes/b.mjs';
import { treesOf } from './lib/trees.mjs';
import { evidentialAt, isToolingWrite } from './lib/evidential.mjs';
import { isFormattingOnly, isBinary, scannerFor } from './lib/formatting.mjs';
import { loadStartCore } from './score.mjs';
import { AGENT_EMITTED, ladderLive, isComprehension, FRAMEWORKS, share, round } from './views/common.mjs';
import { guardArgs } from '../lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TEST_FILE = /\.(spec|test)\.[A-Za-z]+$/;

/** A code run's checkpoints with the inputs of the evidential test, read once. */
function checkpoints(run) {
  const trees = treesOf(run);
  const startSha = trees.manifest.start ?? {};
  const start = (p) => (p in startSha ? trees.blob(startSha[p]) : null);
  const excluded = effectiveTests(run, { root: run.root });
  return (run.checkpoints ?? []).map((cp, i) => {
    const t = trees.manifest.checkpoints[i];
    const now = (p) => (p in t.changed ? trees.blob(t.changed[p]) : t.deleted.includes(p) ? null : start(p));
    const paths = [...new Set([...Object.keys(t.changed), ...t.deleted])].filter((p) => !isToolingWrite(p, run.toolingWrites));
    return { cp, paths, start, now, excluded, writes: run.toolingWrites };
  });
}

/** A run's two gate verdicts under a reading of the evidential test and of the
 *  core gate's rule for a run with no evidential checkpoint. */
export function gates(cps, evidential, whenNone) {
  const ev = cps.filter((x) => evidential(x));
  return {
    evidential: ev.length,
    boot: ev.some((x) => x.cp.build_ok === true),
    core: ev.length ? ev.some((x) => x.cp.core_passed_any === true) : whenNone,
  };
}

export const registered = ({ cp, ...a }) => evidentialAt(a).evidential;
// The readings the entries set against it, each as the strictest form of the other side.
export const READINGS = {
  // §2.2, 1: test files the run created are outside the comparison as well
  created_tests_excluded: ({ cp, ...a }) => evidentialAt({ ...a, excluded: new Set([...a.excluded, ...a.paths.filter((p) => TEST_FILE.test(p) && a.start(p) === null)]) }).evidential,
  // §2.2, 2: the runner manifest is subtracted too
  runner_manifest_excluded: ({ cp, ...a }) => evidentialAt({ ...a, excluded: new Set([...a.excluded, ...a.paths.filter((p) => /^(package\.json|(vite|vitest|angular|svelte|tsconfig)[\w.]*\.(json|js|ts|mjs))$/.test(p))]) }).evidential,
  // §6.4, 28: a hunk that is a whole deletion or addition has no verdict
  whole_files_unclassifiable: ({ cp, ...a }) => evidentialAt({ ...a, paths: a.paths.filter((p) => a.start(p) !== null && a.now(p) !== null) }).evidential,
  // §6.4, 29: a non-text difference is not a hunk and witnesses nothing
  binary_witnesses_nothing: ({ cp, ...a }) => evidentialAt({ ...a, paths: a.paths.filter((p) => ![a.start(p), a.now(p)].some((b) => b && isBinary(b))) }).evidential,
  // §6.4, 30 and §2.2, 3: a file the scanner cannot read witnesses (the other direction)
  unreadable_files_witness: ({ cp, ...a }) => evidentialAt({ ...a, formattingOnly: (...x) => isFormattingOnly(...x) ?? false }).evidential,
};

/** §2.3's two triggers with every detection in order (the loop of tools/harness.mjs). */
export function firings(r) {
  const nIdle = r.knobs?.N_idle ?? 10;
  const nStall = r.knobs?.N_stall ?? 3;
  let inv = 0; let idleSince = 0; let prev = null; let stall = 0; let green = false;
  const out = [];
  for (const e of r.events) {
    if (AGENT_EMITTED.has(e.type)) inv += 1;
    if (e.type === 'artifact.snapshot') idleSince = inv;
    if (e.type === 'exec.accept') {
      const d = (e.core ?? []).filter((a) => !a.passed).length;
      const shrank = prev === null || d < prev;
      prev = d;
      if (e.green === true) green = true;
      if (shrank) stall = 0;
      else if (!green) { stall += 1; if (stall >= nStall) { stall = 0; out.push('stall'); } }
    }
    if (AGENT_EMITTED.has(e.type) && !green && inv - idleSince >= nIdle) { idleSince = inv; out.push('idle'); }
  }
  return out;
}

/** §2.3, 1: whether the two readings give a run different trigger shares. The first
 *  counts the injections and the first detection past them, the second every one. */
export function firingShareParts(f, injectable) {
  const upTo = f.slice(0, injectable + 1);
  return { past: f.length > injectable + 1, parts: ['idle', 'stall'].some((k) => f.includes(k) !== upTo.includes(k)) };
}

/** What the record says it is. */
export const ABOUT = {
  _what: "How far the two readings of 0.9's contradictory statements part on Stage 5's runs (docs/AOI-spec-1.0-readings.md). A count of 0 says the first measurement does not depend on the choice, not that the readings are one rule. It registers nothing and moves no published value.",
  measured_by: 'tools/score/reach-of-readings.mjs',
};

export function reach({ root = ROOT, dirs, version = '0.9' }) {
  const ctx = loadContext({ root, version });
  const tasksFile = JSON.parse(readFileSync(join(root, 'catalog', `tasks-${version}.json`), 'utf8'));
  const trap = loadTrap({ root, tasksFile });
  const matrix = trapMatrix(root, ctx.matrix);
  const startCore = loadStartCore(root, version);
  const runs = dirs.flatMap((d) => loadRuns({ root, dir: d }));
  const code = runs.filter((r) => !isComprehension(r));
  const out = { ...ABOUT, version, run_directories: dirs, runs: runs.length, code_runs: code.length };

  // ---- the evidential test and the gates ------------------------------------------
  const ev = {
    checkpoints: 0, checkpoints_not_evidential: 0, runs_with_no_evidential_checkpoint: 0,
    files_of_a_type_the_scanner_cannot_read: 0, binary_differences: 0, runs_that_created_a_test_file: 0,
    runs_that_changed_a_configuration_file: 0,
    gates_that_part: Object.fromEntries(Object.keys(READINGS).map((k) => [k, { runs: 0, no_evidential_checkpoint_left: 0 }])),
    core_gate_when_no_evidential_checkpoint: { runs_the_choice_decides: 0 },
    start_core_true_tasks: new Set(),
  };
  for (const r of code) {
    const cps = checkpoints(r);
    const whenNone = startCore(r);
    const base = gates(cps, registered, whenNone);
    ev.checkpoints += cps.length;
    ev.checkpoints_not_evidential += cps.length - base.evidential;
    if (base.evidential === 0) { ev.runs_with_no_evidential_checkpoint += 1; if (whenNone === true) ev.core_gate_when_no_evidential_checkpoint.runs_the_choice_decides += 1; }
    if (whenNone === true) ev.start_core_true_tasks.add(r.task);
    const last = cps.at(-1);
    if (last) {
      const inScope = last.paths.filter((p) => !last.excluded.has(p));
      ev.files_of_a_type_the_scanner_cannot_read += inScope.filter((p) => scannerFor(p) === null).length;
      ev.binary_differences += inScope.filter((p) => [last.start(p), last.now(p)].some((b) => b && isBinary(b))).length;
      if (last.paths.some((p) => TEST_FILE.test(p) && last.start(p) === null)) ev.runs_that_created_a_test_file += 1;
      if (last.paths.some((p) => /^(package\.json|(vite|vitest|angular|svelte|tsconfig)[\w.]*\.(json|js|ts|mjs))$/.test(p))) ev.runs_that_changed_a_configuration_file += 1;
    }
    for (const [name, f] of Object.entries(READINGS)) {
      const g = gates(cps, f, whenNone);
      if (g.boot !== base.boot || g.core !== base.core) ev.gates_that_part[name].runs += 1;
      if (g.evidential === 0 && base.evidential > 0) ev.gates_that_part[name].no_evidential_checkpoint_left += 1;
    }
  }
  ev.start_core_true_tasks = [...ev.start_core_true_tasks].sort();
  out.evidential = ev;

  // ---- the triggers ----------------------------------------------------------------
  const live = runs.filter(ladderLive);
  const trig = { live_runs: live.length, runs_with_a_detection: 0, runs_with_a_detection_past_the_first_that_injects_nothing: 0, runs_whose_trigger_shares_part: 0, stall_detections: 0 };
  for (const r of live) {
    const f = firings(r);
    const p = firingShareParts(f, r.norm ? 3 : 1);
    trig.stall_detections += f.filter((x) => x === 'stall').length;
    if (f.length) trig.runs_with_a_detection += 1;
    if (p.past) trig.runs_with_a_detection_past_the_first_that_injects_nothing += 1;
    if (p.parts) trig.runs_whose_trigger_shares_part += 1;
  }
  out.triggers = trig;

  // ---- R ---------------------------------------------------------------------------
  const R = {};
  for (const fw of FRAMEWORKS) {
    const placements = placementsFor(fw, trap, matrix);
    const manifests = new Map(placements.map((p) => [p.task, taskManifest(root, p.task)]));
    const norms = trappedNorms({ framework: fw, placements, goldSets: trap.goldSets, manifests }).filter((n) => !n.untrapped);
    const points = [...new Set(runs.map((r) => r.model.name))].sort().map((model) => {
      const xs = runs.filter((r) => r.framework === fw && r.model.name === model && r.type === 'Trap').flatMap((r) => { const n = norms.find((x) => x.task === r.task); return n ? [{ r, c: chain(r, n) }] : []; });
      const un = xs.filter((x) => !x.c.hinted);
      return {
        model, runs: xs.length, hinted: xs.length - un.length,
        hinted_with_no_query_before_the_hint: xs.filter((x) => x.c.hinted && !x.c.r1).length,
        R1_over_every_run: round(share(xs.filter((x) => x.c.r1).length, xs.length)),
        R1_over_unaided_runs: round(share(un.filter((x) => x.c.r1).length, un.length)),
        survivors: xs.filter((x) => x.c.survived).length,
        survivors_by_condition: Object.fromEntries(['c2', 'c3'].map((c) => [c, xs.filter((x) => x.r.cond === c && x.c.survived).length])),
      };
    });
    R[fw] = { trapped_norms: norms.length, points };
  }
  out.R = R;

  // ---- B: a framework with a Generation cell that holds no artifact ------------------
  const empty = [];
  for (const fw of FRAMEWORKS) for (const [type, level] of B_CELLS) {
    const n = runs.filter((r) => r.framework === fw && r.type === type && r.level === level && r.cond === 'c2' && r.submitted && boilerplateTokens(r) !== null).length;
    if (!n) empty.push(`${fw} ${type} ${level}`);
  }
  out.B = { framework_cells_with_no_artifact: empty };
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  guardArgs(import.meta.url, { string: ['--dir', '--out'], multiple: ['--dir'] });
  const args = process.argv.slice(2);
  const dirs = args.filter((x, i) => args[i - 1] === '--dir');
  if (!dirs.length) { console.error('usage: node tools/score/reach-of-readings.mjs --dir <run dir> [--dir …] [--out file.json]'); process.exit(2); }
  const json = `${JSON.stringify(reach({ dirs }), null, 2)}\n`;
  const i = args.indexOf('--out');
  if (i >= 0) writeFileSync(args[i + 1], json); else console.log(json);
}
