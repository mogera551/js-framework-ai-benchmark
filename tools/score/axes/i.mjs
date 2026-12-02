// I — norm coverage (§5.2-I): (structurally excluded + surfaced) / applicable
// norms, over the core catalog's applicable norms, the static route alone at 0.9
// (the runtime route is unsettled: κ_R is unmeasured). Read from the frozen
// catalogue, condition-independent and not a property of any run.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ratePoints } from '../lib/stats.mjs';

/** The classification of a framework: counts of each verdict over its violable norms. */
export function classificationOf(root, framework) {
  const c = JSON.parse(readFileSync(join(root, 'catalog', 'classification.json'), 'utf8'));
  const rows = c.measured.filter((m) => m.framework === framework);
  const count = (v) => rows.filter((m) => m.classification === v).length;
  return { applicable: rows.length, silent: count('silent'), surfaced: count('surfaced'), excluded: count('excluded') };
}

export function scoreI(root, framework) {
  const c = classificationOf(root, framework);
  const rate = c.applicable ? (c.excluded + c.surfaced) / c.applicable : null;
  return { axis: 'I', value: ratePoints(rate), ...c, coverage: rate };
}
