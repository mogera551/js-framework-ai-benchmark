#!/usr/bin/env node
// §7.3's L1 saturation test, taken on the pilot runs that supply its two arms.
//
//   node tools/measure-saturation.mjs [--dirs pilot-p6,pilot-p5] [--out corpus/saturation-0.7.json]
//
// WHAT §7.3 DEFINES, AND WHY TWO STATISTICS AND NOT ONE. For each L1 generation
// task and framework:
//
//   S_C1   the task's pass@1 under C1 AT τ_max, over all n_para × the
//          carve-out's per-variant seed count runs §10-1 gives it. This is what
//          P_L1* divides by and what s_floor is placed on (§6.4).
//   S_C0   its pass@1 under C0.
//   S_C1⁻  the pass@1 of the WORSE of the task's two paraphrase variants under
//          C1 at τ_max, over the carve-out's runs inside that variant.
//
// THE VERDICT READS THE BOUND ON S_C1⁻, NOT ON S_C1. §7.3 states that in its
// own words and says why the difference is not cosmetic: "at that count a
// one-sided bound of 75 tolerates five failures ... at 20 inside one variant it
// tolerates one, and §10-1's carve-out doubles the seeds *because* the bound is
// taken inside a variant". A version registering the estimator with the
// threshold had put two samples behind one number.
//
// pass@1 IS §5.2-P's AND IT READS THE FIRST ARTIFACT: "the snapshot at
// submission index 1, judged by the `exec.accept` at that index ... the
// fraction of runs whose first artifact is green". It is NOT the run's final
// verdict, which §0.3 reads at the highest index — a run that fails at
// index 1 and converges by index 6 is green for §0.3 and a pass@1 failure
// here, and this file would be measuring the wrong thing if it read run.end.
//
// WHAT THIS FILE DOES NOT DO: it does not register and it does not exclude.
// §7.3's task-level exclusion is taken on a CROSS-FW majority, and a
// single-framework pilot has no majority to take. The s_floor comparison is
// published so that a reader sees which tasks a pool would admit.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lowerLimitExact } from './clopper-pearson.mjs';
import { conditionOf } from './lib/condition.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--dirs', '--out'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const BS = String.fromCharCode(92);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

// §6.4's registered values. θ_sat and s_floor are rows of that table; τ_max is
// the top of the measured push band, which §3.2 fixes and §6.4's τ_max row
// registers equal to it.
const REGISTERED = {
  theta_sat: { value: 75, row: "§6.4's θ_sat row, on the pass@1 scale of §5.2-P" },
  s_floor: { value: 20, row: "§6.4's s_floor row, the minimum S_C1 for a task to enter the P_L1* pool" },
  tau_max: { value: 32000, row: "§6.4's τ_max row, registered equal to §3.2's top of the measured push band" },
  // §7.3 works the bound at 35/40 and 34/40 and §10-1's carve-out "doubles the
  // seeds because the bound is taken inside a variant", so the registered
  // allocation is n_para = 2 variants at 20 seeds each. The figures are §10-1's
  // and are named here rather than re-registered.
  per_variant_seeds: { value: 20, row: "§10-1's carve-out, the per-variant seed count §7.3's bound is taken over" },
  n_para: { value: 2, row: "§10-1's paraphrase-variant count" },
};

const dirs = flag('--dirs', 'pilot-p6,pilot-p5').split(',').map((d) => d.trim()).filter(Boolean);
const outPath = resolve(ROOT, flag('--out', 'corpus/saturation-0.7.json'));

const manifestCache = new Map();
const manifestOf = (id) => {
  if (!manifestCache.has(id)) {
    const p = join(ROOT, 'tasks', id, 'task.json');
    manifestCache.set(id, existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null);
  }
  return manifestCache.get(id);
};

const runs = [];
for (const d of dirs) {
  // A bare NAME means traces/runs/<name>; a separator of either kind means it
  // is a path already (Windows absolute paths use backslashes).
  const isBare = !d.includes('/') && !d.includes(BS);
  const full = resolve(ROOT, isBare ? join('traces', 'runs', d) : d);
  if (!existsSync(full)) { console.error(`no ${full}`); process.exit(2); }
  for (const f of readdirSync(full).filter((x) => x.endsWith('.json')).sort()) {
    const t = JSON.parse(readFileSync(join(full, f), 'utf8'));
    const m = manifestOf(t.run.task.id);
    const ev = t.events ?? [];
    const accepts = ev.filter((e) => e.type === 'exec.accept');
    // pass@1 reads the acceptance at submission index 1. An empty core[] is no
    // verdict (§2.2, audit §196), so it is not a pass.
    const first = accepts.find((e) => e.submission_index === 1) ?? accepts[0];
    // The harness's builds: exec.build up to aoi-trace/0.7, harness.build from 0.8.
    const builds = ev.filter((e) => e.type === (t.schema === 'aoi-trace/0.8' ? 'harness.build' : 'exec.build'));
    runs.push({
      dir: d,
      file: f,
      task: t.run.task.id,
      type: m?.type ?? null,
      level: m?.level ?? null,
      framework: t.run.framework.name,
      condition: conditionOf(t.run.condition),
      tau: t.run.condition.tau ?? 0,
      variant: t.run.prompt_variant ?? null,
      first_artifact_green: !!first && first.green === true && first.core.length > 0,
      first_build_ok: builds[0]?.ok ?? null,
    });
  }
}
if (!runs.length) { console.error(`no traces in ${dirs.join(', ')}`); process.exit(2); }

