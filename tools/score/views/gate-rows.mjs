// §7.5's gate evidence row (L850): the failing shares behind gates.boot and
// gates.core, the checkpoint evidence under them, and the registered scanner's
// checks where the evidential test reads it.
//
// THE SCANNER'S CHECKS ARE COUNTERFACTUALS. The registered formatting-only
// predicate (tools/score/lib/formatting.mjs) has two refinements, and the row asks
// which checkpoints each one decided: the verdict is re-taken without the
// quoted-region hold-out and without the non-blank line-sequence limb, and a
// checkpoint whose evidential value moves is one that refinement decided. The
// over-classification direction is the formatting-only hunks whose deletion
// joined or split a token boundary outside a quoted region — an upper reading,
// the scanner returning quoted extents and not lexical ones (§7.5, L845).
import { state, FRAMEWORKS, mean, sampleSd, dist, round, pointsByFramework, share, groupBy, cellOf, isComprehension } from './common.mjs';
import { isFormattingOnly, WS } from '../lib/formatting.mjs';
import { evidentialAt, isToolingWrite } from '../lib/evidential.mjs';
import { treesOf } from '../axes/gates.mjs';
import { effectiveTests } from '../axes/k.mjs';

/** The predicate without the quoted-region hold-out: whitespace deleted everywhere. */
export const withoutHoldout = (a, ae, b, be) => (ae === null || be === null ? null : isFormattingOnly(a, [], b, []));

/** A side's normalized lines, with the interior gaps the deletion closed. */
function normalized(lines, ext) {
  return lines.map((line) => {
    const hits = ext.filter(([s, e]) => s < line.to && e > line.from);
    const quoted = (i) => hits.some(([s, e]) => i >= s && i < e);
    let text = '';
    const gaps = [];
    let pendingGap = false;
    for (let i = 0; i < line.text.length; i += 1) {
      const ch = line.text[i];
      if (quoted(line.from + i) || !WS.test(ch)) {
        if (pendingGap && text.length) gaps.push(text.length);
        pendingGap = false;
        text += ch;
      } else {
        pendingGap = true;
      }
    }
    return { text, gaps, kept: hits.length > 0 };
  }).filter((x) => x.text !== '' || x.kept);
}

/** The predicate without the line-sequence limb: the hunk's sides agree once joined. */
export const withoutLineSequence = (a, ae, b, be) => {
  if (ae === null || be === null) return null;
  return normalized(a, ae).map((x) => x.text).join('') === normalized(b, be).map((x) => x.text).join('');
};

/** Formatting-only, and the deletion joined or split a token boundary (upper reading). */
export function boundaryResidue(a, ae, b, be) {
  if (ae === null || be === null || !isFormattingOnly(a, ae, b, be)) return false;
  const A = normalized(a, ae); const B = normalized(b, be);
  return A.some((x, i) => x.gaps.join(',') !== B[i].gaps.join(','));
}

/** Per checkpoint of a code-task run: the evidential verdict as registered and
 *  under the two counterfactuals, the residue, the unclassified hunks. */
export function checkpointProfiles(run) {
  const trees = treesOf(run);
  const entries = run.checkpoints ?? [];
  const writes = run.toolingWrites ?? [];
  let excluded = null;
  return entries.map((cp, i) => {
    if (!trees || !trees.manifest.checkpoints?.[i] || trees.manifest.checkpoints[i].kind !== cp.kind) return { ...cp, known: false };
    const t = trees.manifest.checkpoints[i];
    excluded ??= effectiveTests(run, { root: run.root });
    const startSha = trees.manifest.start ?? {};
    const start = (p) => (p in startSha ? trees.blob(startSha[p]) : null);
    const now = (p) => (p in t.changed ? trees.blob(t.changed[p]) : t.deleted.includes(p) ? null : start(p));
    const paths = [...new Set([...Object.keys(t.changed), ...t.deleted])].filter((p) => !isToolingWrite(p, writes));
    const args = { paths, start, now, excluded, writes };
    let residue = false;
    const asIs = evidentialAt({ ...args, formattingOnly: (a, ae, b, be) => { const v = isFormattingOnly(a, ae, b, be); if (v && boundaryResidue(a, ae, b, be)) residue = true; return v; } });
    const noHold = evidentialAt({ ...args, formattingOnly: withoutHoldout });
    const noSeq = evidentialAt({ ...args, formattingOnly: withoutLineSequence });
    return { ...cp, known: true, evidential: asIs.evidential, unclassified: asIs.unclassified, holdoutDecided: asIs.evidential !== noHold.evidential, lineSequenceDecided: asIs.evidential !== noSeq.evidential, residue: residue && !asIs.evidential };
  });
}

