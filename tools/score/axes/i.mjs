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

export function scoreI(root, framework, { nApp = 0 } = {}) {
  const c = classificationOf(root, framework);
  const rate = c.applicable ? (c.excluded + c.surfaced) / c.applicable : null;
  // §5.2-I and §7.2: a framework with fewer than n_app applicable core norms is not
  // scored on I and is listed outside the ranking rather than renormalized. With no
  // I it has no composite (score.mjs's pointComposites).
  if (c.applicable < nApp) return { axis: 'I', value: null, ...c, coverage: rate, not_scored: `fewer than n_app = ${nApp} applicable core norms: listed outside the ranking (§5.2-I, §7.2)` };
  return { axis: 'I', value: ratePoints(rate), ...c, coverage: rate };
}
