// The frozen objects the scored views read, loaded once (audit §256): the weights,
// the exclusion set, the settled knots and the readings. Every object is checked
// to hash to its digest, the way the stamps check them (tools/lib/frozen-digest.mjs),
// before a value is read off it.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  frozenDigest, tasksIdentity, weightsIdentity, excludedIdentity, registryIdentity, harnessIdentity,
} from '../../lib/frozen-digest.mjs';
import { ROWS } from './constants.mjs';
import { loadClassifiers } from './classifiers.mjs';
import { frozenCellsOf } from '../../lib/allocation.mjs';
import { frozenMatrixOf } from '../../lib/matrix.mjs';

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
function held(p, identity, name) {
  if (!existsSync(p)) throw new Error(`no ${p}`);
  const f = read(p);
  if (frozenDigest(identity(f)) !== f.digest) throw new Error(`${name} does not hash to its digest — a frozen object edited after its freeze is not one scoring reads`);
  return f;
}

export function loadContext({ root, version = '0.9' }) {
  const cat = join(root, 'catalog');
  const weights = held(join(cat, `weights-${version}.json`), weightsIdentity, 'catalog/weights');
  const excluded = held(join(cat, `excluded-${version}.json`), excludedIdentity, 'catalog/excluded');
  const registry = held(join(cat, `registry-${version}.json`), registryIdentity, 'catalog/registry');
  const tasks = held(join(cat, `tasks-${version}.json`), tasksIdentity, 'catalog/tasks');
  const harness = held(join(cat, `harness-${version}.json`), harnessIdentity, 'catalog/harness');
  // The exclusion set, keyed the way the axes ask: view | cell | condition.
  const excludedUnits = new Set();
  for (const e of excluded.excluded ?? []) for (const c of e.conditions ?? [null]) excludedUnits.add(`${e.view}|${e.cell}|${c}`);
  const settled = registry.settled ?? {};
  return {
    root,
    version,
    weights: weights.axis,
    viewWeights: weights.views,
    afterExclusions: weights.after_exclusions,
    weightsDigest: weights.digest,
    excludedDigest: excluded.digest,
    registryDigest: registry.digest,
    tasksDigest: tasks.digest,
    harnessDigest: harness.digest,
    allocationCells: harness.allocation.cells,
    // A framework's own cells and matrix where the version's allocation is per
    // framework (1.1's rule, audit §320), the one list otherwise.
    allocationCellsOf: (fw) => frozenCellsOf(harness, fw),
    matrixOf: (fw) => frozenMatrixOf(tasks, fw),
    readings: registry.readings ?? {},
    settled,
    rows: ROWS,
    knots: {
      stg: (nSub) => ({ floor: ROWS.stg_floor, cap: nSub + 1 }),
      touch: { floor: settled.touched_file_knots?.x_floor ?? 1, cap: settled.touched_file_knots?.x_cap ?? 4 },
    },
    /** Whether a (view, cell, condition) pair is excluded from its axis. */
    isExcluded: (view, cell, cond) => excludedUnits.has(`${view}|${cell}|${cond}`),
    excludedUnits: [...excludedUnits].sort(),
    matrix: tasks.matrix_tasks,
    // The classifiers the version admits (audit §310): none at 0.9.
    classifiers: loadClassifiers(root, version),
  };
}
