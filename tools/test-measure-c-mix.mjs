#!/usr/bin/env node
// The self-test of tools/measure-c-mix.mjs.
//
//   node tools/test-measure-c-mix.mjs
//
// Every case writes a stand-in pilot directory of minimal traces and reads it.
// The arithmetic cases are worked by hand in the comments, so a tool that
// computed something else — the wrong comparator, a rate over the whole run
// rather than the window, a not-applicable read off a half-run pilot — fails
// against a number written down before the tool ran.

import { writeFileSync, readFileSync, mkdtempSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const TOOL = join(HERE, 'measure-c-mix.mjs');
const work = mkdtempSync(join(tmpdir(), 'aoi-cmix-check-test-'));
const LF = String.fromCharCode(10);

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

// Real catalogue ids: two Generation tasks and one selected Trap task.
const GEN = ['t-note-list', 't-tally-board'];
const TRAP = 't-shout-box';
const COND = { cmix: { tau: 8000, pull: 'clean' }, c1: { tau: 8000, pull: 'none' }, c2: { tau: 0, pull: 'clean' } };

let dirSeq = 0;
function pilot(build) {
  const dir = join(work, `pilot-${dirSeq++}`);
  mkdirSync(dir, { recursive: true });
  let n = 0;
  const put = (task, cond, o = {}) => {
    const pre = o.pre ?? [{ type: 'agent.step', tool: 'read' }, { type: 'gen.edit', files: ['src/a.ts'] }];
    const pass = o.pass ?? true;
    const events = [
      ...pre,
      { type: 'artifact.snapshot', submission_index: 1 },
      { type: 'exec.build', ok: true },
      { type: 'exec.accept', submission_index: 1, core: [{ test_id: 'a', passed: pass }], new_regressions: [], green: pass },
      { type: 'run.end', status: pass ? 'green' : 'not_green' },
    ];
    writeFileSync(join(dir, `r${n++}.json`), JSON.stringify({
      run: { task: { id: task }, framework: { name: o.framework ?? 'react' }, condition: o.condition ?? COND[cond], prompt_variant: o.variant ?? 'v1' },
      events,
    }));
  };
  build(put);
  return dir;
}
function measure(dir, extra = [], env = {}) {
  const out = join(work, `out-${dirSeq}-${Math.random().toString(36).slice(2)}.json`);
  const r = spawnSync(process.execPath, [TOOL, '--traces', dir, '--out', out, '--ledger', join(work, 'no-ledger.json'), ...extra],
    { encoding: 'utf8', env: { ...process.env, ...env } });
  return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '', json: r.status === 0 && existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null };
}
const times = (k, f) => { for (let i = 0; i < k; i += 1) f(i); };
const near = (a, b, tol = 0.01) => Math.abs(a - b) <= tol;

// ---- the ceiling: every arm green, C2 never fires ---------------------------------
// p25's expected shape. Δ_mix = 0 on a tie; the Wald interval has zero width at
// a rate of 1, and the Newcombe interval does not. The pull side has no
// denominator, so the version closes on Δ_mix alone.
{
  const dir = pilot((put) => {
    times(20, () => GEN.forEach((t) => put(t, 'cmix')));
    times(20, () => GEN.forEach((t) => { put(t, 'c1', { variant: 'v1' }); put(t, 'c1', { variant: 'v2' }); }));
    times(20, () => GEN.forEach((t) => { put(t, 'c2', { variant: 'v1' }); put(t, 'c2', { variant: 'v2' }); }));
    times(40, () => put(TRAP, 'cmix'));
    times(60, () => put(TRAP, 'c2'));
  });
  const m = measure(dir);
  const d = m.json?.delta_mix;
  check(m.status === 0 && d?.arms.cmix.n === 40 && d?.arms.c1.n === 80 && d?.arms.c2.n === 80 && d?.delta_points === 0 && d?.comparator_tie === true,
    'at the ceiling Δ_mix is 0 on 40 against 80 and 80, and C1 and C2 tie', `status ${m.status} ${m.stderr} ${JSON.stringify(d)}`);
  check(d?.grid_points === 1.25, 'the grid is 1 / lcm(40, 80) = 1.25 points (§3.5 at the recommendation)', `grid ${d?.grid_points}`);
  check(d?.interval_wald?.[0] === 0 && d?.interval_wald?.[1] === 0 && d?.closes_wald === true,
    'the Wald interval collapses to [0, 0] at a rate of 1, and closes', JSON.stringify(d?.interval_wald));
  check(d?.abs_interval_newcombe?.[1] > 0 && d?.abs_interval_newcombe?.[1] < 25 && d?.closes_newcombe === true && d?.estimators_agree === true,
    'the Newcombe interval has width at a rate of 1 and closes too, so the estimators agree', JSON.stringify(d?.abs_interval_newcombe));
  check(m.json?.pull_suppression?.state === 'not-decidable' && m.json?.pull_suppression?.c2?.k === 0,
    'a C2 trap arm that never fires is not-decidable', JSON.stringify(m.json?.pull_suppression));
  check(m.json?.verdict?.under_wald?.closes === true && /closes on Δ_mix alone/.test(m.json?.verdict?.under_wald?.record) && /not-decidable/.test(m.json?.verdict?.under_wald?.record),
    'and the version closes on Δ_mix alone, naming the state', JSON.stringify(m.json?.verdict));
}

