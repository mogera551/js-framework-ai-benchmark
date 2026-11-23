#!/usr/bin/env node
// The self-test of tools/measure-slice.mjs.
//
//   node tools/test-measure-slice.mjs
//
// Every case writes a stand-in slice of minimal traces over the real
// catalogue's slice tasks and the real panel, and reads it. The figures each
// case checks are worked by hand in its comment before the tool ran, so a tool
// that computed a different statistic — a population SD, a two-sided limit, a
// knot on clamped medians, a floor that drops a unit from the knot count but
// keeps it in the spread — fails against a number written down first.

import { writeFileSync, readFileSync, mkdtempSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const TOOL = join(HERE, 'measure-slice.mjs');
const work = mkdtempSync(join(tmpdir(), 'aoi-slice-test-'));

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};
const near = (a, b, tol = 0.01) => typeof a === 'number' && Math.abs(a - b) <= tol;

const FW = ['react', 'vue', 'svelte', 'solid', 'angular'];
const C2_TASKS = ['t-clear-while-filtered', 't-retry-after-failure', 't-due-dates', 't-take-back', 't-note-list', 't-tally-board'];
const C0_TASKS = ['t-note-list', 't-tally-board'];
const COND = { c0: { tau: 0, pull: 'none' }, c2: { tau: 0, pull: 'clean' } };
const COMPREHENSION = new Set(['t-clear-while-filtered', 't-retry-after-failure']);

let dirSeq = 0;
// One trace. o: green, pass1 (defaults to green), hints, hintBefore1, ctx
// (doc.open token counts), files (edited), regression, submitted, model.
function trace(task, fw, cond, variant, seed, o = {}) {
  const green = o.green ?? true;
  const pass1 = o.pass1 ?? green;
  const submitted = o.submitted ?? true;
  const ev = [{ type: 'agent.step', tool: 'read', args_digest: 'x' }];
  for (const tokens of o.ctx ?? []) ev.push({ type: 'doc.open', doc_id: 'd', version_tag: 'v', tokens, scaffold: false });
  if (!COMPREHENSION.has(task)) ev.push({ type: 'gen.edit', files: o.files ?? ['src/a.ts', 'src/b.ts'], tokens_out: 10 });
  if (o.hintBefore1) ev.push({ type: 'hint.given', ladder_step: 1, kind: 'idle' });
  if (submitted) {
    ev.push({ type: 'artifact.snapshot', submission_index: 1, tree_hash: 'h', files: [] });
    ev.push({ type: 'exec.accept', submission_index: 1, core: [{ test_id: 'a', passed: pass1 }], new_regressions: !pass1 || green ? [] : [], green: pass1 });
    if (!pass1 && green) {
      for (let i = 0; i < (o.hints ?? 0); i += 1) ev.push({ type: 'hint.given', ladder_step: i + 1, kind: 'stall' });
      ev.push({ type: 'artifact.snapshot', submission_index: 2, tree_hash: 'h2', files: [] });
      ev.push({ type: 'exec.accept', submission_index: 2, core: [{ test_id: 'a', passed: true }], new_regressions: o.regression ? ['r'] : [], green: true });
    } else if (o.regression) {
      ev[ev.length - 1].new_regressions = ['r'];
    }
    if (pass1 && (o.hints ?? 0) > 0) for (let i = 0; i < o.hints; i += 1) ev.push({ type: 'hint.given', ladder_step: i + 1, kind: 'stall' });
  }
  ev.push({ type: 'run.end', status: green ? 'green' : 'not_green', gates: { boot: true, core: green }, checkpoints: [] });
  return {
    schema: 'aoi-trace/0.7',
    run: { task: { id: task }, framework: { name: fw }, model: { name: o.model ?? 'claude-opus-5-5' }, condition: COND[cond], prompt_variant: variant, seed },
    events: ev,
  };
}
// A full slice at the floor allocation; over(task, fw, cond, i) may return
// trace options for run i (0..9) of a unit, or null to leave the run out.
function slice(over = () => ({})) {
  const dir = join(work, `slice-${dirSeq++}`);
  mkdirSync(dir, { recursive: true });
  for (const fw of FW) {
    for (const [tasks, cond] of [[C2_TASKS, 'c2'], [C0_TASKS, 'c0']]) {
      for (const task of tasks) {
        for (let i = 0; i < 10; i += 1) {
          const o = over(task, fw, cond, i);
          if (o === null) continue;
          const variant = i < 5 ? 'v1' : 'v2';
          const seed = (i % 5) + 1;
          writeFileSync(join(dir, `${task}.${fw}.${cond}.${variant}.s${seed}.json`), JSON.stringify(trace(task, fw, cond, variant, seed, o)));
        }
      }
    }
  }
  return dir;
}
function measure(dir, extra = []) {
  const out = join(work, `out-${dirSeq++}.json`);
  const r = spawnSync(process.execPath, [TOOL, '--traces', dir, '--out', out, ...extra], { encoding: 'utf8' });
  return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '', json: r.status === 0 && existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null };
}
const pair = (j, view, cell, cond) => j.pairs.find((p) => p.view === view && p.cell === cell && (p.condition ?? null) === cond);