// §7.3's population: the L1 GENERATION tasks. The type and level come from the
// catalogue, so the pool moves with it.
const pool = [...new Set(runs.filter((r) => r.type === 'Generation' && r.level === 'L1').map((r) => r.task))].sort();
if (!pool.length) { console.error('no L1 generation task among these traces — §7.3 has no pool to test'); process.exit(2); }
const frameworks = [...new Set(runs.map((r) => r.framework))].sort();

const rate = (xs) => (xs.length ? Number(((100 * xs.filter((r) => r.first_artifact_green).length) / xs.length).toFixed(2)) : null);
const buildRate = (xs) => (xs.length ? Number(((100 * xs.filter((r) => r.first_artifact_green && r.first_build_ok !== false).length) / xs.length).toFixed(2)) : null);

// The largest bound the registered threshold could ever see at a given n: a
// bound is a function of n even when every run passes, so an allocation too
// small to reach θ_sat cannot be cleared by any outcome. Computed, not asserted.
const ceilingAt = (n) => (n ? Number((100 * lowerLimitExact(n, n)).toFixed(2)) : 0);

const perTask = {};
for (const fw of frameworks) {
  for (const task of pool) {
    const mine = runs.filter((r) => r.framework === fw && r.task === task);
    const c1 = mine.filter((r) => r.condition === 'c1' && r.tau === REGISTERED.tau_max.value);
    const c1OffTau = mine.filter((r) => r.condition === 'c1' && r.tau !== REGISTERED.tau_max.value);
    const c0 = mine.filter((r) => r.condition === 'c0');
    const variants = [...new Set(c1.map((r) => r.variant))].sort();
    const byVariant = Object.fromEntries(variants.map((v) => {
      const xs = c1.filter((r) => r.variant === v);
      return [v, { runs: xs.length, passes: xs.filter((r) => r.first_artifact_green).length, pass_at_1: rate(xs) }];
    }));
    // S_C1⁻ is the WORSE variant's. A tie takes either, and both are published
    // above, so the choice is visible rather than hidden in the minimum.
    const worst = variants.length ? variants.reduce((a, b) => (byVariant[a].pass_at_1 <= byVariant[b].pass_at_1 ? a : b)) : null;
    const worstRuns = worst ? c1.filter((r) => r.variant === worst) : [];
    const k = worstRuns.filter((r) => r.first_artifact_green).length;
    const n = worstRuns.length;
    const bound = n ? Number((100 * lowerLimitExact(k, n)).toFixed(2)) : null;
    const sC1 = rate(c1);
    const sC0 = rate(c0);

    perTask[`${fw} | ${task}`] = {
      S_C1: { pass_at_1: sC1, runs: c1.length, passes: c1.filter((r) => r.first_artifact_green).length, by_variant: byVariant },
      S_C1_with_the_build_required: {
        pass_at_1: buildRate(c1),
        _why: "§5.2-P judges the first artifact by its exec.accept, whose green field is core-only per the schema, while §0.3 makes a run that failed to build not green. Where these two differ the difference is a submission that passed core on a tree that does not build, and it is published rather than resolved here.",
      },
      S_C0: { pass_at_1: sC0, runs: c0.length, passes: c0.filter((r) => r.first_artifact_green).length },
      S_C1_minus: {
        worse_variant: worst,
        passes: k,
        runs: n,
        pass_at_1: n ? Number(((100 * k) / n).toFixed(2)) : null,
        one_sided_95_clopper_pearson_lower_bound: bound,
      },
      saturation_verdict: {
        reads: "the one-sided 95% Clopper-Pearson lower bound on S_C1⁻ against θ_sat (§7.3)",
        bound,
        theta_sat: REGISTERED.theta_sat.value,
        clears: bound === null ? null : bound >= REGISTERED.theta_sat.value,
        highest_bound_this_allocation_admits: ceilingAt(n),
        decidable_at_this_allocation: ceilingAt(n) >= REGISTERED.theta_sat.value,
      },
      s_floor_check: {
        S_C1: sC1,
        s_floor: REGISTERED.s_floor.value,
        reaches_s_floor: sC1 === null ? null : sC1 >= REGISTERED.s_floor.value,
        _why: "§7.3: P_L1* divides by S_C1 and is triggered precisely when the pool's S_C1 values are low, so without s_floor the substitute would be least stable exactly in the branch that calls for it.",
      },
      P_L1_star: sC1 ? Number(Math.min(100, Math.max(0, (100 * sC0) / sC1)).toFixed(2)) : null,
      _P_L1_star_note: sC1 === null || sC0 === null ? 'one arm is missing'
        : sC0 > sC1 ? 'S_C0 exceeds S_C1 — the documentation did not help on this task, and the clamp §7.3 puts on P_L1* is what keeps the ratio on its scale. §5.2-L contemplates documents making things worse; this is that case.'
        : 'S_C0 is at or below S_C1',
      runs_at_c1_off_tau_max: c1OffTau.length,
    };
  }
}

