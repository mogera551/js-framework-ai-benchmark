// The digest of a frozen scaffold (audit §223): one line per file, "<stored
// path> <sha256>", sorted by stored path, hashed, and cut to sixteen hex
// digits. tools/build-scaffolds.mjs writes it and tools/harness.mjs recomputes
// it from the file list rather than trusting the field, so the digest a trace
// stamps is the digest of the files the run was laid on.
import { createHash } from 'node:crypto';

export function scaffoldDigest(files) {
  const lines = [...files].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0)).map((f) => `${f.path} ${f.sha256}`);
  return createHash('sha256').update(lines.join('\n')).digest('hex').slice(0, 16);
}