// ---- the ceiling ------------------------------------------------------------------
// p26's likely shape: every run green at index 1, no hint, no regression, no
// document opened, two files touched. Rate views sit at 100 for every
// framework: ŝ 0, U 0, median 100 -> excluded (A on three cells, P, V reg on
// two). K context: every unit median 0 -> pooled 0 -> x_cap 0 = x_floor, the
// re-derived scale degenerate; on the provisional 0 / 20,000 every point is
// 100 -> excluded on all four cells. K touch: pooled median 2 -> x_cap 4;
// points on 1 / 4 are 100(4 − 2)/3 = 66.67, on 1 / 10 they are 100·8/9 = 88.89 —
// both under the band (≥ 90), so not-near-top at either reading.
{
  const m = measure(slice());
  const j = m.json;
  check(m.status === 0 && j, 'the ceiling slice is read', `the ceiling slice was refused: ${m.stderr}`);
  if (j) {
    check(j.traces.read === 400 && j.composition.shortfall.length === 0, '400 runs, no unit short of n_para x s_base = 10', `read ${j.traces.read}, shortfall ${j.composition.shortfall.length}`);
    for (const [v, c, cond] of [['A', 'Modification L3', 'c2'], ['A', 'Modification L4', 'c2'], ['A', 'Generation L1', 'c2'], ['P', 'Generation L1', 'c0'], ['V_reg', 'Modification L3', 'c2'], ['V_reg', 'Modification L4', 'c2']]) {
      const p = pair(j, v, c, cond);
      check(p?.test.state === 'excluded' && p.test.s_hat === 0 && p.test.median === 100 && p.test.n_eff === 5, `${v} x ${c}: all five at 100 -> excluded`, `${v} x ${c}: ${JSON.stringify(p?.test)}`);
    }
    check(j.knots.k_ctx.formation.pooled_median_over_units === 0 && j.knots.k_ctx.rederived.state === 'degenerate',
      'K context: pooled median 0, re-derived scale degenerate (x_cap 0 = x_floor)', `k_ctx: ${JSON.stringify(j.knots.k_ctx.rederived)}`);
    const kc = pair(j, 'K_ctx', 'Comprehension L2', 'c2');
    check(kc.at_provisional_knots.test.state === 'excluded' && kc.at_rederived_knots.test === null && kc.at_rederived_knots.state === 'degenerate',
      'K context x Comprehension L2: excluded on the provisional knots, no test on the degenerate scale', JSON.stringify(kc.at_rederived_knots));
    check(j.knots.k_touch.formation.pooled_median_over_units === 2 && j.knots.k_touch.rederived.x_cap === 4, 'K touch: pooled median 2 -> x_cap 4', JSON.stringify(j.knots.k_touch));
    const kt = pair(j, 'K_touch', 'Modification L3', 'c2');
    check(near(kt.at_rederived_knots.values[0].points, 66.6667) && kt.at_rederived_knots.test.state === 'not-near-top'
      && near(kt.at_provisional_knots.values[0].points, 88.8889) && kt.at_provisional_knots.test.state === 'not-near-top',
    'K touch x Modification L3: 66.67 on 1 / 4 and 88.89 on 1 / 10, both under the band -> not-near-top', JSON.stringify(kt.at_rederived_knots.test));
    check(j.exclusion_set.at_provisional_knots.length === 10 && j.exclusion_set.at_rederived_knots.length === 6,
      'exclusion set: 10 pairs at the provisional knots (K context adds 4), 6 at the re-derived ones', JSON.stringify(j.exclusion_set));
    check(j.recomputed_knot_medians.provisional.k_ctx.state === 'not-measurable' && j.recomputed_knot_medians.provisional.k_touch.median_after_exclusion === 2,
      'recomputed medians: the provisional exclusions empty the context family (not-measurable); the touch median stays 2', JSON.stringify(j.recomputed_knot_medians.provisional));
    const d = j.pairs.find((p) => p.view === 'D');
    check(d.state === 'not-computed' && d.greens_per_condition.c0.react === 20 && d.greens_per_condition.c2.angular === 20,
      'D x Generation L1: not-computed, with the green counts per condition (20 = two tasks x 10)', JSON.stringify(d));
    // The version's reading (audit §243): the context knot's re-derived scale
    // is degenerate, so it is read under (iii) and 0 / 20,000 stands; the touch
    // knot re-derived, so 1 / 4. The settled set is then the provisional one
    // on the context side (4 excluded) and the re-derived one on the touch
    // side (none): 10 pairs, and the context family empties after exclusion.
    check(j.settled_knots.k_ctx.reading === 'provisional' && j.settled_knots.k_ctx.x_cap === 20000
      && j.settled_knots.k_touch.reading === 'rederived' && j.settled_knots.k_touch.x_cap === 4,
    'the version\'s knots: context 0 / 20,000 under (iii) (the degenerate scale), touch 1 / 4 re-derived', JSON.stringify(j.settled_knots));
    check(j.exclusion_set.settled.length === 10 && j.exclusion_set.settled.filter((s) => s.startsWith('K_ctx')).length === 4
      && !j.exclusion_set.settled.some((s) => s.startsWith('K_touch')),
    'the version\'s exclusion set: 10 pairs, K context on all four cells, K touch on none', JSON.stringify(j.exclusion_set.settled));
    check(j.recomputed_knot_medians.settled.k_ctx.state === 'not-measurable' && j.recomputed_knot_medians.settled.k_touch.median_after_exclusion === 2,
      'the version\'s recomputed medians: context family emptied, touch median 2', JSON.stringify(j.recomputed_knot_medians.settled));
  }
}

