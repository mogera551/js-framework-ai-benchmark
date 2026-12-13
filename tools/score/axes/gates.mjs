// §6.1's gates — the catastrophe caps — computed from the checkpoint trees a run
// keeps beside its trace (audit §255, decision G1): the harness records every
// checkpoint as evidential, and the trees are what §2.2's evidential test reads.
//
//   gates.boot  fails exactly where no evidential checkpoint had build_ok; a run
//               holding no evidential checkpoint fails it.
//   gates.core  fails exactly where none had core_passed_any; a run holding no
//               evidential checkpoint takes its starting tree's verdict, a
//               constant the caller supplies (a Generation task starts with a
//               scaffold that passes no core assertion; a Modification or Repair
//               task's starting tree passes some).
//   Comprehension runs carry no boot gate (they leave that population) and their
//               core gate reads the submission alone — the answer object is what
//               the core set grades, and a run that never submitted fails it.
//
// The gate's share per framework is over C2 runs, weighted by the uniform
// type × level cells (§7.1): the Comprehension cells leave the boot population.
// A cap is applied once, after the axes are aggregated; a share strictly above
// g_fire fires it (§6.4, §6.1).
import { evidentialAt, isToolingWrite } from '../lib/evidential.mjs';
import { treesOf } from '../lib/trees.mjs';
import { effectiveTests } from './k.mjs';
import { mean } from '../lib/stats.mjs';

export { treesOf };

/**
 * The evidential verdict of each of a run's checkpoints, in order, with the trees.
 * Returns [{ kind, build_ok, core_passed_any, evidential, unclassified, witness }].
 */
export function checkpointVerdicts(run, { writesFor, formattingOnly = undefined }) {
  const trees = treesOf(run);
  const entries = run.checkpoints ?? [];
  const writes = writesFor(run);
  const comprehension = run.type === 'Comprehension';
  let excluded = null; // read only for the code types
  return entries.map((cp, i) => {
    if (comprehension) {
      // Only the submission is evidential: the answer object is what the core set grades (§6.1).
      return { ...cp, evidential: cp.kind === 'submission', unclassified: 0, witness: null };
    }
    if (!trees || !trees.manifest.checkpoints?.[i]) return { ...cp, evidential: null, unclassified: 0, witness: 'no checkpoint tree kept' };
    const t = trees.manifest.checkpoints[i];
    if (t.kind !== cp.kind) return { ...cp, evidential: null, unclassified: 0, witness: 'the tree entry is of another checkpoint kind' };
    excluded ??= effectiveTests(run, { root: run.root });
    const startSha = trees.manifest.start ?? {};
    const start = (p) => (p in startSha ? trees.blob(startSha[p]) : null);
    const now = (p) => (p in t.changed ? trees.blob(t.changed[p]) : t.deleted.includes(p) ? null : start(p));
    const paths = [...new Set([...Object.keys(t.changed), ...t.deleted])].filter((p) => !isToolingWrite(p, writes));
    const r = evidentialAt({ paths, start, now, excluded, writes, ...(formattingOnly ? { formattingOnly } : {}) });
    return { ...cp, evidential: r.evidential, unclassified: r.unclassified, witness: r.witness };
  });
}

/** The gates of one run over its evidential checkpoints. */
export function runGates(run, { writesFor, startCore = () => null }) {
  // A run's verdicts are one reading of its kept trees: cached, since a bootstrap asks
  // for them thousands of times over the same runs.
  if (run._gates) return run._gates;
  const v = checkpointVerdicts(run, { writesFor });
  const out = gatesOf(run, v, startCore);
  run._gates = out;
  return out;
}

function gatesOf(run, v, startCore) {
  if (run.type === 'Comprehension') {
    const sub = v.find((c) => c.kind === 'submission');
    return { boot: 'not-applicable', core: Boolean(sub) && sub.core_passed_any === true, checkpoints: v };
  }
  const ev = v.filter((c) => c.evidential === true);
  const known = v.every((c) => c.evidential !== null);
  const boot = known ? ev.some((c) => c.build_ok === true) : null;
  let core = null;
  if (known) core = ev.length ? ev.some((c) => c.core_passed_any === true) : startCore(run);
  return { boot, core, checkpoints: v, evidential: ev.length, unclassified: v.reduce((s, c) => s + c.unclassified, 0) };
}

/**
 * A model point's gates: per cell the failing share of C2 runs, the cell-uniform
 * mean share, and which gates fire.
 */
export function scoreGates(runs, { writesFor, startCore, gFire = 0.5 }) {
  const c2 = runs.filter((r) => r.cond === 'c2');
  const cells = new Map();
  for (const r of c2) {
    const key = `${r.type} ${r.level}`;
    if (!cells.has(key)) cells.set(key, []);
    const g = runGates(r, { writesFor, startCore });
    cells.get(key).push({ run: r, ...g });
  }
  const share = (key, gate) => {
    const xs = cells.get(key).filter((g) => g[gate] !== null && g[gate] !== 'not-applicable');
    return xs.length ? mean(xs.map((g) => (g[gate] ? 0 : 1))) : null;
  };
  const perCell = [...cells.keys()].sort().map((key) => ({ cell: key, runs: cells.get(key).length, boot: key.startsWith('Comprehension') ? null : share(key, 'boot'), core: share(key, 'core') }));
  const bootShare = mean(perCell.filter((c) => c.boot !== null).map((c) => c.boot));
  const coreShare = mean(perCell.filter((c) => c.core !== null).map((c) => c.core));
  return {
    cells: perCell, boot_share: bootShare, core_share: coreShare,
    boot_fires: bootShare !== null && bootShare > gFire,
    core_fires: coreShare !== null && coreShare > gFire,
    unclassified_checkpoints: [...cells.values()].flat().filter((g) => g.unclassified > 0).length,
  };
}