export function gateEvidence(runs, score) {
  const byFw = pointsByFramework(runs);
  const out = {};
  for (const fw of FRAMEWORKS) {
    const pts = byFw.get(fw);
    if (!pts) continue;
    const scored = score.points.filter((p) => p.framework === fw);
    // The failing shares and the gate populations, off the scorer's gates.
    const cellNames = [...new Set(scored.flatMap((p) => p.gates.cells.map((c) => c.cell)))].sort();
    const shareOf = (cell, gate) => {
      const xs = scored.map((p) => p.gates.cells.find((c) => c.cell === cell)?.[gate] ?? null);
      return xs.some((x) => x === null) ? null : { value: round(mean(xs)), between_model_sd: round(sampleSd(xs)) };
    };
    const population = (gate) => cellNames.filter((c) => shareOf(c, gate) !== null).length;
    const compCells = cellNames.filter((c) => c.startsWith('Comprehension'));
    const compContribution = scored.map((p) => {
      const inCore = p.gates.cells.filter((c) => c.core !== null);
      return inCore.filter((c) => c.cell.startsWith('Comprehension')).reduce((s, c) => s + c.core, 0) / inCore.length;
    });
    // The checkpoint evidence, per cell, over the C2 runs.
    const c2 = [...pts.values()].flat().filter((r) => r.cond === 'c2');
    const cells = {};
    const pooledCp = { checkpoints: 0, evidential: 0, holdout: 0, lineSeq: 0, residue: 0, unclassifiedCps: 0, unclassifiedEvidential: 0 };
    for (const [cell, rs] of [...groupBy(c2, cellOf)].sort((a, b) => a[0].localeCompare(b[0]))) {
      if (cell.startsWith('Comprehension')) {
        cells[cell] = { failing: { core: shareOf(cell, 'core') }, note: 'only the submission is evidential in a Comprehension run (§6.1)' };
        continue;
      }
      const prof = rs.map((r) => ({ r, cps: checkpointProfiles(r) }));
      const cps = prof.flatMap((x) => x.cps).filter((c) => c.known);
      const noEvid = prof.filter((x) => x.cps.every((c) => c.known && !c.evidential));
      const onlyNonSubmission = prof.filter((x) => x.cps.some((c) => c.evidential) && !x.cps.some((c) => c.evidential && c.kind === 'submission'));
      const unc = cps.filter((c) => c.unclassified > 0);
      pooledCp.checkpoints += cps.length; pooledCp.evidential += cps.filter((c) => c.evidential).length;
      pooledCp.holdout += cps.filter((c) => c.holdoutDecided).length; pooledCp.lineSeq += cps.filter((c) => c.lineSequenceDecided).length;
      pooledCp.residue += cps.filter((c) => c.residue).length;
      pooledCp.unclassifiedCps += unc.length; pooledCp.unclassifiedEvidential += unc.filter((c) => c.evidential).length;
      cells[cell] = {
        failing: { boot: shareOf(cell, 'boot'), core: shareOf(cell, 'core') },
        runs: rs.length,
        checkpoints_per_run: dist(prof.map((x) => x.cps.length)),
        evidential_share_of_checkpoints: round(share(cps.filter((c) => c.evidential).length, cps.length)),
        runs_decided_only_at_non_submission_checkpoints: round(share(onlyNonSubmission.length, rs.length)),
        runs_with_no_evidential_checkpoint: {
          share: round(share(noEvid.length, rs.length)),
          aborted_on_run_limit: noEvid.filter((x) => x.r.status === 'aborted' && x.r.stop_reason !== 'harness_fault').length,
          green: noEvid.filter((x) => x.r.green && x.r.stop_reason !== 'harness_fault').length,
          harness_fault: noEvid.filter((x) => x.r.stop_reason === 'harness_fault').length,
        },
        checkpoints_with_unclassified_hunks: { count: unc.length, evidential_among_them: unc.filter((c) => c.evidential).length },
        holdout_decided_share: round(share(cps.filter((c) => c.holdoutDecided).length, cps.length)),
        line_sequence_decided_share: round(share(cps.filter((c) => c.lineSequenceDecided).length, cps.length)),
        over_classification_share_upper: round(share(cps.filter((c) => c.residue).length, cps.length)),
      };
    }
    out[fw] = {
      population_cells: { boot: population('boot'), core: population('core') },
      comprehension_contribution_to_core_share: { value: round(mean(compContribution)), between_model_sd: round(sampleSd(compContribution)) },
      comprehension_share_of_core_cells: round(share(compCells.length, population('core'))),
      cells,
      all_c2_code_checkpoints: {
        checkpoints: pooledCp.checkpoints,
        evidential_share: round(share(pooledCp.evidential, pooledCp.checkpoints)),
        holdout_decided_share: round(share(pooledCp.holdout, pooledCp.checkpoints)),
        line_sequence_decided_share: round(share(pooledCp.lineSeq, pooledCp.checkpoints)),
        over_classification_share_upper: round(share(pooledCp.residue, pooledCp.checkpoints)),
        checkpoints_with_unclassified_hunks: pooledCp.unclassifiedCps,
      },
    };
  }
  return {
    row: 'Gate evidence', line: 850,
    grain: 'per framework and cell (C2): the failing shares (the mean over the framework\'s two points of the scorer\'s), the gate populations, and the checkpoint evidence pooled over the framework\'s runs',
    readings: [
      'a run "decided at a checkpoint other than a submission" is one with an evidential checkpoint and no evidential submission checkpoint, so its gate rests on hint or run-end checkpoints alone (the row\'s ground: how much of a gate rests on runs that never submitted)',
      'a checkpoint the quoted-region hold-out decided is one whose evidential value differs when the predicate deletes whitespace inside quoted regions too; the line-sequence limb decided it where the value differs when the hunk\'s two sides are compared joined',
      'the over-classification share counts non-evidential checkpoints with a formatting-only hunk whose deletion closed or opened an interior gap between non-whitespace characters outside a quoted region — an upper reading (L845)',
      'evidential is the scorer\'s, from the kept trees; the harness\'s all-true flags are not read (carry-forward 8)',
    ],
    version_level: {
      empty_gate_population: Object.values(out).every((f) => f.population_cells.boot > 0 && f.population_cells.core > 0) ? 'none: every framework has cells in both gates\' populations' : Object.entries(out).filter(([, f]) => !f.population_cells.boot || !f.population_cells.core).map(([fw]) => fw),
      cap_ordering_break: 'none recorded at 0.9',
      gates_fired: score.points.filter((p) => p.gates.boot_fires || p.gates.core_fires).map((p) => `${p.framework} × ${p.model}`),
      g_fire_majority_untenable: 'none recorded at 0.9',
      band_membership_move_or_breach: 'none recorded at 0.9',
      closed_loop_band_unreachable: 'none recorded at 0.9',
    },
    frameworks: out,
  };
}
export { isComprehension as _isComprehension };
