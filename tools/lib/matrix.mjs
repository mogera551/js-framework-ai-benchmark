// §4.1's matrix per framework (audit §320).
//
// WHY PER FRAMEWORK. 0.9's trap selection placed the same norms at the same
// levels at every framework, so one list of tasks was every framework's matrix,
// and the frozen tasks object carries it as `matrix_tasks`. From 1.1 a placement
// with no gold document leaves the pool before the selection (§4.1, carry-forward
// 14, audit §304), and the selection is no longer the same across the panel:
// svelte draws another L4 trap task and solid four other trap tasks. A
// framework's matrix is then the selected non-trap tasks and the trap tasks at
// its own placements — sixteen at every framework, twenty-one across the panel —
// and a framework × task the framework does not place is no cell of its
// allocation, which asked every framework for a pair spec of all twenty-one.
//
// WHAT "SELECTED" READS. A manifest's `selected` says the task is selected for
// the measurement (§4.1; tools/check-tasks.mjs holds it). A non-trap task is in
// every framework's matrix where it is selected, so a pilot candidate the
// adoption criteria do not admit stays authored and out of the matrix; a trap
// task is in a framework's matrix where the selection places its norm at its
// level for that framework, and its manifest says selected where any framework
// places it.
//
// THE SELECTION FILE OF A VERSION. 0.9 froze `catalog/trap-selection.json`, which
// 1.0 published and the scorer holds to tasks@v so that 1.0's publication is
// still re-derived; a later version writes `catalog/trap-selection-<v>.json`
// (tools/select-traps.mjs), and its frozen tasks object names that file.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'];

/** The trap selection file a version freezes, repository-relative. */
export const selectionFile = (version) => (version === '0.9' ? 'catalog/trap-selection.json' : `catalog/trap-selection-${version}.json`);

/** The trap selection file a frozen tasks object names: the one in its `files`, 0.9's where it names none. */
export function selectionFileOf(tasksObj) {
  const named = Object.keys(tasksObj?.files ?? {}).filter((p) => /^catalog\/trap-selection(-[^/]+)?\.json$/.test(p));
  if (named.length > 1) throw new Error(`the tasks object names ${named.length} trap selections (${named.join(', ')}), and a version runs one`);
  return named[0] ?? 'catalog/trap-selection.json';
}

const normOf = (m) => m.targets_norm ?? m.turns_on_norm ?? null;

/**
 * Each framework's matrix, in the order of `ids`: the selected non-trap tasks and
 * the trap tasks at the framework's placements. Refuses a placement no trap task
 * or two trap tasks carry, a placed trap task whose manifest does not say it is
 * selected, and a selected trap task no framework places.
 */
export function matrixByFramework({ ids, manifestOf, selection, frameworks = FRAMEWORKS }) {
  const manifests = new Map(ids.map((id) => [id, manifestOf(id)]));
  const nonTrap = ids.filter((id) => { const m = manifests.get(id); return m.type && m.type !== 'Trap' && m.selected === true; });
  const traps = ids.filter((id) => manifests.get(id).type === 'Trap');
  const placedAnywhere = new Set();
  const out = {};
  for (const fw of frameworks) {
    const placements = selection?.by_framework?.[fw]?.selection;
    if (!Array.isArray(placements)) throw new Error(`the trap selection has no placements for ${fw}`);
    const placed = new Set();
    for (const p of placements) {
      const hits = traps.filter((id) => normOf(manifests.get(id)) === p.norm && manifests.get(id).level === p.level);
      if (hits.length !== 1) throw new Error(`the selection places ${p.norm} at ${p.level} for ${fw}, and ${hits.length} trap task(s) carry it`);
      if (manifests.get(hits[0]).selected !== true) throw new Error(`the selection places ${hits[0]} for ${fw}, and its manifest does not say it is selected`);
      placed.add(hits[0]);
      placedAnywhere.add(hits[0]);
    }
    out[fw] = ids.filter((id) => nonTrap.includes(id) || placed.has(id));
  }
  const stray = traps.filter((id) => manifests.get(id).selected === true && !placedAnywhere.has(id));
  if (stray.length) throw new Error(`${stray.join(', ')} say(s) selected, and the selection places none of them at any framework`);
  return out;
}

/** The union of the frameworks' matrices, in the order of `ids`. */
export const matrixUnion = (ids, byFramework) => ids.filter((id) => Object.values(byFramework).some((m) => m.includes(id)));

/**
 * A live tree's matrices for a version: the task manifests under tasks/ and the
 * version's selection file. What a plan run before the freeze reads (the pilot);
 * the freeze writes the same into the tasks object.
 */
export function liveMatrix(root, version, frameworks = FRAMEWORKS) {
  const rel = selectionFile(version);
  const p = join(root, ...rel.split('/'));
  if (!existsSync(p)) throw new Error(`no ${rel} — the version's trap selection (tools/select-traps.mjs)`);
  const selection = JSON.parse(readFileSync(p, 'utf8'));
  const dir = join(root, 'tasks');
  const ids = readdirSync(dir).filter((id) => existsSync(join(dir, id, 'task.json'))).sort();
  const manifestOf = (id) => JSON.parse(readFileSync(join(dir, id, 'task.json'), 'utf8'));
  const byFramework = matrixByFramework({ ids, manifestOf, selection, frameworks });
  return { selectionFile: rel, byFramework, union: matrixUnion(ids, byFramework), manifestOf };
}

/**
 * A frozen tasks object's matrix for one framework: `matrix_by_framework` where
 * the object carries it (1.1 on), the one list every framework ran otherwise.
 */
export function frozenMatrixOf(tasksObj, framework) {
  const by = tasksObj?.matrix_by_framework;
  if (by) {
    if (!Array.isArray(by[framework])) throw new Error(`the tasks object holds no matrix for ${framework}`);
    return by[framework];
  }
  return tasksObj?.matrix_tasks ?? [];
}