// ---- Δ_mix arithmetic, worked by hand ------------------------------------------------
// C-mix 30/40 = 0.75, C1 70/80 = 0.875, C2 60/80 = 0.75: the comparator is C1.
// Δ = -0.125. Var = 0.75·0.25/40 + 0.875·0.125/80 = 0.0060547; SE = 0.077812;
// 1.96 · SE = 0.15251. Wald: [-27.75, 2.75] points, |Δ_mix| in [0, 27.75] —
// beyond 25, so the Wald verdict does not close.
{
  const dir = pilot((put) => {
    times(15, (i) => GEN.forEach((t) => put(t, 'cmix', { pass: true })));
    times(5, () => GEN.forEach((t) => put(t, 'cmix', { pass: false })));
    times(35, () => GEN.forEach((t, j) => put(t, 'c1', { variant: j ? 'v2' : 'v1', pass: true })));
    times(5, () => GEN.forEach((t, j) => put(t, 'c1', { variant: j ? 'v2' : 'v1', pass: false })));
    times(30, () => GEN.forEach((t, j) => put(t, 'c2', { variant: j ? 'v2' : 'v1', pass: true })));
    times(10, () => GEN.forEach((t, j) => put(t, 'c2', { variant: j ? 'v2' : 'v1', pass: false })));
    times(4, () => put(TRAP, 'cmix'));
    times(4, () => put(TRAP, 'c2'));
  });
  const m = measure(dir);
  const d = m.json?.delta_mix;
  check(d?.comparator === 'c1' && d?.comparator_tie === false && d?.delta_points === -12.5,
    'the comparator is the arm realizing the maximum (C1 at 87.5), and Δ_mix = 75 − 87.5 = −12.5', JSON.stringify({ c: d?.comparator, d: d?.delta_points }));
  check(near(d?.interval_wald?.[0], -27.75) && near(d?.interval_wald?.[1], 2.75) && near(d?.abs_interval_wald?.[1], 27.75) && d?.abs_interval_wald?.[0] === 0,
    'the Wald interval is [−27.75, 2.75], folded at zero to [0, 27.75]', JSON.stringify(d?.interval_wald));
  check(d?.closes_wald === false, 'and 27.75 is beyond ε_mix = 25, so the Wald verdict does not close', String(d?.closes_wald));
}

// ---- pull-suppression arithmetic, worked by hand -----------------------------------
// C2 fires in 30 of 60 trap runs (p₁ = 0.5), C-mix in 10 of 40 (0.25): ρ̂ = 0.5,
// suppression 0.5. SE_rel = √(0.75/(40·0.25) + 0.5/(60·0.5)) = √0.091667 = 0.30277;
// upper bound = 1 − 0.5 · (1 − 1.645 · 0.30277) = 0.7490 — beyond σ_pull = 0.6.
{
  const q = [{ type: 'retrieval.query', query: 'x' }, { type: 'gen.edit', files: ['a'] }];
  const dir = pilot((put) => {
    times(2, () => GEN.forEach((t) => { put(t, 'cmix'); put(t, 'c1'); put(t, 'c2'); }));
    times(10, () => put(TRAP, 'cmix', { pre: q }));
    times(30, () => put(TRAP, 'cmix'));
    times(30, () => put(TRAP, 'c2', { pre: q }));
    times(30, () => put(TRAP, 'c2'));
  });
  const m = measure(dir);
  const p = m.json?.pull_suppression;
  check(p?.cmix?.k === 10 && p?.c2?.k === 30 && p?.rho_hat === 0.5 && p?.suppression === 0.5,
    'firing rates 10/40 and 30/60 give ρ̂ = 0.5 and a suppression of 0.5', JSON.stringify(p));
  check(near(p?.upper_bound, 0.749, 0.001) && p?.closes === false && p?.state === 'closable',
    'the delta-method upper bound is 0.749, beyond σ_pull, on a closing region wider than one grid step', JSON.stringify({ ub: p?.upper_bound, s: p?.state, r: p?.closing_region }));
}

