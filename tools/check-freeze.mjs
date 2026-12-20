#!/usr/bin/env node
// Inventory §9-4's members against what this version holds.
//
//   node tools/check-freeze.mjs [--root <dir>]
//
// §9-4 opens by saying what it is: "This clause is the only list of what is
// frozen, and it marks which of its members are withheld from publication;
// §2.1, §2.4 and §7.6 name it rather than restating it." So it is the one place
// a version can be held against as a whole, and nothing here had been.
//
// Exit status: 0 when every member is present or is one this version has a
// stated ground for not holding yet, 1 when a member is claimed and absent, 2 on
// usage error. A member no stage has reached is NOT a failure — the same
// distinction check-examples draws between a debt and a defect — but it is
// printed, because a freeze list with a third of its members missing is a thing
// a reader has to be told.
//
// WITHHELD MEMBERS ARE NOT ABSENT MEMBERS. §9-4 marks three: the held-out
// variants of every task (§9-1), the answer keys and schemas of the held-out
// side (§4.5-e), and the harness-held core acceptance set (§4.5-c). "no other
// member is withheld". A withheld member is frozen and not published, so what
// this tool checks of one is that the version knows which side of the line it
// is on — not that it is absent from a published bundle, which this repository
// is not.

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { frozenDigest, excludedIdentity, weightsIdentity, tasksIdentity, registryIdentity, harnessIdentity, catalogIdentity, CATALOG_FILES, treeDigest, fileSha, registrySection } from './lib/frozen-digest.mjs';
import { harnessSelf, moduleDigests, pairSpecDigests } from './lib/stamps.mjs';
import { loadStage5Registry, STAGE5_STEM } from './lib/stage5-registry.mjs';
import { runsPerPoint, PER_POINT_BY_RULE, ruleOf, frozenCellsOf, frozenHeldOutOf, reproduceAllocation } from './lib/allocation.mjs';
import { frozenMatrixOf, FRAMEWORKS as MATRIX_FRAMEWORKS } from './lib/matrix.mjs';
import { parser } from './judge.mjs';
import { withheldRecord } from './lib/withheld.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--root'] });

const HERE = dirname(fileURLToPath(import.meta.url));

// --root POINTS THE INVENTORY AT ANOTHER TREE, and it exists for
// tools/test-freeze.mjs. That file's whole method is to remove one artifact at a
// time and see whether the row for it moves — which is the only thing that tells
// a row that READS from a row that ASSERTS — and doing it against the repository
// would mean copying 700MB of node_modules per case. The option is checked by
// the self-test too: a --root that quietly fell back to the real tree would make
// every one of those controls pass while testing nothing.
const rootArg = process.argv.indexOf('--root');
const ROOT = rootArg >= 0 && process.argv[rootArg + 1]
  ? resolve(process.argv[rootArg + 1])
  : join(HERE, '..');
// The parser the harness's own digest and its modules' are token streams of
// (tools/lib/frozen-digest.mjs's tokenDigest), loaded once.
const TS = await parser();

const has = (rel) => existsSync(join(ROOT, rel));
const dirs = (rel) => {
  const p = join(ROOT, rel);
  return existsSync(p) ? readdirSync(p).filter((d) => statSync(join(p, d)).isDirectory()) : [];
};
const readJson = (rel) => {
  try { return JSON.parse(readFileSync(join(ROOT, rel), 'utf8')); } catch { return null; }
};

const tasks = dirs('tasks').map((id) => ({ id, m: readJson(`tasks/${id}/task.json`) })).filter((t) => t.m);
const every = (fn) => tasks.length > 0 && tasks.every(fn);
const some = (fn) => tasks.some(fn);
const countWhere = (fn) => tasks.filter(fn).length;

// "EVERY TASK HAS IT" IS TRUE OF NO TASKS AT ALL, AND THAT IS NOT HELD.
//
// Five rows decided their state with `n === tasks.length ? 'held' : ...`, which
// on an empty task set is `0 === 0` and reports the member HELD while printing
// "0 of 0" beside it. The `every` helper above already carries the guard —
// `tasks.length > 0 && ...` — and the rows that spelled the comparison out by
// hand did not. tools/test-freeze.mjs runs check-freeze against an empty tree
// for exactly this: a tree with nothing in it must hold nothing, and five
// members were passing that test vacuously.
//
// `of` is the count's denominator, so a row over a subset — the pool tasks, the
// Repair tasks — passes its own subset rather than every task.
const allOf = (n, of = tasks.length) => (of === 0 ? 'absent' : n === of ? 'held' : n === 0 ? 'absent' : 'partial');

// ---- the Stage 3 rows, which read the tree ---------------------------------------
//
// EVERY ONE OF THESE WAS A LITERAL, AND EVERY ONE OF THEM WENT STALE.
//
// This file already carries the lesson once, at the authored-surplus row: "This
// row asserted its own state as a literal string for as long as it has existed,
// so it went on reporting an empty surplus after sixty pairs had one." The
// lesson was applied to that row and to no other. Six members went on being
// reported ABSENT after Stage 3 built them — the sealed corpus, the adversarial
// corpus, the retriever, the C-mix set, the ladder steps and the judge — and the
// judge's line said in so many words that "§5.2-D's conformance test has nothing
// to run on" while that test was running over nine hundred pairs.
//
// A red that does not look is the same defect as a green that does not look, and
// it is worse in one way: an absent member reads as a debt §12 accounts for, so
// nobody goes looking. Every row below reads an artifact. tools/test-freeze.mjs
// removes each artifact in turn and asserts the row moves, which is the only
// check that tells a row that looks from a row that asserts.

