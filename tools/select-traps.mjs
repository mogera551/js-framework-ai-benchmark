#!/usr/bin/env node
// §4.1's trap selection, run as an instrument rather than by hand.
//
//   node tools/select-traps.mjs [--t-max 4] [--out catalog/trap-selection-1.1.json]
//
// The default output is the selection of the version under construction (1.1).
// catalog/trap-selection.json is the selection 0.9 froze and 1.0 published: tasks@v
// holds its digest and the scorer refuses another file in its place, so a rerun
// does not write it (audit §304).
//
// §4.1 fixes the rule completely, and this file follows it rather than
// inventing one. A candidate is a set of at most T_max (norm, level) pairs
// drawn from the pool — the levels the norm-intrinsic trap level data admits
// for the norms silent on that framework, less the placements §4.5-c's minimum
// core set floor removed for it — and the selection is the candidate that is
// LEXICOGRAPHICALLY best on:
//
//   1. the number of distinct levels covered            (larger wins)
//   2. the number of distinct norms used                (larger wins)
//   3. the sorted sequence of levels, smallest first    (smaller wins)
//   4. the sorted sequence of norm IDs, smallest first  (smaller wins)
//   5. the sorted sequence of (norm ID, level) pairs,
//      ordered by norm ID and then by level             (smaller wins)
//
// Three details of that are load-bearing and are implemented from the words
// rather than from an intuition about what a lexicographic rule usually does:
//
//   BYTE-WISE IDS. Keys 4 and 5 sort and compare norm IDs, and §4.1 fixes the
//   comparison as byte-wise over the published form, for the reason resolver_id
//   and diff_id are registered at all: a locale-sensitive collation is an
//   instrument, and this one has to be reproducible from published data alone.
//   So the comparison here is over UTF-8 bytes and not over JavaScript's
//   default string order, which agrees on ASCII and does not in general.
//
//   THE PREFIX RULE INVERTS. Sequences of unequal length are compared position
//   by position, and where one is a PROPER PREFIX of the other the LONGER wins
//   — the opposite of ordinary lexicographic order, and deliberately so:
//   "taking the longer fills the row to T_max whenever candidates remain, which
//   is what the row is sized for".
//
//   KEY 5 IS NOT DECORATION. §4.1 says in its own words that this is the third
//   revision at which the claim "keys 1-4 order the candidates" has been false:
//   keys 3 and 4 sort levels and norm IDs SEPARATELY, so between them they
//   record which levels are covered and which norms are used but never which
//   norm sits at which level. Two candidates differing only by an exchange of
//   two norms' levels agree on all four. Key 5 is a faithful encoding of the
//   candidate itself, which is what makes the order total.
//
// What comes out: m (distinct norms — the trapped-norm count), n_trap (pairs,
// the framework's trap task count) and n_lev (distinct levels, the number of
// CELLS the trap row occupies). §4.1 registers m <= n_trap <= T_max and
// n_lev <= n_trap, and this file checks both on its own output rather than
// trusting them.

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');

// ---- the order --------------------------------------------------------------

/** Byte-wise over the published form, smallest first (§4.1). */
export function compareIds(a, b) {
  return Buffer.compare(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

/**
 * Compare two sequences position by position, smaller element first; where one
 * is a proper prefix of the other the LONGER wins. Returns < 0 when a is
 * preferred.
 */
function compareSeq(a, b, cmp) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const c = cmp(a[i], b[i]);
    if (c !== 0) return c;
  }
  // The prefix rule, inverted on purpose: longer is preferred.
  return b.length - a.length;
}

const levelNum = (l) => Number(String(l).replace(/^L/, ''));

