// The stamp's fields, computed one way for every reader (audit §252, §254).
//
// tools/harness.mjs stamps them on each run (§2.1's `components`, from which
// §7.2's version stamp is read); tools/pilot.mjs computes them for every cell
// before Stage 5 spends anything; tools/check-freeze.mjs reads the same objects.
// A field names its frozen object only where the object still hashes to its
// digest and what the run reads still hashes to what the object froze;
// otherwise it says what it is — "unfrozen — …" or "none — …" — rather than a
// name it does not hold. The run is not refused for it: a task under repair is
// run to confirm the repair (audit §228's p19), and a reader of scored runs
// refuses the stamp instead. Until §254 these lived inside the harness, where
// the pilot could not ask them anything before it spent.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import {
  frozenDigest, tasksIdentity, weightsIdentity, excludedIdentity, registryIdentity, harnessIdentity,
  treeDigest, fileSha, registrySection, tokenDigest, pairSpecDigest, catalogIdentity,
} from './frozen-digest.mjs';

/**
 * The modules tools/harness.mjs imports that decide what a run is handed or
 * what its trace records, and have no field of their own: the C1 bundle's
 * selection, the scaffold's digest, the two files these fields are computed
 * with, and §4.4's localization predicate, which decides every inject.localized
 * (audit §255). retrieve.mjs, tokenizer.mjs and judge.mjs are stamped as
 * retriever@v, tokenizer@v and judge@v.
 */
// tools/lib/withheld.mjs, which push-bundle and the harness import from 1.1 on
// (carry-forward 24, audit §301), joins this list when 1.1 freezes its harness
// group (Step 5 of docs/AOI-spec-1.1-draft.md). Until then the list is 0.9's, so
// that catalog/harness-0.9.json stays readable against it.
export const HARNESS_MODULES = ['tools/push-bundle.mjs', 'tools/lib/scaffold.mjs', 'tools/lib/frozen-digest.mjs', 'tools/lib/stamps.mjs', 'tools/lib/localize.mjs'];

/** The latest catalog/<stem>-<v>.json in a directory, by version, or null. */
export function latestFrozen(catalogDir, stem) {
  if (!existsSync(catalogDir)) return null;
  const re = new RegExp(`^${stem}-(\\d+)\\.(\\d+)\\.json$`);
  const found = readdirSync(catalogDir).map((f) => [f, re.exec(f)]).filter(([, m]) => m)
    .sort((a, b) => (Number(a[1][1]) - Number(b[1][1])) || (Number(a[1][2]) - Number(b[1][2])));
  return found.length ? found[found.length - 1][0] : null;
}

/** A frozen object: held where it hashes to its digest, unfrozen where it does not, none where it is not there. */
export function frozenObject(catalogDir, stem, identity) {
  const name = latestFrozen(catalogDir, stem);
  if (!name) return { state: 'none', why: `no catalog/${stem}-<v>.json` };
  const f = JSON.parse(readFileSync(join(catalogDir, name), 'utf8'));
  if (frozenDigest(identity(f)) !== f.digest) return { state: 'unfrozen', why: `catalog/${name} does not hash to its digest`, f };
  return { state: 'held', name, f };
}

/** A clean field names its object; the others say "unfrozen" or "none". */
export const isClean = (value) => typeof value === 'string' && !/^(unfrozen|none)\b/.test(value);

const sha16 = (root, rel) => (existsSync(join(root, rel)) ? fileSha(join(root, rel)).slice(0, 16) : 'absent');

/** corpus: the sealed corpus, the adversarial corpus and the C-mix set (§2.1). */
export const corpusStamp = ({ root, sealedVersion }) => `sealed@${sealedVersion} adversarial@${sha16(root, 'corpus/adversarial.json')} c-mix@${sha16(root, 'corpus/c-mix.json')}`;

/** tasks: tasks@v where the run's own task directory and the group's catalogue files hash to what it froze. */
export function tasksStamp({ root, catalogDir, taskId }) {
  const o = frozenObject(catalogDir, 'tasks', tasksIdentity);
  if (o.state !== 'held') return `${o.state} — ${o.why}`;
  const mine = treeDigest(join(root, 'tasks', taskId)).digest;
  if (o.f.tasks?.[taskId]?.digest !== mine) return `unfrozen — ${taskId} differs from tasks@${o.f.digest}`;
  const moved = Object.entries(o.f.files ?? {}).filter(([p, x]) => !existsSync(join(root, p)) || fileSha(join(root, p)) !== x.sha256).map(([p]) => p);
  if (moved.length) return `unfrozen — ${moved.join(', ')} differ from tasks@${o.f.digest}`;
  return `tasks@${o.f.digest}`;
}