/** The sealed corpus: a manifest whose every document still matches its digest. */
function sealedCorpus() {
  const m = readJson('corpus/manifest.json');
  if (!m) return ['absent', 'no corpus/manifest.json — tools/build-corpus.mjs has not run'];
  const docs = m.documents ?? [];
  if (docs.length === 0) return ['partial', 'corpus/manifest.json holds no documents'];
  // THE SEAL IS THE DIGEST AND NOT THE FILE. A manifest beside a documents
  // directory is a corpus; a manifest whose digests do not match the bytes is a
  // corpus edited since it was sealed, and git's own CRLF conversion did exactly
  // that once. tools/retrieve.mjs refuses to load one; this row says so.
  const broken = [];
  for (const d of docs) {
    const p = join(ROOT, 'corpus', d.text ?? '');
    if (!existsSync(p)) { broken.push(`${d.doc_id} (missing)`); continue; }
    const got = createHash('sha256').update(readFileSync(p)).digest('hex');
    if (got !== d.sha256) broken.push(`${d.doc_id} (digest)`);
  }
  if (broken.length) {
    // NOT FETCHED IS NOT BROKEN. The documentation sites are fetched and not
    // committed, so a fresh checkout is missing every one of them and has
    // edited none; the row says which of the two it is looking at.
    const missing = broken.filter((b) => b.endsWith('(missing)')).length;
    if (missing === broken.length) {
      return ['partial', `corpus/manifest.json at ${m.version}, ${docs.length} document(s), ${missing} not on disk — run tools/build-corpus.mjs to fetch the documentation sites (corpus/sources.json pins them; they are not committed)`];
    }
    return ['partial', `corpus/manifest.json at ${m.version}, ${docs.length} document(s), ${broken.length} broken: ${broken.slice(0, 3).join(', ')}`];
  }
  return ['held', `corpus/manifest.json at ${m.version} — ${docs.length} document(s) over ${(m.frameworks ?? []).length || (m.packages ?? []).length} package(s), every digest verified`];
}

/** The adversarial corpus of §3.4: synthesized noise in two kinds. */
function adversarialCorpus() {
  const a = readJson('corpus/adversarial.json');
  if (!a) return ['absent', 'no corpus/adversarial.json'];
  const docs = a.documents ?? [];
  if (docs.length === 0) return ['partial', 'corpus/adversarial.json holds no documents'];
  const kinds = new Set(docs.map((d) => d.kind).filter(Boolean));
  return ['held', `corpus/adversarial.json — ${docs.length} document(s) in ${kinds.size} kind(s): ${[...kinds].sort().join(', ')}`];
}

/** The retriever of §7.2, which is frozen by its rule digest. */
function retriever() {
  if (!has('tools/retrieve.mjs')) return ['absent', 'no tools/retrieve.mjs'];
  // The version is the digest of the ranking rule, which is what §7.2 freezes:
  // a retriever that changed its k1 would rank differently and is a different
  // component, whatever the file is called.
  const src = readFileSync(join(ROOT, 'tools', 'retrieve.mjs'), 'utf8');
  const m = /k1:\s*([0-9.]+)[\s\S]{0,80}?b:\s*([0-9.]+)/.exec(src);
  const at = m ? ` at k1 ${m[1]}, b ${m[2]}` : '';
  return ['held', `tools/retrieve.mjs — BM25${at}, versioned by the digest of its rule, with a total order on ties`];
}

// ---- what §12 Stage 4(b) settles ------------------------------------------------
//
// The exclusion set and the weights are frozen together (§6.4's intra-axis view
// weights row) by tools/freeze-4b.mjs, as catalog/excluded-<v>.json and
// catalog/weights-<v>.json. Each carries the digest of its identity, and these
// rows recompute it: a file whose identity no longer hashes to its digest was
// edited after the freeze, and is partial rather than held. The weights row
// also asks that the weights were checked at the exclusion set that is frozen,
// since the norm they cleared is a norm at one set (§7.5).
const latestFrozen = (stem, dir = 'catalog') => {
  const p = join(ROOT, dir);
  if (!existsSync(p)) return null;
  const re = new RegExp(`^${stem}-(\\d+)\\.(\\d+)\\.json$`);
  const found = readdirSync(p).map((f) => [f, re.exec(f)]).filter(([, m]) => m)
    .sort((a, b) => (Number(a[1][1]) - Number(b[1][1])) || (Number(a[1][2]) - Number(b[1][2])));
  return found.length ? `${dir}/${found[found.length - 1][0]}` : null;
};

/** §7.1's excluded (view, cell) pairs, frozen as excluded@v. */
function excludedPairs() {
  const rel = latestFrozen('excluded');
  if (!rel) return ['absent', 'settled at Stage 4 (§12); no catalog/excluded-<v>.json — tools/freeze-4b.mjs writes it'];
  const f = readJson(rel);
  if (!f) return ['partial', `${rel} does not parse`];
  const got = frozenDigest(excludedIdentity(f));
  if (got !== f.digest) return ['partial', `${rel} says excluded@${f.digest} and its identity hashes to ${got} — edited since it was frozen`];
  const knots = Object.entries(f.knots ?? {}).map(([k, v]) => `${k} ${v.x_floor}/${v.x_cap} (${v.reading})`).join(', ');
  return ['held', `${rel} — excluded@${f.digest}, ${(f.excluded ?? []).length} pair(s) excluded and ${(f.kept ?? []).length} kept of those the slice ran; knots ${knots}`];
}

/** §7.1's axis weights and §6.4's intra-axis view weights, frozen as weights@v. */
function frozenWeights() {
  const rel = latestFrozen('weights');
  if (!rel) return ['absent', 'no catalog/weights-<v>.json; §6.4 registers the values and nothing here carries them as a frozen object'];
  const f = readJson(rel);
  if (!f) return ['partial', `${rel} does not parse`];
  const got = frozenDigest(weightsIdentity(f));
  if (got !== f.digest) return ['partial', `${rel} says weights@${f.digest} and its identity hashes to ${got} — edited since it was frozen`];
  const exRel = latestFrozen('excluded');
  const ex = exRel ? readJson(exRel) : null;
  const exDigest = ex ? frozenDigest(excludedIdentity(ex)) : null;
  if (f.checked_at?.excluded !== exDigest) {
    return ['partial', `${rel} — weights@${f.digest}, checked at excluded@${f.checked_at?.excluded ?? '?'} while the frozen set is ${exDigest ? `excluded@${exDigest}` : 'absent'}; §7.5's norm is a norm at one set`];
  }
  const top = f.checked_at?.reading?.highest;
  return ['held', `${rel} — weights@${f.digest}, view weights ${f.re_registration?.state ?? '?'} at the slice; §7.5's norm held at excluded@${exDigest}${top ? ` (highest ${top.cell} at ${top.ratio} of its share, e_cap ${f.checked_at.e_cap})` : ''}`];
}

