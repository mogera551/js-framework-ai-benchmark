// §7.5's trap-row rows: R per-stage and per-norm detail (L822), trap-row effective
// weights (L823) and trap coverage and s_R ceiling (L840).
//
// THE TRAPPED SET IS STAGE 5'S (the user's decision of 2026-12-13): the norms the
// composite read — Stage 2's selection less the placements the reading
// empty_gold_set untraps (solid 2 of 4, svelte 1 of 4) — with the frozen table
// (catalog/trap-selection.json, catalog/weights-0.9.json) beside it.
//
// THE UNTRAPPED LABELS (the user's decision of 2026-12-13). §5.3 assigns exactly one
// cause per untrapped norm from its list; a norm the reading empty_gold_set untraps
// carries that reading's own cause, "no gold document set for this framework", marked
// as outside §5.3's list (carry-forward). The other untrapped silent norms carry
// trap-row saturation (§4.1's selection reached T_max without drawing them) or, where
// no level admits them, an empty set of trappable levels.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { state, isState, FRAMEWORKS, mean, sampleSd, dist, round, pointsByFramework, share } from './common.mjs';
import { chain } from '../axes/r.mjs';
import { attribute, ruleFor } from '../../attribute.mjs';
import { compareCandidates, compareIds } from '../../select-traps.mjs';

/** Every candidate of at most tMax pairs over the pool (§4.1's candidate space). */
function candidates(pool, tMax) {
  const out = [];
  const pick = (start, chosen) => {
    if (chosen.length) out.push(chosen);
    if (chosen.length === tMax) return;
    for (let i = start; i < pool.length; i += 1) pick(i + 1, [...chosen, pool[i]]);
  };
  pick(0, []);
  return out;
}
const levelNum = (l) => Number(String(l).replace(/^L/, ''));
const keyOf = (c) => ({ levels: new Set(c.map((x) => x.level)).size, norms: new Set(c.map((x) => x.norm)).size, L: c.map((x) => levelNum(x.level)).sort((a, b) => a - b).join(','), N: [...c.map((x) => x.norm)].sort(compareIds).join(',') });

/** §4.1's two disclosed properties of a selection: key 1's trade (the m the best
 *  candidate covering one level fewer has) and the pairs key 5's tie-break settled
 *  (where a candidate tied with the selection on keys 1–4 exists). */
export function selectionProperties(pool, tMax, selection) {
  const all = candidates(pool, tMax);
  const nLev = new Set(selection.map((x) => x.level)).size;
  const fewer = all.filter((c) => keyOf(c).levels === nLev - 1).sort(compareCandidates)[0] ?? null;
  const ks = keyOf(selection);
  const tied = all.filter((c) => { const k = keyOf(c); return k.levels === ks.levels && k.norms === ks.norms && k.L === ks.L && k.N === ks.N; });
  const same = (a, b) => a.norm === b.norm && a.level === b.level;
  const settled = tied.length > 1 ? selection.filter((x) => tied.some((c) => !c.some((y) => same(x, y)))) : [];
  return { m_with_one_less_level: fewer ? new Set(fewer.map((x) => x.norm)).size : null, candidate_with_one_less_level: fewer, tied_on_keys_1_to_4: tied.length, key5_settled_pairs: settled, candidates_enumerated: all.length };
}

const N_MIN = 20; // §6.4's n_min, as corpus/stage-4-0.9.json reads it ("against n_min 20")
const r4 = (v) => (isState(v) ? v : { value: round(v.value), between_model_sd: round(v.between_model_sd) });
const meanSd = (xs) => (xs.some((x) => x === null) ? null : { value: round(mean(xs)), between_model_sd: round(sampleSd(xs)) });

function silentNorms(root, fw) {
  const c = JSON.parse(readFileSync(join(root, 'catalog', 'classification.json'), 'utf8'));
  return c.measured.filter((m) => m.framework === fw && m.classification === 'silent').map((m) => m.norm_id).sort();
}

