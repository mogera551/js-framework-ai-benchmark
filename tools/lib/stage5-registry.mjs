// The registry values §12 Stage 5 sets, frozen as an extension of the version's
// registry rather than as a replacement for it (audit §271).
//
// WHY AN EXTENSION. §2.1 has the publication stamp's per-version fields "read off
// the run header", and a run's `registry` field names the registry it ran under.
// B's knots and F's slope are read off the panel's own runs (§6.2, §6.3, the F and
// B transfer rows of §6.4), so no run of the panel that sets them can have run
// under a registry carrying them: the 5,600 Stage 5 runs of 0.9 all stamp
// registry@ef3852f8a1966801, which names them as pending. Replacing that object
// would split a published measurement across two objects, which
// tools/freeze-components.mjs refuses for a stamped object. So the values are
// frozen here, in catalog/registry-stage5-<v>.json, an object that names the
// registry it extends; the stamp keeps the header's registry field, and the
// publication carries this object beside it as part of "the calibration registry
// as it stood for the version" (§2.4). That a stamp of the first anchoring
// version cannot name its own knots is a gap the text leaves, carried as item 16.
//
// This module is not one of HARNESS_MODULES (tools/lib/stamps.mjs): it imports
// frozen-digest.mjs and edits nothing the harness group digests.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { frozenDigest } from './frozen-digest.mjs';

export const STAGE5_STEM = 'registry-stage5';

/** The path of a version's Stage 5 registry, relative to the root. */
export const stage5RegistryPath = (version) => `catalog/${STAGE5_STEM}-${version}.json`;

/** The path of a version's Stage 5 record, relative to the root. */
export const stage5RecordPath = (version) => `corpus/stage-5-${version}.json`;

/**
 * What registry-stage5@v is the digest of: the version, the registry it extends
 * (by digest), and the values Stage 5 set. Provenance — the record the values were
 * read from, the time — is outside the identity, as it is for the registry.
 */
export const stage5RegistryIdentity = (f) => ({
  version: f.version,
  extends: { stem: 'registry', digest: f.extends?.digest ?? null },
  values: f.values ?? null,
});

/**
 * One digest over a set of run directories' traces: the SHA-256 of the sorted
 * lines "<dir>/<file> <sha256 of the file's bytes>". It names the run set the
 * values were read off, so the scorer can tell the release they were set on from
 * any other set it is asked to score.
 */
export function traceSetDigest(root, dirs) {
  const lines = [];
  for (const d of dirs) {
    // Resolved as tools/score/lib/runs.mjs's loadRuns resolves it, over the files it reads,
    // and named by the directory's own name so a path and a bare name agree.
    const dir = resolve(root, existsSync(resolve(root, d)) ? d : join('traces', 'runs', d));
    if (!existsSync(dir)) throw new Error(`${dir} does not exist`);
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.json') && !x.endsWith('.rejected.json'))) {
      lines.push(`${basename(dir)}/${f} ${createHash('sha256').update(readFileSync(join(dir, f))).digest('hex')}`);
    }
  }
  lines.sort();
  return { traces: lines.length, sha256: createHash('sha256').update(lines.join('\n')).digest('hex') };
}

/**
 * A version's Stage 5 registry: held where it hashes to its digest and extends the
 * registry digest given; unfrozen where it does not hash; foreign where it extends
 * another registry; none where it is not there.
 */
export function loadStage5Registry(root, version, registryDigest) {
  const rel = stage5RegistryPath(version);
  const p = join(root, rel);
  if (!existsSync(p)) return { state: 'none', rel };
  const f = JSON.parse(readFileSync(p, 'utf8'));
  if (frozenDigest(stage5RegistryIdentity(f)) !== f.digest) return { state: 'unfrozen', rel, f, why: `${rel} does not hash to ${STAGE5_STEM}@${f.digest}` };
  if (registryDigest && f.extends?.digest !== registryDigest) return { state: 'foreign', rel, f, why: `${rel} extends registry@${f.extends?.digest}, not registry@${registryDigest}` };
  return { state: 'held', rel, f };
}

/** Whether two knot pairs are the same pair (exact: both are a rule's output on one set of counts). */
export const sameKnots = (a, b) => Boolean(a && b) && a.lower === b.lower && a.upper === b.upper;