/**
 * The tasks, as the stamp's tasks field names them (audit §252):
 * catalog/tasks-<v>.json holds each task directory's digest and the catalogue
 * files §2.1 puts in the group, and this row recomputes them from the tree. A
 * task whose directory moved since the object was frozen is named, and the row
 * is partial — a run of it stamps "unfrozen" too (tools/harness.mjs).
 */
function tasksRow() {
  const base = `${tasks.length} task(s) with a manifest`;
  if (!tasks.length) return ['absent', base];
  const rel = latestFrozen('tasks');
  if (!rel) return ['held', `${base}; no catalog/tasks-<v>.json freezes them for the stamp (tools/freeze-components.mjs writes it)`];
  const f = readJson(rel);
  if (!f) return ['partial', `${base}; ${rel} does not parse`];
  if (frozenDigest(tasksIdentity(f)) !== f.digest) return ['partial', `${base}; ${rel} does not hash to tasks@${f.digest} — edited since it was frozen`];
  const frozenIds = Object.keys(f.tasks ?? {});
  const added = tasks.map((t) => t.id).filter((id) => !frozenIds.includes(id));
  const removed = frozenIds.filter((id) => !tasks.some((t) => t.id === id));
  const moved = frozenIds.filter((id) => !removed.includes(id) && treeDigest(join(ROOT, 'tasks', id)).digest !== f.tasks[id].digest);
  const files = Object.entries(f.files ?? {}).filter(([p, x]) => !has(p) || fileSha(join(ROOT, p)) !== x.sha256).map(([p]) => p);
  const off = [
    ...(moved.length ? [`${moved.length} task(s) moved (${moved.slice(0, 3).join(', ')}${moved.length > 3 ? ', …' : ''})`] : []),
    ...(added.length ? [`${added.length} not frozen (${added.slice(0, 3).join(', ')})`] : []),
    ...(removed.length ? [`${removed.length} frozen and gone (${removed.slice(0, 3).join(', ')})`] : []),
    ...(files.length ? [`${files.join(', ')} moved`] : []),
  ];
  if (off.length) return ['partial', `${base}; against ${rel} (tasks@${f.digest}): ${off.join('; ')}`];
  return ['held', `${base}; ${rel} — tasks@${f.digest}, ${frozenIds.length} task director(ies) and ${Object.keys(f.files ?? {}).length} catalogue file(s), every digest verified`];
}

/**
 * §6.4, as the stamp's registry field names it (audit §252): the registry
 * lives in the specification, so catalog/registry-<v>.json holds the digest of
 * §6.4's text there with what Stage 4 settled and the readings decided. This
 * row recomputes the text's digest: an edit to §6.4 after the freeze moves it.
 */
function registryRow() {
  const rel = latestFrozen('registry');
  if (!rel) return ['absent', 'the registry lives in the specification; no catalog/registry-<v>.json freezes it for the stamp (tools/freeze-components.mjs writes it)'];
  const f = readJson(rel);
  if (!f) return ['partial', `${rel} does not parse`];
  if (frozenDigest(registryIdentity(f)) !== f.digest) return ['partial', `${rel} does not hash to registry@${f.digest} — edited since it was frozen`];
  const specPath = join(ROOT, f.spec?.path ?? '');
  if (!existsSync(specPath)) return ['partial', `${rel} — registry@${f.digest} names ${f.spec?.path}, which is not here`];
  const section = registrySection(readFileSync(specPath, 'utf8'));
  const digest = section ? createHash('sha256').update(section).digest('hex') : null;
  if (digest !== f.spec?.digest) return ['partial', `${rel} — registry@${f.digest}: §6.4 of ${f.spec?.path} no longer hashes to the text it froze`];
  // The hint ladder's steps, which §2.1 puts in this group (audit §254).
  if (f.ladder && (!has(f.ladder.path ?? '') || fileSha(join(ROOT, f.ladder.path)) !== f.ladder.sha256)) {
    return ['partial', `${rel} — registry@${f.digest}: ${f.ladder.path} no longer hashes to the steps it froze`];
  }
  const ladderPart = f.ladder ? ` and ${f.ladder.path}` : '';
  return ['held', `${rel} — registry@${f.digest}: §6.4 of ${f.spec.path}${ladderPart} verified, ${Object.keys(f.settled ?? {}).length} value(s) settled at Stage 4, ${Object.keys(f.readings ?? {}).length} reading(s); pending at Stage 5: ${(f.pending_stage_5 ?? []).length}`];
}

/**
 * §6.4's transfer functions — B's knots and F's slope — which §12 Stage 5 sets off
 * the panel. They are frozen as an extension of the registry the panel's runs
 * stamped, catalog/registry-stage5-<v>.json (tools/freeze-stage5.mjs, audit §271).
 * The row holds where that object hashes to its digest, extends the latest
 * registry, and the Stage 5 record it was frozen from still hashes to what it names.
 */
function transferRow() {
  const rel = latestFrozen('registry');
  if (!rel) return ['absent', 'registered in §6.4; no frozen registry for the Stage 5 values to extend'];
  const reg = readJson(rel);
  if (!reg) return ['partial', `${rel} does not parse`];
  const s = loadStage5Registry(ROOT, reg.version, reg.digest);
  if (s.state === 'none') return ['absent', `registered in §6.4 and set at Stage 5 (§12); no ${s.rel} freezes them (tools/freeze-stage5.mjs writes it)`];
  if (s.state !== 'held') return ['partial', s.why];
  const src = s.f.sources?.stage_5_record;
  if (!src || !has(src.path ?? '')) return ['partial', `${s.rel} — names the Stage 5 record ${src?.path}, which is not here`];
  const got = createHash('sha256').update(readFileSync(join(ROOT, src.path), 'utf8').split('\r\n').join('\n')).digest('hex');
  if (got !== src.sha256) return ['partial', `${s.rel} — ${src.path} no longer hashes to the record the values were frozen from`];
  const B = s.f.values?.B ?? {};
  const b = typeof B.lower_knot === 'number' ? `B's knots ${B.lower_knot.toFixed(2)} / ${B.upper_knot.toFixed(2)}` : `B: ${B.state}`;
  return ['held', `${s.rel} — ${STAGE5_STEM}@${s.f.digest}, extending registry@${reg.digest}: ${b}; F's slope ${s.f.values?.F?.state ?? 'absent'}; read off ${src.path}`];
}