// ---- the version's reading picks the re-derived knot where the two disagree ------
// Modification L3: every framework touches 2 files; L4: every framework 9.
// Pooled over the ten unit medians {2×5, 9×5}: (2 + 9)/2 = 5.5 -> x_cap 11.
// L3 on 1 / 10: 100(10 − 2)/9 = 88.89 -> under the band, not-near-top; on
// 1 / 11: 100(11 − 2)/10 = 90 -> inside the band (inclusive), ŝ 0 -> excluded.
// L4: 100(10 − 9)/9 = 11.11 and 100(11 − 9)/10 = 20, not-near-top at both.
// So K touch x L3 is in the re-derived set and not the provisional one, and
// the version's set carries it.
{
  const m = measure(slice((task) => {
    if (task === 't-due-dates') return { files: ['src/f0.ts', 'src/f1.ts'] };
    if (task === 't-take-back') return { files: Array.from({ length: 9 }, (_, i) => `src/f${i}.ts`) };
    return {};
  }));
  const j = m.json;
  const p = j && pair(j, 'K_touch', 'Modification L3', 'c2');
  check(j && j.settled_knots.k_touch.reading === 'rederived' && j.settled_knots.k_touch.x_cap === 11,
    'touch knot re-derived at 1 / 11 (pooled median 5.5)', JSON.stringify(j?.settled_knots.k_touch));
  check(p && near(p.at_provisional_knots.values[0].points, 88.8889) && p.at_provisional_knots.test.state === 'not-near-top'
    && near(p.at_rederived_knots.values[0].points, 90) && p.at_rederived_knots.test.state === 'excluded' && p.knot_readings_agree === false,
  'K touch x Modification L3: 88.89 on 1 / 10 (not-near-top), 90 on 1 / 11 (excluded) — the readings disagree', JSON.stringify(p?.at_rederived_knots.test));
  const label = 'K_touch × Modification L3 (c2)';
  check(j && j.exclusion_set.settled.includes(label) && j.exclusion_set.at_rederived_knots.includes(label) && !j.exclusion_set.at_provisional_knots.includes(label),
    'the version\'s set follows the re-derived knot: K touch x L3 is in it, as in the re-derived set and not the provisional one', JSON.stringify(j?.exclusion_set));
  check(j && j.recomputed_knot_medians.settled.k_touch.excluded_cells.join() === 'Modification L3' && j.recomputed_knot_medians.settled.k_touch.median_after_exclusion === 9,
    'and the touch median over the family the version\'s set leaves is L4\'s alone, 9', JSON.stringify(j?.recomputed_knot_medians.settled.k_touch));
}