/** The five keys of §4.1, as a comparable tuple. Returns < 0 when a is better. */
export function compareCandidates(a, b) {
  const key = (c) => {
    const levels = c.map((p) => levelNum(p.level)).sort((x, y) => x - y);
    const norms = c.map((p) => p.norm).sort(compareIds);
    const pairs = [...c].sort((x, y) => compareIds(x.norm, y.norm) || levelNum(x.level) - levelNum(y.level));
    return {
      distinctLevels: new Set(levels).size,
      distinctNorms: new Set(norms).size,
      levels,
      norms,
      pairs,
    };
  };
  const ka = key(a), kb = key(b);
  // 1 and 2 are maximised.
  if (ka.distinctLevels !== kb.distinctLevels) return kb.distinctLevels - ka.distinctLevels;
  if (ka.distinctNorms !== kb.distinctNorms) return kb.distinctNorms - ka.distinctNorms;
  // 3, 4 and 5 are minimised, under the inverted prefix rule.
  const k3 = compareSeq(ka.levels, kb.levels, (x, y) => x - y);
  if (k3 !== 0) return k3;
  const k4 = compareSeq(ka.norms, kb.norms, compareIds);
  if (k4 !== 0) return k4;
  return compareSeq(ka.pairs, kb.pairs, (x, y) => compareIds(x.norm, y.norm) || levelNum(x.level) - levelNum(y.level));
}

// ---- the argmax -------------------------------------------------------------

const MAX_CANDIDATES = 5_000_000;

/**
 * The best candidate over `pool`, a list of {norm, level}. `fixed` is the
 * retained set of a constrained re-run: those pairs are in every candidate, the
 * keys are evaluated over the whole selection including them, and the pool is
 * expected to have been narrowed by the caller to the norms the re-run may draw
 * from.
 */
export function select(pool, tMax, fixed = []) {
  const slots = tMax - fixed.length;
  if (slots < 0) throw new Error('the retained set is already larger than T_max');
  let best = null;
  let seen = 0;

  const pick = (start, chosen) => {
    if (chosen.length > 0 || fixed.length > 0) {
      seen++;
      if (seen > MAX_CANDIDATES) throw new Error('the candidate space is larger than this tool will enumerate');
      const candidate = [...fixed, ...chosen];
      if (best === null || compareCandidates(candidate, best) < 0) best = candidate;
    }
    if (chosen.length === slots) return;
    for (let i = start; i < pool.length; i++) pick(i + 1, [...chosen, pool[i]]);
  };
  pick(0, []);
  return best ?? [];
}

/** m, n_trap and n_lev, and §4.1's two inequalities checked on them. */
export function shapeOf(selection, tMax) {
  const m = new Set(selection.map((p) => p.norm)).size;
  const nTrap = selection.length;
  const nLev = new Set(selection.map((p) => p.level)).size;
  const problems = [];
  if (!(m <= nTrap)) problems.push(`§4.1 requires m <= n_trap; m=${m} n_trap=${nTrap}`);
  if (!(nTrap <= tMax)) problems.push(`§4.1 requires n_trap <= T_max; n_trap=${nTrap} T_max=${tMax}`);
  if (!(nLev <= nTrap)) problems.push(`§4.1 requires n_lev <= n_trap; n_lev=${nLev} n_trap=${nTrap}`);
  return { m, n_trap: nTrap, n_lev: nLev, problems };
}

/**
 * §4.1's constrained re-run. The pairs already selected for norms that are
 * still silent are held fixed, and only the vacated slots are re-filled — from
 * norms NOT already in the selection, less the placements this version dropped.
 *
 * The restriction to unselected norms is not tidiness. §4.1 gives the arithmetic:
 * a vacated slot re-filled from a RETAINED norm's unselected levels leaves every
 * already-selected pair in place while still changing that norm's level set, and
 * x_j is a mean over the levels the norm anchors, so it moves — by up to a third,
 * which is enough to make w_R times the total loss exceed w_I at the one-point
 * margin §7.1 registers, turning a conversion the bound calls always positive
 * negative. Where no unselected candidate exists the slot simply stays empty and
 * n_trap falls, rather than a retained norm growing.
 */