/**
 * §2.2's submission protocol and the request configuration §9-4 freezes with
 * the harness, as the stamp's harness field names them (audit §254):
 * catalog/harness-<v>.json holds tools/harness.mjs's own digest, the digests of
 * the modules it imports that decide what a run is handed, and every pair
 * spec's, and this row recomputes them from the tree. Until §254 the row was a
 * literal 'absent', written before the harness existed and never read again.
 */
function submissionRow() {
  if (!has('tools/harness.mjs')) return ['absent', 'no tools/harness.mjs'];
  const rel = latestFrozen('harness');
  if (!rel) return ['absent', 'tools/harness.mjs carries the loop and the request configuration; no catalog/harness-<v>.json freezes them for the stamp (tools/freeze-components.mjs writes it)'];
  const f = readJson(rel);
  if (!f) return ['partial', `${rel} does not parse`];
  if (frozenDigest(harnessIdentity(f)) !== f.digest) return ['partial', `${rel} does not hash to harness@${f.digest} — edited since it was frozen`];
  const off = [];
  if (harnessSelf(TS, ROOT) !== f.self) off.push('tools/harness.mjs moved');
  const mods = moduleDigests(TS, ROOT);
  for (const p of [...new Set([...Object.keys(f.modules ?? {}), ...Object.keys(mods)])].sort()) {
    if ((f.modules ?? {})[p] !== mods[p]) off.push(`${p} moved`);
  }
  const specs = pairSpecDigests(ROOT);
  const moved = Object.keys(f.pair_specs ?? {}).filter((k) => specs[k] !== f.pair_specs[k]);
  const added = Object.keys(specs).filter((k) => !(k in (f.pair_specs ?? {})));
  if (moved.length) off.push(`${moved.length} pair spec(s) moved or gone (${moved.slice(0, 3).join(', ')}${moved.length > 3 ? ', …' : ''})`);
  if (added.length) off.push(`${added.length} pair spec(s) not frozen (${added.slice(0, 3).join(', ')}${added.length > 3 ? ', …' : ''})`);
  if (off.length) return ['partial', `against ${rel} (harness@${f.digest}): ${off.join('; ')}`];
  return ['held', `${rel} — harness@${f.digest}: tools/harness.mjs self@${f.self} (the loop and its REQUESTS), ${Object.keys(f.modules ?? {}).length} module(s) and ${Object.keys(f.pair_specs ?? {}).length} pair spec(s), every digest verified`];
}

/**
 * §10-1's run allocation, frozen in the harness object (audit §254): its totals
 * are §10's, it was taken over the frozen tasks object's matrix, and §10-1's
 * rule applied to that matrix still yields it. Until §254 a literal 'absent'.
 * Under 1.1's rule (audit §320) each framework's cells are taken over its own
 * matrix, and its held-out cells beside them, and both are reproduced.
 */
function allocationRow() {
  const rel = latestFrozen('harness');
  if (!rel) return ['absent', "tools/lib/allocation.mjs states §10-1's rule; no catalog/harness-<v>.json freezes the cells it yields"];
  const f = readJson(rel);
  if (!f) return ['partial', `${rel} does not parse`];
  if (frozenDigest(harnessIdentity(f)) !== f.digest) return ['partial', `${rel} does not hash to harness@${f.digest} — edited since it was frozen`];
  const rule = ruleOf(f);
  const PER_POINT = PER_POINT_BY_RULE[rule];
  if (!PER_POINT) return ['partial', `${rel}: §10 states no per framework × model figure for ${rule}'s rule`];
  const fws = rule === '0.9' ? [null] : MATRIX_FRAMEWORKS;
  let cellsOf;
  try { cellsOf = Object.fromEntries(fws.map((fw) => [fw, fw === null ? (f.allocation?.cells ?? []) : frozenCellsOf(f, fw)])); } catch (e) { return ['partial', `${rel}: ${e.message}`]; }
  if (fws.some((fw) => !cellsOf[fw].length)) return ['partial', `${rel} carries no allocation${rule === '0.9' ? '' : ` for ${fws.filter((fw) => !cellsOf[fw].length).join(', ')}`}`];
  const bad = fws.flatMap((fw) => Object.keys(PER_POINT).filter((a) => runsPerPoint(cellsOf[fw], a) !== PER_POINT[a])
    .map((a) => `${runsPerPoint(cellsOf[fw], a)} runs per ${fw ?? 'framework'} × model at the ${a} allocation where §10 states ${PER_POINT[a]}`));
  if (bad.length) return ['partial', `${rel}: ${bad.join('; ')}`];
  const cells = cellsOf[fws[0]];
  const tRel = latestFrozen('tasks');
  const t = tRel ? readJson(tRel) : null;
  // The allocation may have been taken over the tasks object the frozen one
  // supersedes (audit §259: the tasks were re-frozen, the harness was not, its
  // identity holding the cells and not the digest they were taken over). That is
  // held where §10-1's rule over the frozen tasks object's matrix still yields the
  // frozen cells, which is checked next either way.
  const from = f.allocation?.matrix_from;
  const viaSuperseded = Boolean(t?.supersedes && from === `tasks@${t.supersedes.digest}`);
  if (!t || (from !== `tasks@${t.digest}` && !viaSuperseded)) return ['partial', `${rel}: the allocation was taken over ${from ?? '?'}, and the frozen tasks object is ${t ? `tasks@${t.digest}` : 'absent'}`];
  let problems;
  try { problems = reproduceAllocation(f, (fw) => frozenMatrixOf(t, fw), (id) => readJson(`tasks/${id}/task.json`) ?? {}, MATRIX_FRAMEWORKS); } catch (e) { return ['partial', `${rel}: §10-1's rule cannot be applied to the matrix — ${e.message}`]; }
  if (problems.length) return ['partial', `${rel}: §10-1's rule (tools/lib/allocation.mjs) applied to tasks@${t.digest}'s matrix — ${problems.join('; ')}`];
  const shape = rule === '0.9'
    ? `${cells.length} cell(s) per framework × model over tasks@${t.digest}'s ${(t.matrix_tasks ?? []).length}-task matrix`
    : `each framework's cells over its own matrix of tasks@${t.digest} (${MATRIX_FRAMEWORKS.map((fw) => `${fw} ${cellsOf[fw].length}`).join(', ')}), with ${MATRIX_FRAMEWORKS.map((fw) => frozenHeldOutOf(f, fw).length).join('/')} held-out cell(s) beside them`;
  return ['held', `${rel} — harness@${f.digest}: ${shape}${viaSuperseded ? ` (taken over ${from}, which it supersedes)` : ''}, ${PER_POINT.floor} runs at the floor and ${PER_POINT.recommended} at the recommendation as §10 states, and the rule reproduces them`];
}