// ---- dispersion on the touch side, and the two pooled-median readings -----------
// Modification L3 touched files per framework 2 / 3 / 4 / 5 / 6, L4 all 2.
// Pooled over the ten unit medians {2,2,2,2,2,2,3,4,5,6}: (2 + 2)/2 = 2 ->
// x_cap 4. Per-framework reading: medians of (L3, L4) = 2, 2.5, 3, 3.5, 4 ->
// 3, so the readings disagree. On 1 / 10 the L3 points are 100(10 − x)/9 =
// 88.89, 77.78, 66.67, 55.56, 44.44: ŝ = (100/9)·SD(4,3,2,1,0) = 11.111 ×
// 1.5811 = 17.568 -> found-dispersion.
{
  const n = { react: 2, vue: 3, svelte: 4, solid: 5, angular: 6 };
  const m = measure(slice((task, fw) => (task === 't-due-dates' ? { files: Array.from({ length: n[fw] }, (_, i) => `src/f${i}.ts`) } : {})));
  const j = m.json;
  check(j && j.knots.k_touch.formation.pooled_median_over_units === 2 && j.knots.k_touch.formation.pooled_median_over_framework_medians === 3 && j.knots.k_touch.formation.readings_agree === false,
    'touch knot: pooled 2 over units, 3 over per-framework medians, flagged as disagreeing', JSON.stringify(j?.knots.k_touch.formation));
  const p = j && pair(j, 'K_touch', 'Modification L3', 'c2');
  check(p && near(p.at_provisional_knots.test.s_hat, 17.568) && p.at_provisional_knots.test.state === 'found-dispersion',
    'K touch x Modification L3 on 1 / 10: ŝ 17.568 -> found-dispersion (sample SD, not population)', JSON.stringify(p?.at_provisional_knots.test));
}

