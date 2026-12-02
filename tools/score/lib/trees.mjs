// A run's kept checkpoint trees (tools/harness.mjs, audit §255), beside its trace.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/** A run's kept checkpoint trees, or null where the run kept none. */
export function treesOf(run) {
  // Read once per run: a bootstrap scores the same runs thousands of times.
  if (run._trees === undefined) run._trees = readTrees(run);
  return run._trees;
}

function readTrees(run) {
  if (!run.path) return null;
  const dir = run.path.replace(/\.json$/, '.checkpoints');
  const mp = join(dir, 'manifest.json');
  if (!existsSync(mp)) return null;
  const m = JSON.parse(readFileSync(mp, 'utf8'));
  return { manifest: m, blob: (sha) => readFileSync(join(dir, 'blobs', sha)) };
}

/** The last submission's tree entry, or null where the run submitted none. */
export const lastSubmission = (trees) => trees.manifest.checkpoints.filter((c) => c.kind === 'submission').at(-1) ?? null;