// ---- the two region states, worked by hand -------------------------------------------
// NOT-CLOSABLE: four trap runs a side, C2 firing 1 of 4 (p₁ = 0.25). Even k = 4
// (ρ̂ = 4) gives SE_rel = √(0 + 0.75/(4·0.25)) = 0.866 and a bound of
// 1 − 4 · (1 − 1.425) = 2.70; k = 3 gives 2.50. No outcome closes, so the region
// is empty and the version closes on Δ_mix alone.
//
// ZERO-BOUND-ONLY: 40 against 60, C2 firing 6 of 60 (p₁ = 0.1), the ratio's grid
// step (1/40)/0.1 = 0.25. k = 8 (ρ̂ = 2) bounds at 1 − 2 · (1 − 1.645 · 0.5) =
// 0.645, beyond 0.6; k = 9 (ρ̂ = 2.25) bounds at 0.549, inside. The region opens at
// ρ̂ = 2.25, so its width in suppression, max(0, 1 − 2.25), is 0 — not wider than a
// step. At k = 10 the bound is 0.451 and the check closes in that state, with the
// one-sided record §3.5 registers for it.
{
  const q = [{ type: 'retrieval.query', query: 'x' }, { type: 'gen.edit', files: ['a'] }];
  const gens = (put) => times(2, () => GEN.forEach((t) => { put(t, 'cmix'); put(t, 'c1'); put(t, 'c2'); }));
  const nc = measure(pilot((put) => {
    gens(put);
    times(2, () => put(TRAP, 'cmix', { pre: q }));
    times(2, () => put(TRAP, 'cmix'));
    put(TRAP, 'c2', { pre: q });
    times(3, () => put(TRAP, 'c2'));
  }));
  check(nc.json?.pull_suppression?.state === 'not-closable' && nc.json?.pull_suppression?.closing_region === null
    && /closes on Δ_mix alone: the pull-suppression side is not-closable/.test(nc.json?.verdict?.under_wald?.record ?? ''),
  'four runs a side with p₁ = 0.25 leave the closing region empty: not-closable, and the check closes on Δ_mix alone',
  JSON.stringify({ p: nc.json?.pull_suppression, v: nc.json?.verdict?.under_wald }));
  const zb = measure(pilot((put) => {
    gens(put);
    times(10, () => put(TRAP, 'cmix', { pre: q }));
    times(30, () => put(TRAP, 'cmix'));
    times(6, () => put(TRAP, 'c2', { pre: q }));
    times(54, () => put(TRAP, 'c2'));
  }));
  const z = zb.json?.pull_suppression;
  check(z?.state === 'zero-bound-only' && z?.closing_region?.cmix_firings?.[0] === 9 && z?.ratio_grid_step === 0.25 && near(z?.upper_bound_raw, 0.451, 0.002) && z?.closes === true,
    'p₁ = 0.1 opens the region at k = 9 (ρ̂ = 2.25), no wider than a step: zero-bound-only, closing at k = 10 (bound 0.451)',
    JSON.stringify(z));
  check(/zero-bound-only state/.test(zb.json?.verdict?.under_wald?.record ?? '') && /not an upper bound/.test(zb.json?.verdict?.under_wald?.record ?? ''),
    'and the record carries the one-sided wording §3.5 registers for that state', zb.json?.verdict?.under_wald?.record);
}