// ---- floors, the (iii) branch and an under-powered pair --------------------------
// angular's Comprehension L2 units have 4 greens (n_K 5): it leaves that K
// context pair (n_eff 4) and is counted as removed in the knot. Every
// Modification L4 run fails for all but react: K touch x L4 keeps one
// framework -> under-powered; V reg x L4 is read over submitted runs, which
// all ten still are, so it keeps five. With every Modification run failing,
// no touch unit clears n_K -> the knot is not re-derived ((iii)).
{
  const m = measure(slice((task, fw, cond, i) => {
    if (task === 't-clear-while-filtered' && fw === 'angular' && i >= 4) return { green: false };
    if (task === 't-take-back' && fw !== 'react') return { green: false };
    return {};
  }));
  const j = m.json;
  const kc = j && pair(j, 'K_ctx', 'Comprehension L2', 'c2');
  check(kc && kc.at_provisional_knots.test.n_eff === 4 && j.knots.k_ctx.formation.removed_by_n_K === 5,
    'a unit under n_K leaves the pair (n_eff 4) and is counted in the knot: 5 removed (angular L2, and L4 for the four failing frameworks)', JSON.stringify(kc?.at_provisional_knots.test));
  const kt = j && pair(j, 'K_touch', 'Modification L4', 'c2');
  check(kt && kt.at_provisional_knots.test.state === 'under-powered' && kt.at_provisional_knots.test.n_eff === 1,
    'K touch x Modification L4 with one framework clearing n_K -> under-powered', JSON.stringify(kt?.at_provisional_knots.test));
  const vr = j && pair(j, 'V_reg', 'Modification L4', 'c2');
  check(vr && vr.test.n_eff === 5, 'V reg counts submitted runs, not green ones: all five frameworks stay', JSON.stringify(vr?.test));
}
{
  const m = measure(slice((task) => (task === 't-due-dates' || task === 't-take-back' ? { green: false } : {})));
  const j = m.json;
  check(j && j.knots.k_touch.formation.state === 'not-re-derived' && j.knots.k_touch.rederived === null,
    'no touch unit clears n_K -> not-re-derived, the provisional knot stands ((iii))', JSON.stringify(j?.knots.k_touch.formation.state));
  check(j && j.settled_knots.k_touch.reading === 'provisional' && j.settled_knots.k_touch.x_cap === 10 && /no median/.test(j.settled_knots.k_touch.why),
    'the version reads that knot at its provisional 1 / 10, for no median rather than a degenerate one', JSON.stringify(j?.settled_knots.k_touch));
}

// ---- the two other non-firing states ------------------------------------------------
// A x Generation L1: four frameworks at 20/20, angular at 18/20 (two runs green
// only after a hint) -> points 100, 100, 100, 100, 90; mean 98, ŝ = √(80/4) =
// 4.472 < 5, U = 4.472 × √(4/0.710723) = 10.61 ≥ 5 -> interval-straddles-d_min.
// P x Generation L1 at C0: every framework at 16/20 -> 80 each; ŝ 0, median 80
// -> not-near-top.
{
  const m = measure(slice((task, fw, cond, i) => {
    if (cond === 'c2' && (task === 't-note-list') && fw === 'angular' && i < 2) return { pass1: false, green: true, hints: 1 };
    if (cond === 'c0' && i < 2) return { pass1: false, green: true };
    return {};
  }));
  const j = m.json;
  const a = j && pair(j, 'A', 'Generation L1', 'c2');
  check(a && near(a.test.s_hat, 4.4721) && near(a.test.U, 10.6098, 0.01) && a.test.state === 'interval-straddles-d_min',
    'A x Generation L1: ŝ 4.47 < 5 <= U 10.61 -> interval-straddles-d_min (lower-tail χ², 2.37 at five)', JSON.stringify(a?.test));
  const p = j && pair(j, 'P', 'Generation L1', 'c0');
  check(p && p.test.median === 80 && p.test.state === 'not-near-top', 'P x Generation L1 at 80 for all: not-near-top', JSON.stringify(p?.test));
}

// ---- what is counted and what is subtracted ----------------------------------------
// A regression on the highest-indexed accept (vue, 5 of 10 L3 runs) -> 50
// points; a test-looking edit is subtracted from touched files and listed; a
// C0 run hinted before index 1 is a one-shot window fault.
{
  const m = measure(slice((task, fw, cond, i) => {
    if (task === 't-due-dates' && fw === 'vue' && i < 5) return { regression: true };
    if (task === 't-take-back' && fw === 'react' && i === 0) return { files: ['src/a.ts', 'src/b.ts', 'src/a.test.ts'] };
    if (cond === 'c0' && fw === 'solid' && i === 0) return { hintBefore1: true };
    return {};
  }));
  const j = m.json;
  const vr = j && pair(j, 'V_reg', 'Modification L3', 'c2');
  check(vr && vr.values.find((x) => x.framework === 'vue').points === 50 && vr.test.state === 'found-dispersion',
    'V reg: vue 5/10 regressions -> 50 points, found-dispersion', JSON.stringify(vr?.values));
  check(j && j.run_facts.test_like_edits.length === 1 && j.run_facts.test_like_edits[0].edits[0] === 'src/a.test.ts',
    'a test-looking edit is listed', JSON.stringify(j?.run_facts.test_like_edits));
  const u = j && pair(j, 'K_touch', 'Modification L4', 'c2').units.find((x) => x.framework === 'react');
  check(u && u.raw_median === 2, 'and subtracted: react\'s L4 median stays 2 touched files', JSON.stringify(u));
  check(j && j.run_facts.one_shot_window_faults.length === 2, 'a C0 run hinted before index 1 is a one-shot window fault (one per C0 task here)', JSON.stringify(j?.run_facts.one_shot_window_faults));
}

