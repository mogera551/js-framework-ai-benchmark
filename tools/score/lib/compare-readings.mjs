// A measurement read twice: as its traces recorded it, and with some of its runs read
// another way. What differs between the two is the size of a fault's effect (audit §324,
// §332, §334).
//
// The second reading is a mapRuns: it takes the loaded runs (tools/score/lib/runs.mjs)
// and gives them back with the ones it reads otherwise replaced. It goes through
// score.mjs's hook of that name, so nothing of a publication is touched.
import { scoreStage5 } from '../score.mjs';
import { loadRuns } from './runs.mjs';
import { fpsr, submissionAndGreen, agentStepsRow, execTest, ladderSteps } from '../views/trace-rows.mjs';
import { publish } from '../publish.mjs';

/**
 * Where two values differ, leaf by leaf: [path, recorded, regraded] for every leaf
 * of two JSON trees that is not equal.
 */
export function differences(a, b, path = '') {
  if (JSON.stringify(a) === JSON.stringify(b)) return [];
  if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) {
    const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])];
    return keys.flatMap((k) => differences(a[k], b[k], path ? `${path}.${k}` : k));
  }
  return [[path, a ?? null, b ?? null]];
}

/** §7.5's rows read off the traces, which a changed run moves where a scored value may not. */
const VIEWS = {
  'L817 first-pass success rate': (rs) => fpsr(rs),
  'L819 ladder steps': (rs) => ladderSteps(rs),
  'L827 submissions and green': (rs) => submissionAndGreen(rs),
  'L829 exec.test': (rs) => execTest(rs),
  'L830 agent steps': (rs) => agentStepsRow(rs, { wallClock: () => null }),
};
const AXES = ['I', 'R', 'P', 'V', 'K', 'T', 'A', 'L'];
const r2 = (x) => (x === null || x === undefined || Number.isNaN(x) ? null : Math.round(x * 100) / 100);
const axisValue = (p, a) => (a === 'R' ? p.axes.R.s_R : a === 'L' ? (p.axes.L.X ? null : p.axes.L.value) : p.axes[a].value);
const pointRows = (s) => s.points.map((p) => ({ framework: p.framework, model: p.model, ...Object.fromEntries(AXES.map((a) => [a, r2(axisValue(p, a))])), total: r2(p.composites.total) }));
const fwRows = (s) => s.frameworks.map((f) => ({ framework: f.framework, total: r2(f.total) }));
/** L's curve at each point, in percent: the share green at the first submission under each push budget. */
const curveRows = (s) => Object.fromEntries(s.points.map((p) => [`${p.framework} × ${p.model}`, Object.fromEntries(p.axes.L.curve.map((c) => [c.tau, r2(c.value)]))]));
const order = (rows) => [...rows].sort((a, b) => b.total - a.total).map((r) => r.framework);

/** The two readings beside each other: { points_moved, curves_moved, views_moved, frameworks, order, _scores }. */
export function compareReadings({ root, dirs, mapRuns }) {
  const base = scoreStage5({ root, dirs });
  const cf = scoreStage5({ root, dirs, mapRuns });
  const before = pointRows(base);
  const points_moved = pointRows(cf).map((p) => {
    const b = before.find((x) => x.framework === p.framework && x.model === p.model);
    const delta = Object.fromEntries([...AXES, 'total'].filter((a) => b[a] !== p[a]).map((a) => [a, { recorded: b[a], regraded: p[a] }]));
    return { framework: p.framework, model: p.model, moved: delta };
  }).filter((p) => Object.keys(p.moved).length);
  const recorded = dirs.flatMap((d) => loadRuns({ root, dir: d }));
  const regraded = mapRuns(recorded);
  return {
    points_moved,
    curves_moved: differences(curveRows(base), curveRows(cf)).map(([path, was, now]) => ({ path, recorded: was, regraded: now })),
    views_moved: Object.fromEntries(Object.entries(VIEWS).map(([name, f]) => [name, differences(f(recorded), f(regraded)).map(([path, was, now]) => ({ path, recorded: was, regraded: now }))])),
    frameworks: { recorded: fwRows(base), regraded: fwRows(cf) },
    order: { recorded: order(fwRows(base)), regraded: order(fwRows(cf)) },
    _scores: { base, cf },
  };
}

/**
 * The publication's rows that differ between the two readings, by the row's line in the
 * specification. `skip` leaves out a row that takes minutes (850, the gate evidence).
 */
export function rowsMoved({ root, dirs, mapRuns, scores, skip = [] }) {
  const plain = (x) => JSON.parse(JSON.stringify(x));
  const only = [817, 818, 819, 821, 822, 823, 824, 825, 826, 827, 829, 830, 832, 834, 836, 838, 840, 841, 842, 844, 845, 847, 848, 849, 850].filter((l) => !skip.includes(l));
  const was = publish({ root, dirs, score: plain(scores.base), only }).rows;
  const now = publish({ root, dirs, score: plain(scores.cf), only, mapRuns }).rows;
  const by = (rows) => new Map(rows.map((r, i) => [`${r.line}|${rows.slice(0, i).filter((x) => x.line === r.line).length}`, r]));
  const a = by(was);
  const b = by(now);
  return Object.fromEntries([...a.keys()].map((k) => [k, differences(plain(a.get(k)), plain(b.get(k) ?? null))]).filter(([, d]) => d.length)
    .map(([k, d]) => [k.replace(/\|0$/, ''), d.map(([path, x, y]) => ({ path, recorded: x, regraded: y }))]));
}