/** weights: weights@v with the excluded@v it was checked at. */
export function weightsStamp({ catalogDir }) {
  const w = frozenObject(catalogDir, 'weights', weightsIdentity);
  const x = frozenObject(catalogDir, 'excluded', excludedIdentity);
  if (w.state !== 'held') return `${w.state} — ${w.why}`;
  if (x.state !== 'held') return `${x.state} — ${x.why}`;
  if (w.f.checked_at?.excluded !== x.f.digest) return `unfrozen — weights@${w.f.digest} was checked at excluded@${w.f.checked_at?.excluded}, not at excluded@${x.f.digest}`;
  return `weights@${w.f.digest} excluded@${x.f.digest}`;
}

/** registry: registry@v where §6.4's text, and the ladder's steps where the object carries them, hash to what it froze. */
export function registryStamp({ root, catalogDir }) {
  const o = frozenObject(catalogDir, 'registry', registryIdentity);
  if (o.state !== 'held') return `${o.state} — ${o.why}`;
  const specPath = join(root, o.f.spec?.path ?? '');
  const section = existsSync(specPath) ? registrySection(readFileSync(specPath, 'utf8')) : null;
  const digest = section ? createHash('sha256').update(section).digest('hex') : null;
  if (digest !== o.f.spec?.digest) return `unfrozen — §6.4 of ${o.f.spec?.path} no longer hashes to registry@${o.f.digest}'s`;
  if (o.f.ladder) {
    const p = join(root, o.f.ladder.path ?? '');
    if (!existsSync(p) || fileSha(p) !== o.f.ladder.sha256) return `unfrozen — ${o.f.ladder.path} no longer hashes to registry@${o.f.digest}'s`;
  }
  return `registry@${o.f.digest}`;
}

/** tools/harness.mjs's own digest. */
export const harnessSelf = (T, root) => tokenDigest(T, readFileSync(join(root, 'tools', 'harness.mjs'), 'utf8'), 'harness.mjs');

/** Each of HARNESS_MODULES's digests, or 'absent'. */
export const moduleDigests = (T, root) => Object.fromEntries(HARNESS_MODULES.map((p) => [p,
  existsSync(join(root, p)) ? tokenDigest(T, readFileSync(join(root, p), 'utf8'), p) : 'absent']));

/** Each pair spec under tools/pair-specs, as { '<fw>.<task>': digest }. */
export function pairSpecDigests(root) {
  const dir = join(root, 'tools', 'pair-specs');
  if (!existsSync(dir)) return {};
  return Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.json')).sort()
    .map((f) => [f.replace(/\.json$/, ''), pairSpecDigest(join(dir, f))]));
}

/**
 * harness: harness@v where the harness's own digest, its modules', and the
 * pair spec this run reads hash to what catalog/harness-<v>.json froze. A field
 * that is not clean still carries the harness's own digest, which is all the
 * field carried before §254, so a run of a harness under development stays
 * identified.
 */
export function harnessStamp({ T, root, catalogDir, framework, taskId, self = harnessSelf(T, root) }) {
  const tail = `; self@${self}`;
  const o = frozenObject(catalogDir, 'harness', harnessIdentity);
  if (o.state !== 'held') return `${o.state} — ${o.why}${tail}`;
  const off = [];
  if (o.f.self !== self) off.push('tools/harness.mjs');
  const mods = moduleDigests(T, root);
  for (const p of [...new Set([...Object.keys(o.f.modules ?? {}), ...Object.keys(mods)])].sort()) {
    if ((o.f.modules ?? {})[p] !== mods[p]) off.push(p);
  }
  const key = `${framework}.${taskId}`;
  const specPath = join(root, 'tools', 'pair-specs', `${key}.json`);
  if (!o.f.pair_specs?.[key]) off.push(`tools/pair-specs/${key}.json (not frozen)`);
  else if (!existsSync(specPath) || pairSpecDigest(specPath) !== o.f.pair_specs[key]) off.push(`tools/pair-specs/${key}.json`);
  if (off.length) return `unfrozen — ${off.join(', ')} ${off.length === 1 ? 'differs' : 'differ'} from harness@${o.f.digest}${tail}`;
  return `harness@${o.f.digest}`;
}

/** catalog: catalog@v over the catalog's content, then the FW versions it was classified against. */
export const catalogStamp = ({ root, classifiedAgainst }) => `catalog@${frozenDigest(catalogIdentity(root))} ${classifiedAgainst ?? '?'}`;
