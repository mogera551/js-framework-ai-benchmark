// The frozen scaffold a measurement was laid on, found by its digest (audit §305).
//
// tools/scaffolds/<fw> is the scaffold the next run is laid on, and it can move:
// audit §302 rebuilt angular's with `ng new --zoneless` for 1.1. A view that read
// "the frozen scaffold" from there read today's files, not the ones the runs it
// reports were laid on, and nothing said so — 1.0's publication stopped
// re-deriving by one value (§7.5's lockfile column at angular, 2728 → 2826) and
// check:publication was the first to notice.
//
// So a scaffold is named by its digest, as the trace's mode field and the gate-3
// records name it, and read from the place that holds those bytes: the live
// scaffold if its digest is the one named, else a release's copy kept under
// corpus/scaffolds-<release>/<fw>, byte for byte as the release laid it. Every
// file is checked against its record, as tools/harness.mjs checks it before a
// run. A digest no place holds is refused — a view that cannot find the files a
// run was laid on stops rather than read others.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { scaffoldDigest } from '../../lib/scaffold.mjs';

/** Where frozen scaffolds are kept, the live one first. */
export const SCAFFOLD_PLACES = [['tools', 'scaffolds'], ['corpus', 'scaffolds-0.9']];

/** The digest of the scaffold a run was laid on, off its mode field
 *  ("…; scaffold <fw>@<digest>", tools/harness.mjs since audit §223), or null. */
export function runScaffold(run) {
  const m = /\bscaffold ([a-z]+)@([0-9a-f]{16})\b/.exec(run?.stamps?.mode ?? '');
  return m && m[1] === run.framework ? m[2] : null;
}

const FOUND = new Map();
/** The files/ directory of the frozen scaffold of a framework at a digest. */
export function frozenScaffold(root, framework, digest) {
  const key = `${root}|${framework}|${digest}`;
  if (FOUND.has(key)) return FOUND.get(key);
  const seen = [];
  for (const place of SCAFFOLD_PLACES) {
    const dir = join(root, ...place, framework);
    if (!existsSync(join(dir, 'scaffold.json'))) continue;
    const rec = JSON.parse(readFileSync(join(dir, 'scaffold.json'), 'utf8'));
    const at = scaffoldDigest(rec.files);
    seen.push(`${place.join('/')}/${framework}@${at}`);
    if (at !== digest) continue;
    if (rec.digest !== at) throw new Error(`${place.join('/')}/${framework}/scaffold.json says ${rec.digest} and its files list digests to ${at}`);
    for (const f of rec.files) {
      const p = join(dir, 'files', ...f.path.split('/'));
      if (!existsSync(p) || createHash('sha256').update(readFileSync(p)).digest('hex') !== f.sha256) {
        throw new Error(`the frozen ${framework} scaffold at ${digest} (${place.join('/')}) does not match its record at ${f.path}`);
      }
    }
    const out = join(dir, 'files');
    FOUND.set(key, out);
    return out;
  }
  throw new Error(`no frozen ${framework} scaffold at ${digest} is kept (${seen.join(', ') || 'none found'}): a release's scaffold that has since been rebuilt is kept under corpus/scaffolds-<release>/ (audit §305)`);
}