// The allocation actually run, against the one §10-1 registers. §7.3's bound is
// a function of the per-variant count, so an arm short of it cannot return the
// row's verdict however the runs came out.
const perVariantRun = Math.min(...Object.values(perTask).map((t) => t.S_C1_minus.runs).filter((n) => n > 0));
const allocation = {
  registered_per_variant_seeds: REGISTERED.per_variant_seeds.value,
  registered_runs_per_task: REGISTERED.per_variant_seeds.value * REGISTERED.n_para.value,
  run_per_variant: Number.isFinite(perVariantRun) ? perVariantRun : 0,
  highest_bound_the_run_allocation_admits: ceilingAt(Number.isFinite(perVariantRun) ? perVariantRun : 0),
  highest_bound_the_registered_allocation_admits: ceilingAt(REGISTERED.per_variant_seeds.value),
  verdict: null,
};
allocation.verdict = allocation.highest_bound_the_run_allocation_admits >= REGISTERED.theta_sat.value
  ? `the run allocation can reach θ_sat = ${REGISTERED.theta_sat.value}, so the verdict below is the row's.`
  : `AT THIS ALLOCATION THE TEST CANNOT CLEAR θ_sat = ${REGISTERED.theta_sat.value} ON ANY OUTCOME. A one-sided 95% bound on ${allocation.run_per_variant} runs inside a variant reaches at most ${allocation.highest_bound_the_run_allocation_admits} even when every run passes; at §10-1's registered ${REGISTERED.per_variant_seeds.value} it reaches ${allocation.highest_bound_the_registered_allocation_admits}. The arm run here fixes the SHAPE of the check — the two conditions, the two variants, the statistic — and not its verdict. This is the same state audit §194 found for a_uniq, where a registered floor made a threshold unreachable by construction and the finding was the floor and not the instrument.`;

const out = {
  _what: "§7.3's L1 saturation test on the pilot arms that supply it. The test is §7.3's; this file computes it and registers nothing.",
  measured_by: 'tools/measure-saturation.mjs',
  read_from: dirs,
  registered: REGISTERED,
  pool: { tasks: pool, _from: 'the task catalogue — the L1 Generation tasks among the traces read' },
  frameworks,
  traces_read: runs.length,
  allocation,
  per_task: perTask,
  not_decided_here: [
    "§7.3's task-level exclusion, which is taken on a CROSS-FW majority — a single-framework pilot has no majority to take",
    'the P_L1* substitution, which fires when the exclusion leaves fewer than two tasks in the pool and therefore reads that majority',
    "θ_sat's registration, which §6.4 holds and which stands whatever this returns",
  ],
};

writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);

console.log(`${runs.length} trace(s) from ${dirs.join(', ')}; pool ${pool.join(', ')} at ${frameworks.join(', ')}`);
console.log(`allocation: ${allocation.run_per_variant} run(s) per variant against §10-1's registered ${allocation.registered_per_variant_seeds}`);
console.log(`  ${allocation.verdict}`);
for (const [k, t] of Object.entries(perTask)) {
  console.log(`${LF}${k}`);
  console.log(`  S_C1 ${t.S_C1.pass_at_1} (${t.S_C1.passes}/${t.S_C1.runs}) by variant ${Object.entries(t.S_C1.by_variant).map(([v, x]) => `${v} ${x.pass_at_1}`).join(', ')}`);
  console.log(`  S_C0 ${t.S_C0.pass_at_1} (${t.S_C0.passes}/${t.S_C0.runs});  S_C1⁻ ${t.S_C1_minus.pass_at_1} on variant ${t.S_C1_minus.worse_variant} (${t.S_C1_minus.passes}/${t.S_C1_minus.runs})`);
  console.log(`  bound ${t.saturation_verdict.bound} against θ_sat ${REGISTERED.theta_sat.value}: ${t.saturation_verdict.clears ? 'clears' : 'does not clear'}${t.saturation_verdict.decidable_at_this_allocation ? '' : ' — and could not have, at this allocation'}`);
  console.log(`  s_floor ${t.s_floor_check.reaches_s_floor ? 'reached' : 'NOT reached'} (S_C1 ${t.s_floor_check.S_C1} against ${REGISTERED.s_floor.value});  P_L1* ${t.P_L1_star}`);
  if (/did not help/.test(t._P_L1_star_note)) console.log(`  ${t._P_L1_star_note}`);
}
console.log(`${LF}wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(corpus\/)/, '$1')}`);
