// The classifiers a version admits as judges (audit §306–§308, §310), read off its
// conformance record — corpus/classifier-conformance-<version>.json, written by
// tools/check-classifiers.mjs. A version with no record admits none: 0.9's
// classifiers were never built, so its T is the migration success rate alone and
// its F contributes 0 (registry@'s kappa_R_unmeasured reading).
//
// A record whose classifier moved since it was measured is refused, not read: the
// admission belongs to the files the record names, at the digest it gives.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileSha, frozenDigest } from '../../lib/frozen-digest.mjs';

export function loadClassifiers(root, version) {
  const p = join(root, 'corpus', `classifier-conformance-${version}.json`);
  if (!existsSync(p)) return {};
  const rec = JSON.parse(readFileSync(p, 'utf8'));
  const out = {};
  for (const [name, c] of Object.entries(rec.classifiers ?? {})) {
    const files = Object.keys(c.identity?.files ?? {});
    const now = frozenDigest(Object.fromEntries(files.map((f) => [f, existsSync(join(root, f)) ? fileSha(join(root, f)) : 'absent'])));
    if (now !== c.identity.digest) throw new Error(`scoring refused: the classifier ${name} moved since corpus/classifier-conformance-${version}.json measured it (${c.identity.digest} → ${now}) — measure it again with tools/check-classifiers.mjs --write`);
    out[name] = { admitted: c.admitted === true, digest: c.identity.digest, kappa: c.pooled?.kappa ?? null };
  }
  return out;
}

/** Whether a version admits a classifier. */
export const admits = (ctx, name) => ctx?.classifiers?.[name]?.admitted === true;