// ---- the window is the opening N_idle invocations, and N_idle is the version's -------
// Ten reads, then a search at invocation 11. Read for 0.9 (N_idle 10) that is
// outside the window; read for 0.8 (N_idle 30) it is inside. A tool that read
// the whole run would count it both times.
{
  const late = [...Array.from({ length: 10 }, () => ({ type: 'agent.step', tool: 'read' })), { type: 'retrieval.query', query: 'late' }];
  const dir = pilot((put) => {
    times(2, () => GEN.forEach((t) => { put(t, 'cmix'); put(t, 'c1'); put(t, 'c2'); }));
    times(5, () => put(TRAP, 'cmix'));
    times(5, () => put(TRAP, 'c2', { pre: late }));
  });
  const m9 = measure(dir);
  const m8 = measure(dir, ['--version', '0.8']);
  check(m9.json?.pull_suppression?.c2?.k === 0 && m9.json?.pull_suppression?.c2?.fired_anywhere === 5 && m9.json?.pull_suppression?.state === 'not-decidable',
    'read for 0.9, a search at invocation 11 is outside the 10-invocation window (fired anywhere, not in the window)', JSON.stringify(m9.json?.pull_suppression?.c2));
  check(m8.json?.pull_suppression?.c2?.k === 5 && m8.json?.pull_suppression?.state !== 'not-decidable',
    'read for 0.8, the same search is inside the 30-invocation window', JSON.stringify(m8.json?.pull_suppression?.c2));
}

// ---- not-applicable is the catalogue's, arm-missing is the pilot's -----------------
{
  const dir = pilot((put) => { times(2, () => GEN.forEach((t) => { put(t, 'cmix'); put(t, 'c1'); put(t, 'c2'); })); });
  const m = measure(dir);
  check(m.json?.pull_suppression?.state === 'arm-missing' && m.json?.verdict?.under_wald?.closes === null,
    'a pilot with a trap row and no trap runs is incomplete (arm-missing), and the check is not read', JSON.stringify(m.json?.pull_suppression));
  const tdir = join(work, 'tasks-no-trap');
  for (const id of GEN) {
    mkdirSync(join(tdir, id), { recursive: true });
    writeFileSync(join(tdir, id, 'task.json'), JSON.stringify({ id, type: 'Generation', level: 'L1', selected: true }));
  }
  const na = measure(dir, [], { AOI_TASKS_DIR: tdir });
  check(na.json?.pull_suppression?.state === 'not-applicable' && /closes on Δ_mix alone/.test(na.json?.verdict?.under_wald?.record ?? ''),
    'with no Trap task selected the side is not-applicable and the check closes on Δ_mix alone', JSON.stringify(na.json?.pull_suppression));
}

// ---- the one-shot window -------------------------------------------------------------
{
  const dir = pilot((put) => {
    times(2, () => GEN.forEach((t) => { put(t, 'c1'); put(t, 'c2'); }));
    GEN.forEach((t) => put(t, 'cmix'));
    put(GEN[0], 'cmix', { pre: [{ type: 'agent.step', tool: 'read' }, { type: 'hint.given', step: 1 }, { type: 'gen.edit', files: ['a'] }] });
    times(2, () => { put(TRAP, 'cmix'); put(TRAP, 'c2'); });
  });
  const m = measure(dir);
  check(m.json?.one_shot_window_faults?.length === 1 && /HARNESS FAULT/.test(m.stdout),
    'a C-mix run with a hint before index 1 is named as a harness fault (§5.2-P\'s window)', JSON.stringify(m.json?.one_shot_window_faults));
}

// ---- refusals: a population that is not one framework's §3.5 arms --------------------
{
  const base = (put) => { GEN.forEach((t) => { put(t, 'cmix'); put(t, 'c1'); put(t, 'c2'); }); };
  const v2 = measure(pilot((put) => { base(put); put(GEN[0], 'cmix', { variant: 'v2' }); }));
  check(v2.status === 2 && /variant frozen with its set/.test(v2.stderr), 'a C-mix run at a variant other than the frozen one is refused', `${v2.status} ${v2.stderr}`);
  const tau = measure(pilot((put) => { base(put); put(GEN[0], 'c1', { condition: { tau: 32000, pull: 'none' } }); }));
  check(tau.status === 2 && /base push budget/.test(tau.stderr), 'a C1 run at a push budget other than the base one is refused', `${tau.status} ${tau.stderr}`);
  const fw = measure(pilot((put) => { base(put); put(GEN[0], 'c2', { framework: 'vue' }); }));
  check(fw.status === 2 && /pilot framework/.test(fw.stderr), 'traces from two frameworks are refused', `${fw.status} ${fw.stderr}`);
  const empty = measure(pilot(() => {}));
  check(empty.status === 2, 'an empty directory is refused, not read as a pilot of zero runs', `${empty.status} ${empty.stderr}`);
  const none = spawnSync(process.execPath, [TOOL], { encoding: 'utf8' });
  check(none.status === 2 && /--traces/.test(none.stderr), 'no --traces is refused', `${none.status} ${none.stderr}`);
}

if (existsSync(work)) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }
console.log(`${LF}${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