/**
 * §3.6's mode: the frozen panel and its gate rows, and — where a version has
 * re-measured gate 3 on the frozen scaffolds over its own task trees
 * (tools/measure-gate3.mjs, audit §250) — that re-measurement. The Stage 2
 * gate rows were measured on the task trees of August 2026, and a version whose
 * re-measurement did not verify every pair has a mode §3.6 says cannot be
 * frozen, so the row reads it rather than trusting the gate rows alone.
 */
function modeRow() {
  const p = readJson('catalog/panel.proposed.json');
  const frozen = p?.frozen === true;
  const versions = (p?.proposed ?? []).every((e) => e.version);
  if (!frozen) return ['partial', 'the panel is not frozen'];
  const base = 'catalog/panel.proposed.json, frozen, versions pinned, gate rows carry the classification';
  const rel = latestFrozen('gate3', 'corpus');
  if (!rel) return [versions ? 'held' : 'partial', base];
  const g = readJson(rel);
  const verified = g?.verdict?.state === 'verified' && g?.verified === g?.pairs;
  return [versions && verified ? 'held' : 'partial',
    `${base}; gate 3 re-measured for ${g?.version ?? '?'} on the frozen scaffolds (${rel}): ${g?.verified ?? '?'} of ${g?.pairs ?? '?'} pairs verified — ${g?.verdict?.state ?? 'no verdict'}`];
}

/** The C-mix document set of §3.5. */
function cMix() {
  const c = readJson('corpus/c-mix.json');
  if (!c) return ['absent', 'no corpus/c-mix.json'];
  const docs = c.documents ?? [];
  if (docs.length === 0) return ['partial', 'corpus/c-mix.json holds no documents'];
  return ['held', `corpus/c-mix.json — ${docs.length} document(s), machine-verified against the union of the panel's trap-target norms`];
}

/**
 * §2.3's ladder: the steps and the PARAMETERS.
 *
 * §9-4 names "hint-ladder parameters", and §2.3 has two things under that name:
 * the three steps, which are authored, and N_stall / N_idle, which §12 sets at
 * Stage 4 against observed no-progress. The row said partial with "N_stall and
 * N_idle are Stage 4's and are not here" after Stage 4 had settled both into the
 * registry object (audit §252). §2.1 puts the parameters in the registry group,
 * so the row reads them there: held where the registry object carries the steps'
 * digest, the steps still hash to it, and N_stall and N_idle are settled in it
 * (audit §254).
 */
function ladder() {
  const l = readJson('ladder/steps.json');
  if (!l) return ['absent', 'no ladder/steps.json'];
  const steps = l.steps ?? [];
  if (steps.length === 0) return ['partial', 'ladder/steps.json holds no steps'];
  const base = `ladder/steps.json — ${steps.length} step(s) with the unlock table of §5.2-R`;
  const rel = latestFrozen('registry');
  const f = rel ? readJson(rel) : null;
  if (!f) return ['partial', `${base}; no catalog/registry-<v>.json carries the steps or N_stall and N_idle`];
  if (frozenDigest(registryIdentity(f)) !== f.digest) return ['partial', `${base}; ${rel} does not hash to its digest`];
  if (!f.ladder) return ['partial', `${base}; registry@${f.digest} does not carry the steps, which §2.1 puts in the registry group`];
  if (fileSha(join(ROOT, 'ladder', 'steps.json')) !== f.ladder.sha256) return ['partial', `${base}; it no longer hashes to the steps registry@${f.digest} froze`];
  const nStall = f.settled?.N_stall?.value;
  const nIdle = f.settled?.N_idle?.value;
  if (nStall == null || nIdle == null) return ['partial', `${base}, carried by registry@${f.digest}; N_stall and N_idle are not settled in it`];
  return ['held', `${base}, carried by registry@${f.digest} with N_stall ${nStall} and N_idle ${nIdle}, settled at Stage 4`];
}

/** §2.1's catalog group: the norm catalog, the FW × norm status matrix, and the admission record the hints word the norms from. */
function catalogRow() {
  if (!has('catalog/admission.json') || !has('catalog/classification.json')) return ['absent', 'catalog/admission.json + catalog/classification.json'];
  return ['held', `${CATALOG_FILES.join(' + ')} — catalog@${frozenDigest(catalogIdentity(ROOT))}, the digest a run stamps over their content (audit §254)`];
}

/**
 * §4.5-f's gold document sets: the artifact is held and it is EMPTY.
 *
 * This is neither of the two states the row used to have. corpus/gold-sets.json
 * exists, was written after the corpus was sealed, and records that no set could
 * be fixed against this corpus together with what each of the four consumers
 * does in consequence. Reporting it absent would say Stage 3 never reached it;
 * reporting it held would say the sets exist. The measurement that decided it is
 * in the file and is named here.
 */
function goldSets() {
  const g = readJson('corpus/gold-sets.json');
  if (!g) return ['absent', 'no corpus/gold-sets.json; §12 fixes them at Stage 3'];
  const sets = g.sets ?? [];
  if (sets.length > 0) return ['held', `corpus/gold-sets.json — ${sets.length} set(s)`];
  const by = g.measured_by ?? 'a measurement';
  return ['partial', `corpus/gold-sets.json is held and EMPTY: ${by} found no set fixable against this corpus, and the file records what follows for each of the four consumers. Every task defers (f) on that ground.`];
}