/** Per framework: the trapped norms (with each one's gold set and negative control). */
export function rRows(runs, score, { root, normsFor, selectionRel = 'catalog/trap-selection.json' }) {
  const byFw = pointsByFramework(runs);
  const levels = JSON.parse(readFileSync(join(root, 'catalog', 'trap-levels.json'), 'utf8'));
  // The selection the version's tasks object names (tools/lib/matrix.mjs's selectionFileOf, audit §320).
  const selection = JSON.parse(readFileSync(join(root, ...selectionRel.split('/')), 'utf8'));
  const admits = new Map(levels.norms.map((n) => [n.norm_id, n.admits ?? []]));
  const goldSets = JSON.parse(readFileSync(join(root, 'corpus', 'gold-sets.json'), 'utf8')).sets;
  const goldTag = (task, fw) => goldSets.find((g) => g.task === task && g.framework === fw)?.version_tag ?? null;
  const detail = {};
  const weights = {};
  const coverage = {};
  for (const fw of FRAMEWORKS) {
    const pts = byFw.get(fw);
    if (!pts) continue;
    const norms = normsFor(fw);
    const trapped = norms.filter((n) => !n.untrapped);
    const scored = score.points.filter((p) => p.framework === fw);
    const trapRuns = (rs) => rs.filter((r) => r.type === 'Trap');
    const normOf = (r) => norms.find((n) => n.task === r.task) ?? null;
    // ---- L822 ------------------------------------------------------------------------
    const perPoint = [...pts.entries()].map(([model, rs]) => {
      const tr = trapRuns(rs).filter((r) => { const n = normOf(r); return n && !n.untrapped; });
      const ch = tr.map((r) => ({ r, c: chain(r, normOf(r)) }));
      const r1Adm = ch.length;
      const r1 = share(ch.filter((x) => x.c.r1).length, r1Adm);
      const byCond = Object.fromEntries(['c2', 'c3'].map((cond) => {
        const adm = ch.filter((x) => x.r.cond === cond && x.c.r1 && !x.c.hinted);
        const pass = adm.filter((x) => x.c.r2 && x.c.r3 && x.c.r4 && x.c.r5).length;
        return [cond, { admissible: adm.length, rate: adm.length ? pass / adm.length : null }];
      }));
      const allTrap = trapRuns(rs);
      const amb = allTrap.filter((r) => {
        const n = normOf(r);
        if (!n) return false;
        const c = chain(r, n);
        // A 0.8 run is read under 1.1's rule, R1 on every trap run (audit §319); a 0.7 run as 1.0 published it.
        return attribute({ events: r.events }, { gold_documents: n.gold, version_tag: goldTag(r.task, fw), holds: c.r4 }, ruleFor(r.schema)).stage === 'ambiguous';
      }).length;
      const offCorpus = allTrap.filter((r) => { const n = normOf(r); return n && r.green && r.hints.length === 0 && !r.opens.some((o) => n.gold.includes(o.doc_id)); }).length;
      return {
        model, r1, r1Adm, byCond,
        unaided: share(allTrap.filter((r) => r.hints.length === 0).length, allTrap.length),
        atMostStep1: share(allTrap.filter((r) => r.hints.reduce((m, h) => Math.max(m, h.step), 0) <= 1).length, allTrap.length),
        offCorpus: share(offCorpus, allTrap.length),
        ambiguous: amb,
        queriesUnhinted: allTrap.map((r) => r.queriesUnhinted),
      };
    });
    const ann = (n) => (n === 0 ? 'not-computable' : n < N_MIN ? 'under-observed' : null);
    const perNorm = {};
    for (const n of trapped) {
      for (const cond of ['c2', 'c3']) {
        const xs = scored.map((p) => p.axes.R.per_task.find((t) => t.norm === n.norm && t.cond === cond)?.survived_share ?? null);
        perNorm[`${n.norm}|${n.level}|${cond}`] = meanSd(xs) ?? state('notDefined', 'a point has no runs of this placement');
      }
    }
    detail[fw] = {
      configuration: '{R1, R2–5} (the floor configuration, reading kappa_R_unmeasured)',
      R1: {
        rate: meanSd(perPoint.map((p) => p.r1)),
        admissible_per_point: Object.fromEntries(perPoint.map((p) => [p.model, { count: p.r1Adm, annotation: ann(p.r1Adm) }])),
        population: 'trap runs of the trapped norms, C2 and C3 pooled',
      },
      'R2–5': Object.fromEntries(['c2', 'c3'].map((cond) => {
        const counts = perPoint.map((p) => p.byCond[cond].admissible);
        const rates = perPoint.map((p) => p.byCond[cond].rate);
        return [cond, {
          rate: rates.some((x) => x === null) ? state('notDefined', `no admissible observation at ${rates.filter((x) => x === null).length} of the framework's ${rates.length} points`) : meanSd(rates),
          admissible_per_point: Object.fromEntries(perPoint.map((p) => [p.model, { count: p.byCond[cond].admissible, annotation: ann(p.byCond[cond].admissible) }])),
          annotations: ['agreement-short: the rate rests on R4 / R5, and κ_R was not measured (reading kappa_R_unmeasured)'],
        }];
      })),
      attribution: 'the attribution criterion cleared at Stage 4 (a′): 263/263 agreements, one-sided bound 98.87% against a_uniq 90% (corpus/stage-4-0.9.json), so no rate carries attribution-short',
      per_norm_and_level_survival: perNorm,
      ambiguous_attributions: perPoint.reduce((s, p) => s + p.ambiguous, 0),
      unaided_share: meanSd(perPoint.map((p) => p.unaided)),
      share_receiving_at_most_step_1: meanSd(perPoint.map((p) => p.atMostStep1)),
      unhinted_query_count: dist(perPoint.flatMap((p) => p.queriesUnhinted)),
      off_corpus_green_share: meanSd(perPoint.map((p) => p.offCorpus)),
    };
    // §4.1's pool for the framework: its silent norms × the levels each admits, less
    // the placements the minimum core set floor removed (none at 0.9).
    const silentForPool = silentNorms(root, fw);
    const pool = silentForPool.flatMap((n) => (admits.get(n) ?? []).map((level) => ({ norm: n, level })))
      .sort((a, b) => compareIds(a.norm, b.norm) || levelNum(a.level) - levelNum(b.level));
    const frozenSel = selection.by_framework[fw]?.selection ?? [];
    const props = selectionProperties(pool, selection.t_max, frozenSel);
    if (props.candidates_enumerated && compareCandidates(frozenSel, candidates(pool, selection.t_max).sort(compareCandidates)[0]) !== 0) throw new Error(`${fw}: the frozen selection is not §4.1's best candidate over the pool read here`);
    // ---- L823 ------------------------------------------------------------------------
    const m = trapped.length;
    const anchoring = new Map();
    for (const n of trapped) anchoring.set(n.norm, [...(anchoring.get(n.norm) ?? []), n.level]);
    const aTrapShare = scored.map((p) => p.axes.A.cells.filter((c) => c.cell.startsWith('Trap')).length / p.axes.A.cells.length);
    weights[fw] = {
      stage5: {
        m,
        norms: Object.fromEntries([...anchoring].map(([norm, lv]) => [norm, { levels: lv, share_of_R: m ? 1 / m : null }])),
        a_trap_row_share: { value: round(mean(aTrapShare)), cells: scored[0].axes.A.cells.filter((c) => c.cell.startsWith('Trap')).length, of: scored[0].axes.A.cells.length },
      },
      frozen_selection: { m: selection.by_framework[fw]?.m, selection: selection.by_framework[fw]?.selection },
      targeted_norm_ids: trapped.map((n) => n.norm),
      key5_tie_break_pairs: props.key5_settled_pairs.length ? props.key5_settled_pairs : 'none: no candidate ties the selection on keys 1–4',
      key5_candidates_tied_on_keys_1_to_4: props.tied_on_keys_1_to_4,
    };
    // ---- L840 ------------------------------------------------------------------------
    const silent = silentNorms(root, fw);
    const selected = new Set((selection.by_framework[fw]?.selection ?? []).map((s) => s.norm));
    const untrapped = silent.filter((n) => !trapped.some((t) => t.norm === n)).map((n) => {
      const byReading = norms.find((t) => t.norm === n && t.untrapped);
      if (byReading) return { norm: n, cause: byReading.untrapped, outside_section_5_3: true, reading: 'empty_gold_set' };
      if (!(admits.get(n) ?? []).length) return { norm: n, cause: 'an empty set of trappable levels (§5.3)' };
      if (!selected.has(n)) return { norm: n, cause: 'trap-row saturation (§5.3: §4.1\'s selection reached T_max without drawing it)' };
      return { norm: n, cause: state('notDefined', 'selected and not trapped, by no cause this row knows') };
    });
    const lv = [...new Set(trapped.map((t) => t.level))].sort();
    const applicable = scored[0].axes.R.applicable;
    coverage[fw] = {
      n_trap: new Set(trapped.map((t) => t.task)).size,
      m, silent: silent.length,
      levels_covered: lv, mean_level: lv.length ? round(mean(lv.map((l) => Number(l.slice(1)))), 2) : null,
      m_with_one_less_level: props.m_with_one_less_level,
      candidate_with_one_less_level: props.candidate_with_one_less_level,
      s_R_ceiling: round((m / applicable) * 100, 2),
      untrapped_silent_norms: untrapped,
      removed_placements: selection.by_framework[fw]?.removed_placements ?? null,
    };
  }
  const n_core_max = state('notMeasured', 'whether the catalog passed n_core_max is not recorded in the frozen records read here');
  return [
    { row: 'R per-stage and per-norm detail', line: 822, grain: 'per framework (the mean over its two points), with the admissible observation count beside every rate per framework × model point, the grain §5.2-R judges its criterion at', readings: [
      'R1 is the share of the trapped norms\' trap runs with a retrieval.query in the unhinted phase, C2 and C3 pooled; the merged R2–5 rate is, per condition, the share of the unhinted runs that passed R1 and then R2, R3, R4 and R5',
      'agreement-short is carried on every R2–5 rate: the merged stage contains R4 and R5, and the reading kappa_R_unmeasured reads the unmeasured agreement as one below κ_R',
      'ambiguous attributions are counted with tools/attribute.mjs, the norm\'s holding being R4\'s stand-in (the negative control\'s assertions pass in the last submission)',
      'off-corpus green: trap runs green with no ladder injection and no doc.open of the task\'s gold documents (§5.2-R, L529), as a share of the framework\'s trap runs',
    ], n_min: N_MIN, frameworks: detail },
    { row: 'Trap-row effective weights', line: 823, grain: 'per framework: Stage 5\'s trapped norms with the levels each anchors and its share of R (the norm-uniform mean), A\'s trap-row share, the targeted norm IDs; the frozen selection beside it', readings: ['the trapped set is the one the composite read (the user\'s decision of 2026-12-13)'], frameworks: weights },
    { row: 'Trap coverage and s_R ceiling', line: 840, grain: 'per framework', readings: [
      'the untrapped silent norms carry §5.3\'s causes, and the norms the reading empty_gold_set untraps carry that reading\'s cause, outside §5.3\'s list (the user\'s decision of 2026-12-13; carry-forward)',
      's_R\'s attainable ceiling is m / |applicable| × 100, every trapped norm surviving in every run',
    ], version_level: { n_core_max }, frameworks: coverage },
  ];
}