// ---- the D pair read from tools/measure-d.mjs (--d, audit §244) --------------------
// A stand-in read-out excluding under both conditions puts D in the version's
// set (10 + 1 = 11 on the ceiling slice); one keeping it leaves the set at 10.
// A file that is not a measure-d read-out is refused.
{
  const dOut = (state) => {
    const p = join(work, `d-${dirSeq++}.json`);
    const t = { state: state === 'excluded' ? 'excluded' : 'found-dispersion', n_eff: 5 };
    writeFileSync(p, JSON.stringify({
      measured_by: 'tools/measure-d.mjs', version: '0.9', judge: 'judge@x', traces: { dir: 'traces/runs/stand-in' },
      pairs: { c0: { values: [], test: { state: 'excluded', n_eff: 5 } }, c2: { values: [], test: t } },
      verdict: { state: state === 'excluded' ? 'excluded' : 'kept', per_condition: { c0: 'excluded', c2: t.state }, why: 'stand-in' },
      verdict_outside_tests: { state: 'kept' },
    }));
    return p;
  };
  const dir = slice();
  const ex = measure(dir, ['--d', dOut('excluded')]).json;
  check(ex && ex.exclusion_set.settled.length === 11 && ex.exclusion_set.settled.includes('D × Generation L1 (c0+c2)') && !ex.not_computed.D,
    'a D read-out excluding under both conditions puts D in the version\'s set (11)', JSON.stringify(ex?.exclusion_set.settled));
  const kept = measure(dir, ['--d', dOut('kept')]).json;
  const d = kept && kept.pairs.find((p) => p.view === 'D');
  check(kept && kept.exclusion_set.settled.length === 10 && d.state === 'kept' && d.per_condition.c2.test.state === 'found-dispersion',
    'one keeping it leaves the set at 10, with the per-condition states carried', JSON.stringify(d));
  const bogus = join(work, 'not-d.json');
  writeFileSync(bogus, JSON.stringify({ measured_by: 'something else', version: '0.9' }));
  const m = measure(dir, ['--d', bogus]);
  check(m.status === 2 && /measure-d/.test(m.stderr), 'a --d file that is not a measure-d read-out is refused', m.stderr);
}

// ---- composition and refusals ------------------------------------------------------
{
  const m = measure(slice((task, fw, cond, i) => (fw === 'svelte' && task === 't-tally-board' && cond === 'c2' && i >= 7 ? null : {})));
  const s = m.json?.composition.shortfall ?? [];
  check(s.length === 1 && s[0].framework === 'svelte' && s[0].task === 't-tally-board' && s[0].short === 3,
    'a unit three runs short is named in the shortfall', JSON.stringify(s));
}
{
  const m = measure(slice((task, fw, cond, i) => (fw === 'vue' && i === 0 ? { model: 'claude-sonnet-5-5' } : {})));
  check(m.status === 2 && /slice_model/.test(m.stderr), 'a run at another model than slice_model is refused', m.stderr);
}
{
  const dir = join(work, 'empty');
  mkdirSync(dir, { recursive: true });
  const m = measure(dir);
  check(m.status === 2 && /no traces/.test(m.stderr), 'an empty directory is refused', m.stderr);
}
{
  const r = spawnSync(process.execPath, [TOOL], { encoding: 'utf8' });
  check(r.status === 2 && /--traces/.test(r.stderr), 'no --traces is refused', r.stderr);
}

rmSync(work, { recursive: true, force: true });
console.log('');
console.log(`${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