export function rerun({ prior, stillSilent, admits, dropped = [], tMax }) {
  const silent = new Set(stillSilent);
  const isDropped = (p) => dropped.some((d) => d.norm === p.norm && d.level === p.level);
  const retained = prior.filter((p) => silent.has(p.norm) && !isDropped(p));
  const retainedNorms = new Set(retained.map((p) => p.norm));

  const pool = [];
  for (const norm of stillSilent) {
    if (retainedNorms.has(norm)) continue; // retained norms keep their pairs against addition too
    for (const level of admits[norm] ?? []) {
      const pair = { norm, level };
      if (!isDropped(pair)) pool.push(pair);
    }
  }
  pool.sort((a, b) => compareIds(a.norm, b.norm) || levelNum(a.level) - levelNum(b.level));
  return select(pool, tMax, retained);
}

// ---- running it over the version -------------------------------------------

function main() {
  const argv = process.argv.slice(2);
  const flag = (name, fallback) => {
    const i = argv.indexOf(name);
    return i === -1 ? fallback : argv[i + 1];
  };
  const tMax = Number(flag('--t-max', 4));
  if (!Number.isInteger(tMax) || tMax < 1) {
    console.error('--t-max must be a positive integer (§6.4 registers it as 4)');
    process.exit(2);
  }
  const outPath = flag('--out', join(ROOT, 'catalog', 'trap-selection-1.1.json'));

  // The inputs are overridable so tools/test-select-traps.mjs can run the whole
  // tool against a fixture, rather than only the order it implements. The
  // failure this makes testable — a norm the measurement calls silent that the
  // level data says nothing about — is the one that would otherwise leave a norm
  // silently untrapped with no cause published against it (§5.3, §7.5).
  const levelsPath = flag('--levels', join(ROOT, 'catalog', 'trap-levels.json'));
  if (!existsSync(levelsPath)) {
    console.error(`no ${levelsPath} — §4.1 places a norm's tasks at the levels this data admits and nowhere else, so there is nothing to select over`);
    process.exit(2);
  }
  const data = JSON.parse(readFileSync(levelsPath, 'utf8'));
  const classification = JSON.parse(readFileSync(flag('--classification', join(ROOT, 'catalog', 'classification.json')), 'utf8'));
  const panel = JSON.parse(readFileSync(flag('--panel', join(ROOT, 'catalog', 'panel.proposed.json')), 'utf8'));
  const frameworks = (panel.proposed ?? []).map((f) => f.framework);

  // A PLACEMENT WITH NO GOLD DOCUMENT IS KEPT OUT OF THE POOL (carry-forward 14, #30,
  // audit §297 and §304). Its task's gold set for the framework is empty: the
  // sealed corpus holds nothing on the norm for that framework, so R could not be
  // read there, and 0.9 found it at scoring, after the selection had frozen, and
  // untrapped three placements. Read here, before the selection, it draws another.
  const goldPath = flag('--gold-sets', join(ROOT, 'corpus', 'gold-sets.json'));
  const tasksDir = flag('--tasks', join(ROOT, 'tasks'));
  const goldSets = existsSync(goldPath) ? (JSON.parse(readFileSync(goldPath, 'utf8')).sets ?? []) : [];
  const trapTaskAt = new Map();
  if (existsSync(tasksDir)) {
    for (const id of readdirSync(tasksDir)) {
      const mp = join(tasksDir, id, 'task.json');
      if (!existsSync(mp)) continue;
      const m = JSON.parse(readFileSync(mp, 'utf8'));
      if (m.type === 'Trap' && m.targets_norm) trapTaskAt.set(`${m.targets_norm}@${m.level}`, id);
    }
  }
  const goldless = (fw, norm, level) => {
    const task = trapTaskAt.get(`${norm}@${level}`);
    if (!task) return false;
    const set = goldSets.find((g) => g.task === task && g.framework === fw);
    return Boolean(set) && Array.isArray(set.doc_ids) && set.doc_ids.length === 0;
  };

  const heldOut = new Set((classification.held_out?.norms ?? []).map((n) => n.norm_id));
  const admits = Object.fromEntries(data.norms.map((n) => [n.norm_id, n.admits]));

  // The silent set, per framework, read from the measurement (§4.3).
  const silentBy = new Map(frameworks.map((fw) => [fw, []]));
  for (const pair of classification.measured ?? []) {
    if (heldOut.has(pair.norm_id)) continue;
    if (pair.classification !== 'silent') continue;
    if (!silentBy.has(pair.framework)) continue;
    silentBy.get(pair.framework).push(pair.norm_id);
  }

  const problems = [];
  const out = {
    _what: "§4.1's trap selection, per framework. Produced by tools/select-traps.mjs from catalog/trap-levels.json and the silent set of catalog/classification.json. §9-4 freezes it with the level data it feeds on, as part of the `tasks` component group.",
    _not_final: data.removed_placements?._state ?? null,
    t_max: tMax,
    selected_at_utc: new Date().toISOString(),
    by_framework: {},
  };

  for (const fw of frameworks) {
    const silent = [...new Set(silentBy.get(fw) ?? [])].sort(compareIds);
    const removed = data.removed_placements?.by_framework?.[fw] ?? [];
    const notInData = silent.filter((n) => !admits[n]);
    if (notInData.length) {
      problems.push(`${fw}: silent but absent from the trap level data — ${notInData.join(', ')}`);
    }
    const pool = [];
    const goldLess = [];
    for (const norm of silent) {
      for (const level of admits[norm] ?? []) {
        if (removed.some((r) => r.norm === norm && r.level === level)) continue;
        if (goldless(fw, norm, level)) { goldLess.push({ norm, level, task: trapTaskAt.get(`${norm}@${level}`) }); continue; }
        pool.push({ norm, level });
      }
    }
    pool.sort((a, b) => compareIds(a.norm, b.norm) || levelNum(a.level) - levelNum(b.level));

    const selection = select(pool, tMax);
    const shape = shapeOf(selection, tMax);
    problems.push(...shape.problems.map((p) => `${fw}: ${p}`));
    out.by_framework[fw] = {
      silent_norms: silent.length,
      pool_placements: pool.length,
      removed_placements: removed.length,
      gold_less_placements: goldLess,
      selection: [...selection].sort((a, b) => compareIds(a.norm, b.norm) || levelNum(a.level) - levelNum(b.level)),
      m: shape.m,
      n_trap: shape.n_trap,
      n_lev: shape.n_lev,
    };
  }

  // §4.1: the level data is norm-intrinsic and the removal is per framework, so
  // frameworks whose silent sets and removals agree must select identically.
  // Saying so is worth a line, because five identical selections read as a bug.
  const shapes = frameworks.map((fw) => JSON.stringify(out.by_framework[fw].selection));
  out.identical_across_the_panel = new Set(shapes).size === 1;
  out._identical_why = out.identical_across_the_panel
    ? 'Every norm is silent on every framework of the panel and no placement is removed for any of them, so the pool is the same five times and the rule is a function of the pool. This is agreement by construction and not a coincidence.'
    : null;

  writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n');

  for (const fw of frameworks) {
    const r = out.by_framework[fw];
    console.log(`  ${fw.padEnd(8)} m=${r.m} n_trap=${r.n_trap} n_lev=${r.n_lev}   ${r.selection.map((p) => `${p.norm}@${p.level}`).join('  ')}`);
  }
  console.log(`\npool: ${out.by_framework[frameworks[0]]?.pool_placements ?? 0} placements   T_max: ${tMax}   identical across the panel: ${out.identical_across_the_panel}`);
  console.log(`written: ${outPath}`);

  if (problems.length) {
    console.log(`\nFAIL  ${problems.length} problem(s)`);
    for (const p of problems) console.log(`  ${p}`);
    process.exit(1);
  }
  process.exit(0);
}

// Run only when this file IS the entry point. The first form of this guard was
// `process.argv[1].endsWith('select-traps.mjs')`, which is true of
// test-select-traps.mjs as well: importing the module ran the whole selection
// and exited before a single check had been made, and the self-test's output
// was the tool's own report reading as a pass.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { guardArgs(import.meta.url, { string: ['--t-max', '--out', '--levels', '--classification', '--panel', '--gold-sets', '--tasks'] }); main(); }