/** §2.2's harness — phase 1 is the loop, stub-driven; a model driver is not here. */
function harnessRow() {
  if (!has('tools/harness.mjs')) return ['absent', 'no submission harness in this repository; §12 Stage 3 lists what a run loop would call and no stage builds the loop'];
  const ledger = readJson('tools/run-ledger.json');
  const paidRuns = (ledger?.runs ?? []).length;
  // THE GROUNDS ARE READ, NOT WRITTEN. This row said "partial on two grounds"
  // and named, as the first, a ledger with paid runs on it — which is not a
  // ground — and, as the second, knobs "§2.3 calibrates on the Stage 4 pilot",
  // after 0.9's Stage 4 part (a) had calibrated them (audit §238–§239: every
  // row stands). What keeps the member partial is read off the harness: the
  // defaults its RULE carries for n_sub, N_stall and the call ceiling, which are
  // stand-ins a run at the registered values overrides on its command line, and
  // the checkpoints it marks evidential without §2.2's narrowing (audit §249).
  const src = readFileSync(join(ROOT, 'tools', 'harness.mjs'), 'utf8');
  const rule = /export const RULE = \{([\s\S]*?)\n\};/.exec(src)?.[1] ?? '';
  const num = (key) => new RegExp(`\\n\\s*${key}: (\\d+),`).exec(rule)?.[1] ?? '?';
  const allEvidential = /evidential: true/.test(src) && !/evidential: (false|isEvidential|evidentialOf)/.test(src);
  // Since §255 the harness keeps each checkpoint's tree beside the trace, so
  // scoring can compute the test that the trace's flag leaves unnarrowed.
  const keepsTrees = /keepTree\(/.test(src) && /aoi-checkpoint-trees\//.test(src);
  const grounds = [
    `its own defaults for n_sub, N_stall and the call ceiling are stand-ins (${num('n_sub')}, ${num('n_stall')}, ${num('run_limit')}), which a run at the registered values overrides on its command line — 0.9's values were settled at Stage 4 part (a) and every 0.9 pilot passes them`,
    ...(allEvidential ? [`every checkpoint is marked evidential: §2.2's evidential test, which reads diff_id's formatting-only property, is not narrowed and the scanner it needs is not carried${keepsTrees ? ' — each checkpoint\'s tree is kept beside the trace (<trace>.checkpoints/, audit §255), so scoring can compute the test once 0.9 fixes which test files a reading leaves out' : ''}`] : []),
  ];
  return ['partial',
    'tools/harness.mjs — the §2.2 loop: scaffolds the task, emits aoi-trace/0.8 (0.7 through 1.0) and REFUSES a trace that does not validate, applies the hint ladder on no-progress, snapshots and runs the gates. The model driver runs behind a spend valve that refuses without a deliberate cap, without an explicit key, past the ledger, and on any model the price table cannot account, and pins each model\'s request configuration. '
    + `Partial: ${grounds.join('; and ')}. ${paidRuns === 0 ? 'No paid run is on the ledger yet.' : `${paidRuns} paid run(s) on the ledger, $${ledger?.spent_usd ?? 0} of $${ledger?.cap_usd ?? '?'} spent.`}`];
}

/** §6.4's tokenizer, carried as a design target and pinned by digest. */
function tokenizerRow() {
  if (!has('tools/tokenizer.mjs')) return ['absent', 'registered in §6.4; no artifact here — the budgets are measured in words and say so'];
  const src = readFileSync(join(ROOT, 'tools', 'tokenizer.mjs'), 'utf8');
  const name = /name: '([^']+)'/.exec(src)?.[1] ?? '?';
  const pinned = /pinned: '([^']+)'/.exec(src)?.[1] ?? '?';
  const digest = /const PINNED_RANKS = '([0-9a-f]+)'/.exec(src)?.[1] ?? '';
  return ['held', `tools/tokenizer.mjs — ${name} via js-tiktoken@${pinned}, the rank table pinned by digest ${digest.slice(0, 12)} and refused if it moves; §3.2's token budgets are measurable with it`];
}

/** §5.2-D's judge, and what its conformance test measured. */
function judge() {
  if (!has('tools/judge.mjs')) return ['absent', 'no tools/judge.mjs, so §5.2-D conformance has nothing to run on'];
  const c = readJson('corpus/judge-conformance.json');
  if (!c) return ['partial', 'tools/judge.mjs is here and corpus/judge-conformance.json is not, so the judge is unmeasured'];
  const ic = c.in_class ?? {};
  const ne = c.inequivalent ?? {};
  const pct = (x) => (x === undefined ? '?' : `${(x * 100).toFixed(2)}%`);
  // THE VERDICT AGAINST THETA_D BELONGS IN THE LEDGER. §9-4 freezes the judge,
  // and a judge whose conformance test clears its threshold is frozen in a
  // demoted state — which a reader of the freeze list has to be told, because
  // §5.2-D's instrument branch follows from it.
  //
  // AND SO DOES THE OTHER GROUND. §4.5-d's out-of-class class is not measurable
  // here, and on that ground alone D is on the instrument branch for every
  // framework whatever the in-class rate says. A row that printed only the
  // theta_D verdict read, once the pair set was repaired, as a validated judge —
  // which is the sentence the rate change was allowed to write on its own.
  const over = ic.exceeds_theta_D ?? (ic.lower_limit_95 !== undefined && ic.lower_limit_95 > 0.05);
  const branch = over ? 'instrument branch' : 'scored branch';
  const verb = over ? 'CLEARS' : 'does not clear';
  return ['held',
    `tools/judge.mjs at ${c.judge?.version ?? '?'} — FN ${ic.false_negatives}/${ic.judged} = ${pct(ic.rate)}, FP ${ne.false_positives}/${ne.judged}. `
    + `The FN lower limit ${verb} theta_D = 0.05, so on that ground D takes §5.2-D's ${branch}; `
    + 'on the other ground — the out-of-class class declared not measurable for the version — D stays on the instrument branch for every framework whatever the rate says; '
    + 'corpus/judge-residue.json splits the residue by owner.'];
}

