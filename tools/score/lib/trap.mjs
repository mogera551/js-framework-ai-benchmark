// The trap row's frozen data for R (§5.2-R, §4.1): which norm anchors which trap
// task at which level, per framework, with the gold document set of each. The gold
// sets and the selection are frozen in tasks@v; loading re-checks the files' hashes
// against the frozen object.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { selectionFileOf } from '../../lib/matrix.mjs';

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const fileSha = (p) => createHash('sha256').update(readFileSync(p, 'utf8').split('\r\n').join('\n')).digest('hex');

/**
 * The gold sets and the trap selection, held to tasks@v's `files` digests. The
 * selection is the file the tasks object names: 0.9's catalog/trap-selection.json,
 * or a later version's catalog/trap-selection-<v>.json (audit §320).
 */
export function loadTrap({ root, tasksFile }) {
  const goldPath = join(root, 'corpus', 'gold-sets.json');
  const selRel = selectionFileOf(tasksFile);
  const selPath = join(root, ...selRel.split('/'));
  const files = tasksFile?.files ?? {};
  for (const [rel, p] of [['corpus/gold-sets.json', goldPath], [selRel, selPath]]) {
    if (files[rel] && files[rel].sha256 && files[rel].sha256 !== fileSha(p)) throw new Error(`${rel} is not the file tasks@v froze`);
  }
  const gold = read(goldPath);
  const selection = read(selPath);
  return { goldSets: gold.sets, byFramework: selection.by_framework };
}

/**
 * Every trap placement of a framework: which matrix trap task carries each selected
 * norm at its level. `matrix` is the version's trap tasks' manifests, as
 * [{ id, norm, level }].
 */
export function placementsFor(framework, trap, matrix) {
  const selection = trap.byFramework[framework]?.selection ?? [];
  return selection.map((s) => {
    const hits = matrix.filter((t) => t.norm === s.norm && t.level === s.level);
    if (hits.length !== 1) throw new Error(`the trap selection places ${s.norm} at ${s.level} for ${framework} and the matrix holds ${hits.length} task(s) of it`);
    return { norm: s.norm, level: s.level, task: hits[0].id };
  });
}

/** The matrix's trap tasks: { id, norm, level }. */
export function trapMatrix(root, matrixIds) {
  return matrixIds.map((id) => ({ id, m: read(join(root, 'tasks', id, 'task.json')) }))
    .filter((x) => x.m.type === 'Trap')
    .map((x) => ({ id: x.id, norm: x.m.targets_norm ?? x.m.turns_on_norm, level: x.m.level }));
}
