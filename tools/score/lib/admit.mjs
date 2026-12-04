// Which runs scoring may read (audit §257). A scored value is published under one
// version stamp (§7.2), and every field but the date and the demotions is read off
// the run headers (§2.1). So the scorer refuses, before it computes anything:
//
//   - a run whose stamp names no frozen object — "unfrozen — …" or "none — …" — on
//     any field (tools/lib/stamps.mjs writes those where a frozen object does not
//     hold: the run is identified, and is not a run of the version);
//   - a set of runs whose stamps disagree: one release has one harness, one tasks,
//     one registry, one weights, one corpus, one catalog, one judge, one retriever,
//     one tokenizer and one index_version; the mode field names each framework's
//     frozen scaffold and agrees within a framework;
//   - runs whose stamp names frozen objects other than the ones this scorer reads
//     (catalog/<stem>-<v>.json): the readings and the knots would not be the ones
//     the runs were made under;
//   - a code task's run that kept no checkpoint trees (§2.2's evidential test reads
//     them, audit §255).
// A development pass over stub runs made under a superseded object can ask the
// scorer to report these instead of refusing (allow: true); a published score cannot.

const SHARED = ['harness', 'corpus', 'retriever', 'catalog', 'tasks', 'weights', 'registry', 'judge', 'tokenizer'];
const unclean = (v) => typeof v !== 'string' || /^(unfrozen|none)\b/.test(v);

/** The refusals for a set of run records against the frozen objects in `ctx`. */
export function admissionProblems(runs, ctx, treesPresent) {
  const out = [];
  if (!runs.length) return [{ file: null, why: 'no runs' }];
  for (const r of runs) {
    for (const k of [...SHARED, 'mode']) {
      if (unclean(r.stamps?.[k])) out.push({ file: r.file, why: `the ${k} field names no frozen object: ${String(r.stamps?.[k]).slice(0, 120)}` });
    }
    if (r.type !== 'Comprehension' && !treesPresent(r)) out.push({ file: r.file, why: 'a code task\'s run that kept no checkpoint trees' });
  }
  // One release: the shared fields and index_version agree across every run.
  const first = runs[0];
  for (const k of [...SHARED, 'index_version']) {
    const of = (r) => (k === 'index_version' ? r.index_version : r.stamps?.[k]);
    const other = runs.find((r) => of(r) !== of(first));
    if (other) out.push({ file: other.file, why: `the ${k} field differs within the set: ${String(of(first)).slice(0, 60)} and ${String(of(other)).slice(0, 60)}` });
  }
  // Within a framework the mode field (its frozen scaffold) agrees.
  const modes = new Map();
  for (const r of runs) {
    const m = modes.get(r.framework);
    if (m === undefined) modes.set(r.framework, r.stamps?.mode);
    else if (m !== r.stamps?.mode) { out.push({ file: r.file, why: `the mode field differs within ${r.framework}` }); break; }
  }
  // The stamp names the objects this scorer reads.
  const expect = {
    harness: `harness@${ctx.harnessDigest}`,
    tasks: `tasks@${ctx.tasksDigest}`,
    registry: `registry@${ctx.registryDigest}`,
    weights: `weights@${ctx.weightsDigest} excluded@${ctx.excludedDigest}`,
  };
  for (const [k, v] of Object.entries(expect)) {
    if (first.stamps?.[k] !== v) out.push({ file: first.file, why: `the runs' ${k} is ${String(first.stamps?.[k]).slice(0, 60)}, and the scorer reads ${v}` });
  }
  return out;
}