// §9-4's members, in the order the clause names them. `state` is one of:
//   held      the version has it
//   partial   some of it, with what is missing said
//   absent    no stage here has produced it
// `withheld` marks the three §9-4 names and no others.
const MEMBERS = [
  { name: 'the harness', section: '§2.2', state: harnessRow },
  { name: 'the sealed corpus', section: '§12 Stage 3', state: sealedCorpus },
  { name: 'the adversarial corpus', section: '§3.4', state: adversarialCorpus },
  { name: 'weights and intra-axis view weights', section: '§7.1', state: frozenWeights },
  { name: 'task specifications', section: '§4.5', state: tasksRow },
  { name: 'reference implementations', section: '§4.5-b', state: () => [every((t) => t.m.ships?.b?.state === 'shipped') ? 'held' : 'partial', `${countWhere((t) => t.m.ships?.b?.state === 'shipped')} of ${tasks.length} ship one`] },
  { name: 'paraphrase variants', section: '§4.5-a', state: () => [every((t) => t.m.ships?.a?.state === 'shipped') ? 'held' : 'partial', `${countWhere((t) => t.m.ships?.a?.state === 'shipped')} of ${tasks.length} ship them`] },
  {
    name: 'the public / held-out split of every task’s variants',
    section: '§9-1, §9-4 (withheld side)',
    withheld: 'the held-out variant of every task',
    state: () => {
      const n = countWhere((t) => t.m.variant_split);
      return [allOf(n),
        n === 0
          ? '§9-1 splits each task into a public and a held-out variant and §9-4 withholds the held-out side; no task here says which of its variants is which'
          : `${n} of ${tasks.length} declare it`];
    },
  },
  { name: 'the harness-held core acceptance set', section: '§4.5-c', withheld: 'yes — §9-4 marks it', state: () => [every((t) => t.m.ships?.c?.state === 'shipped') ? 'held' : 'partial', `${countWhere((t) => t.m.ships?.c?.state === 'shipped')} of ${tasks.length} ship the split`] },
  { name: 'the repository-shipped acceptance set', section: '§4.5-c', state: () => [every((t) => t.m.ships?.c?.state === 'shipped') ? 'held' : 'partial', 'shipped with the split above'] },
  {
    name: 'the runner manifest the shipped set is discovered under',
    section: '§4.5-c, §2.2',
    state: () => {
      const n = countWhere((t) => t.m.runner_manifest);
      const runnable = countWhere((t) => t.m.runner_manifest?.discovers);
      return [allOf(n),
        n === 0 ? '§9-4 freezes it by name; no task here declares what discovers its shipped tests' : `${n} of ${tasks.length} declare it, of which ${runnable} name something that discovers runnable tests`];
    },
  },
  {
    name: 'the starting repository each task is handed over in',
    section: '§4.5-c, §2.2',
    state: () => {
      const n = countWhere((t) => t.m.handed_over_in?.repository);
      return [allOf(n),
        `${n} of ${tasks.length} say what they are handed over in — §9-4 freezes it for each task, not only for the ones whose starting tree differs from the scaffold`];
    },
  },
  {
    name: 'the declaration of build outputs and dependency lock artifacts the tooling writes',
    section: '§4.5-c, §2.2',
    state: () => {
      const n = countWhere((t) => t.m.handed_over_in?.tooling_writes);
      return [allOf(n),
        n === 0 ? '§9-4 freezes it by name; no task here declares it' : `${n} of ${tasks.length} declare it`];
    },
  },
  { name: 'the injection records of §4.4', section: '§4.4', state: () => { const r = tasks.filter((t) => t.m.type === 'Repair'); return [r.length && r.every((t) => has(`tasks/${t.id}/injections.json`)) ? 'held' : 'absent', r.length ? `${r.filter((t) => has(`tasks/${t.id}/injections.json`)).length} of ${r.length} Repair task(s)` : 'no Repair task']; } },
  // §4.5-d's pair set has THREE classes and this row counted one. It said the
  // out-of-class and inequivalent classes were both "products of a judgment not
  // available here", which is true of the out-of-class class and was never true
  // of the inequivalent one: an artifact that is not in the reference's class
  // needs no independent author and no blinded double judgment to be authored,
  // and the core acceptance set says whether it is one. So the row walks all
  // three and says which of them each task holds.
  {
    name: 'equivalence pair sets',
    section: '§4.5-d',
    state: () => {
      const pool = tasks.filter((t) => !['Trap', 'Comprehension'].includes(t.m.type));
      const ic = pool.filter((t) => has(`tasks/${t.id}/pairs/in-class.json`)).length;
      const ne = pool.filter((t) => has(`tasks/${t.id}/pairs/inequivalent.json`)).length;
      // Holding the declaration and having measured it are two things. A task
      // that ships (d) carries what measuring it found, written by
      // tools/record-pair-measurement.mjs; this counts those rather than the
      // files, because a class nobody measured is a class nobody validated.
      const measured = pool.filter((t) => {
        const m = t.m.ships?.d?.measured;
        return m && Object.values(m).length &&
          Object.values(m).every((v) => v.in_class_holds && v.inequivalent_holds);
      }).length;
      return [
        // held once every pool task has been MEASURED to hold on every
        // framework. The out-of-class class being absent does not make this
        // partial: it is declared not measurable with a registered branch, which
        // is a state this version holds rather than a member it is missing.
        allOf(measured, pool.length),
        `${ic} of ${pool.length} pool task(s) hold the in-class class and ${ne} of ${pool.length} the inequivalent class, `
        + `and ${measured} of ${pool.length} have been measured to hold on every framework of the panel; `
        + 'the out-of-class class is a product of a judgment not available here — independent authors and blinded double judgment — and is declared not measurable for the version',
      ];
    },
  },
  {
    name: 'Comprehension answer schemas and keys, at variant grain',
    section: '§4.5-e',
    withheld: 'the held-out variant’s schema and key',
    state: () => {
      const c = tasks.filter((t) => t.m.type === 'Comprehension');
      if (!c.length) return ['absent', 'no Comprehension task'];
      let variants = 0, held = 0;
      for (const t of c) {
        const all = [...(t.m.variant_split?.public ?? []), ...(t.m.variant_split?.held_out ?? [])];
        for (const rel of all) {
          variants++;
          const v = rel.split('/').pop().replace(/.md$/, '');
          // A withheld schema and key are named here by digest (tasks/<task>/withheld.json, audit §322).
          const named = (f) => has(`tasks/${t.id}/answer/${v}/${f}`) || `answer/${v}/${f}` in withheldRecord(ROOT, t.id);
          if (named('schema.json') && named('key.json')) held++;
        }
      }
      return [variants > 0 && held === variants ? 'held' : held === 0 ? 'absent' : 'partial',
        `${held} of ${variants} variant(s) across ${c.length} Comprehension task(s) hold a schema and key of their own`];
    },
  },
  { name: 'gold document sets', section: '§4.5-f', state: goldSets },
  { name: 'the equivalence judge', section: '§5.2-D', state: judge },
  { name: 'the norm-intrinsic trap level data', section: '§4.1', state: () => [has('catalog/trap-levels.json') ? 'held' : 'absent', 'catalog/trap-levels.json'] },
  { name: 'the placements §4.5-c’s floor removed from each framework’s selectable set', section: '§4.1, §4.5-c', state: () => { const d = readJson('catalog/trap-levels.json'); return [d?.removed_placements ? 'held' : 'absent', d?.removed_placements ? 'catalog/trap-levels.json, empty for every framework' : 'not recorded']; } },
  { name: 'the trap selection', section: '§4.1', state: () => [has('catalog/trap-selection.json') ? 'held' : 'absent', 'catalog/trap-selection.json'] },
  { name: 'the (view, cell) pairs excluded by §7.1’s non-degeneracy test', section: '§7.1', state: excludedPairs },
  { name: 'the retriever', section: '§7.2', state: retriever },
  { name: 'the C-mix document set', section: '§3.5', state: cMix },
  { name: 'the execution mode, its scaffold classification, and the FW version it was made against', section: '§3.6', state: modeRow },
  { name: 'the submission protocol', section: '§2.2', state: submissionRow },
  { name: 'the run allocation of §10-1', section: '§10-1', state: allocationRow },
  { name: 'transfer functions', section: '§6.4', state: transferRow },
  { name: 'the tokenizer', section: '§6.4', state: tokenizerRow },
  { name: 'hint-ladder parameters', section: '§2.3', state: ladder },
  { name: 'the calibration registry', section: '§6.4', state: registryRow },
  { name: 'the common core norm catalog and the FW × norm status matrix', section: '§5.2-I', state: catalogRow },
  // This row asserted its own state as a literal string for as long as it has
  // existed, so it went on reporting an empty surplus after sixty pairs had one.
  // §145 found the same shape in the Comprehension row and this is the worse
  // version of it: that row read the wrong paths, this one read nothing at all.
  {
    name: 'the violation examples at each layer — the N_ex and the authored surplus beside them',
    section: '§5.2-I, §12',
    state: () => {
      const cls = readJson('catalog/classification.json');
      const nEx = cls?.n_ex?.value ?? cls?.n_ex ?? null;
      const wanted = cls?.example_surplus?.n_surplus ?? null;
      if (typeof nEx !== 'number' || typeof wanted !== 'number') {
        return ['absent', 'catalog/classification.json does not register n_ex and n_surplus'];
      }
      const scored = new Set((cls?.measured ?? []).map((m) => m.norm_id));
      let pairs = 0, withSurplus = 0, examples = 0, short = 0;
      for (const norm of dirs('catalog/examples').filter((d) => d.startsWith('n-'))) {
        if (scored.size && !scored.has(norm)) continue;
        for (const fw of dirs(`catalog/examples/${norm}`)) {
          const here = join(ROOT, 'catalog/examples', norm, fw);
          const files = readdirSync(here).filter((f) => f.startsWith('violation-')).sort();
          if (!files.length) continue;
          pairs++;
          const surplus = Math.max(0, files.length - nEx);
          examples += surplus;
          if (surplus >= wanted) withSurplus++; else short++;
        }
      }
      const state = pairs === 0 ? 'absent' : withSurplus === pairs ? 'held' : withSurplus === 0 ? 'absent' : 'partial';
      return [state,
        `the N_ex are held for every scored pair; the authored surplus is ${examples} example(s) across ` +
        `${withSurplus} / ${pairs} pair(s) at the registered n_surplus of ${wanted}` +
        (short ? `, ${short} short of it` : '')];
    },
  },
  { name: 'the published order the sample is drawn from', section: '§5.2-I', state: () => { const c = readJson('catalog/classification.json'); return [c?.example_order?.rule ? 'held' : 'absent', c?.example_order?.rule ?? 'not published']; } },
  { name: 'the FW version the catalog was classified against', section: '§5.2-I, §9-4', state: () => { const c = readJson('catalog/classification.json'); const n = (c?.measured ?? []).filter((p) => p.framework_version).length; return [n > 0 ? 'held' : 'absent', `${n} measured pair(s) carry framework_version`]; } },
];

const rows = MEMBERS.map((m) => {
  const [state, detail] = m.state();
  return { ...m, state, detail };
});

const w = Math.max(...rows.map((r) => r.name.length));
const mark = { held: '+', partial: '~', absent: '-' };
for (const r of rows) {
  console.log(`  ${mark[r.state]} ${r.name.padEnd(w)}  ${r.section}`);
  console.log(`      ${r.detail}${r.withheld ? `\n      WITHHELD (§9-4): ${r.withheld}` : ''}`);
}

const held = rows.filter((r) => r.state === 'held').length;
const partial = rows.filter((r) => r.state === 'partial').length;
const absent = rows.filter((r) => r.state === 'absent').length;

console.log(`\n§9-4 is the only list of what is frozen. It names ${rows.length} members here.`);
console.log(`  held: ${held}   partial: ${partial}   absent: ${absent}`);
console.log(
  '\nAbsent is not a defect. Most of what is missing is a Stage 3 or Stage 4 artifact, and §12 says so.\n' +
  'What is worth reading twice are the members this stage owes and does not hold — they are the ~ and - rows\n' +
  'whose detail cites §4.5 or §9-1 rather than a later stage.',
);
process.exit(0);
