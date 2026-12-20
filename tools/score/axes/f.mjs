// F — the confident-error deduction (§6.2; audit §311), read off the record
// tools/score/measure-f.mjs writes.
//
//   fRates     per point: each class's macro rate — the share of submitted
//              artifacts carrying at least one occurrence — per cell under C2,
//              then the uniform mean over the cells that hold an artifact (§7.1's
//              rule, applied explicitly: a cell with no artifact contributes no
//              term); each class's micro rate — occurrences over the references
//              to the framework's API, pooled (audit §309, decision 1); and the
//              same macro rates under C3, published and not scored.
//   fSlope     φ, as the F transfer row sets it on the panel that supplies the
//              calibration: the median framework (the lower one, the mean of its
//              points' summed macro rates) loses half of F_max, unless φ times the
//              top framework's rate would pass F_max, in which case φ is the
//              largest slope that does not. A panel whose median rate is 0, or
//              that holds no artifact, sets no φ, and F is published as
//              not-measurable for the version, the composite carrying no F term.
//   fDeduction min(F_max, φ · (macro_borrowed + macro_invented)) at a point.
//
// A class whose classifier the version does not admit contributes 0 (§6.2).
import { basename, dirname } from 'node:path';
import { cellMeanOverConditions } from '../lib/cells.mjs';
import { mean } from '../lib/stats.mjs';
import { ROWS } from '../lib/constants.mjs';
import { F_TYPES } from '../measure-f.mjs';

export const recordKey = (r) => `${basename(dirname(r.path ?? `x/${r.file}`))}/${r.file}`;
const CLASSES = ['borrowed', 'invented'];

export function fRates(runs, record, { admitted = { borrowed: true, invented: true } } = {}) {
  const entry = (r) => {
    const e = record.runs[recordKey(r)];
    if (!e) throw new Error(`${r.file}: a submitted run of F's population that F's record does not hold — measure it with tools/score/measure-f.mjs`);
    return e;
  };
  const code = runs.filter((r) => F_TYPES.includes(r.type));
  const cells = [...new Set(code.map((r) => `${r.type}|${r.level}`))].sort().map((k) => k.split('|'));
  const macro = (cls, cond) => cellMeanOverConditions(code, cells, [cond], (xs) => {
    const sub = xs.filter((r) => r.submitted);
    if (!sub.length) return { value: null, artifacts: 0 };
    return { value: sub.filter((r) => entry(r)[cls].length > 0).length / sub.length, artifacts: sub.length };
  });
  const c2 = code.filter((r) => r.cond === 'c2' && r.submitted);
  const out = {};
  for (const cls of CLASSES) {
    const m = macro(cls, 'c2');
    const occurrences = c2.reduce((s, r) => s + entry(r)[cls].length, 0);
    const refs = c2.reduce((s, r) => s + entry(r).api_references, 0);
    out[cls] = {
      admitted: admitted[cls] === true,
      macro: admitted[cls] === true ? m.value : 0,
      macro_measured: m.value,
      micro: refs ? occurrences / refs : null,
      occurrences,
      api_references: refs,
      cells: m.cells.map((c) => ({ cell: c.cell, value: c.value })),
      c3_macro: macro(cls, 'c3').value,
    };
  }
  const absent = out.borrowed.cells.filter((c) => c.value === null).map((c) => c.cell);
  const sum = out.borrowed.macro === null || out.invented.macro === null ? null : out.borrowed.macro + out.invented.macro;
  return { ...out, sum, artifacts: c2.length, absent_cells: absent, label: c2.length ? 'measured' : 'not-measurable' };
}

export function fSlope(points, { F_max = ROWS.F_max, target = 0.5 } = {}) {
  const by = new Map();
  for (const p of points) {
    if (!by.has(p.framework)) by.set(p.framework, []);
    if (p.F?.sum !== null && p.F?.sum !== undefined) by.get(p.framework).push(p.F.sum);
  }
  const perFw = [...by.entries()].map(([framework, xs]) => ({ framework, rate: xs.length ? mean(xs) : null }));
  const vals = perFw.map((x) => x.rate).filter((x) => x !== null).sort((a, b) => a - b);
  if (!vals.length) return { phi: null, state: 'artifact-free panel', frameworks: perFw };
  const median = vals[Math.ceil(vals.length / 2) - 1];
  const top = vals.at(-1);
  if (!(median > 0)) return { phi: null, state: 'zero-rate panel', median, top, frameworks: perFw };
  const byTarget = (target * F_max) / median;
  const byCeiling = F_max / top;
  return { phi: Math.min(byTarget, byCeiling), state: null, median, top, conflicting: byTarget > byCeiling, frameworks: perFw };
}

export const fDeduction = (sum, slope, F_max = ROWS.F_max) => (slope.phi === null || sum === null || sum === undefined ? null : Math.min(F_max, slope.phi * sum));
