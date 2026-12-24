#!/usr/bin/env node
// Assemble a version's publication bundle — the set §2.4 defines — from a commit
// and the version's run directories (audit §272).
//
//   node tools/build-bundle.mjs --version <0.9|1.0|1.1> --out <empty dir outside the repo>
//                               [--commit HEAD] [--runs traces/runs]
//
// WHY A BUNDLE AND NOT THIS REPOSITORY. This repository holds every member §9-4
// freezes, the three it withholds included: the harness-held core acceptance set
// (tasks/*/core/), the held-out variant of every task and the held-out side's
// Comprehension answer keys and schemas. They are in its history too. So what a
// version publishes is assembled apart, and this tool is the one place that
// decides what goes in.
//
// WHAT GOES IN IS LISTED, NOT WHAT STAYS OUT. Every repository path in the bundle
// matches a rule below, and under tasks/ every kind of entry is named: an entry
// kind no rule names stops the build rather than going in by default. A variant
// file, or an answer key and schema, goes in only where its task's variant_split
// puts it on the public side.
//
// A RUN'S SIDE IS ITS PROMPT VARIANT IN ITS TASK'S SPLIT. The header's own
// task.variant says "public" on every run, the harness writing it as a constant
// (carry-forward 17), so it is not read. The public side's traces, checkpoint
// trees and submitted trees go in; each held-out trace is listed by its SHA-256,
// so the trace-set digest the Stage 5 registry extension names is recomputed from
// the bundle and the build stops if it is not.
//
// A VERSION THAT RELEASES THE HELD-OUT SIDE SAYS SO IN ITS SET (§9-3, §14-6). The
// split in task.json is frozen with the runs and is not rewritten, so `released` is
// what puts the side in: its wordings, its answer keys and its traces. The core
// acceptance set has no such flag and never goes in.
//
// A CALIBRATION RUN IS PUBLISHED AS ITS TRACE (§2.4: all traces), apart from the
// scored set. Where its submitted trees were not kept, the set says so and counts the
// submissions, and the verifier checks the count (audit §287).
//
// A VERSION THAT COMPARES A QUANTITY ON RUNS OF ITS OWN (§14-8) publishes those runs, and
// names the set of the version whose measurement it takes instead of holding it again.
// Its runs carry no stamp, so what they ran under is told by the commits they were made
// at: the build stops where a task, scaffold, pair spec, hint or schema it places is not
// the one those commits hold (audit §339).
//
// NOTHING OF THE MACHINE IT WAS MADE ON. The build stops where a file holds the user's
// name in a home path, or an API key.
//
// REPOSITORY FILES COME FROM THE COMMIT, NOT THE WORKING TREE: core.autocrlf
// rewrites the working tree's line endings, and the commit's blobs are the
// version's bytes. The run directories are not in git and are read from disk
// byte for byte. Submitted trees are stored once per content
// (artifacts/blobs/<2>/<sha256>) with a file list per submission, which turns
// 548 MB of repeated scaffolds into a few MB; each tree is re-hashed against its
// trace's tree_hash as it is stored, and a tree that does not hash stops the build.
//
// The bundle is deterministic: the same commit and run directories give the same
// bytes and the same bundle digest (the SHA-256 of its SHA256SUMS). The build ends
// by running the bundle's own verify.mjs over what it wrote.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { homedir } from 'node:os';
import { verifyBundle, treeHash, traceSetDigest, blobPath } from './bundle-verify.mjs';
import { guardArgs } from './lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const sha256 = (b) => createHash('sha256').update(b).digest('hex');

/** The run directories each version publishes. */
export const SETS = {
  '0.9': {
    scored: [
      { dir: 'stage5-0.9-claude-sonnet-5-5', artifacts: 'stage5-0.9-artifacts/claude-sonnet-5-5' },
      { dir: 'stage5-0.9-claude-opus-5-5', artifacts: 'stage5-0.9-artifacts/claude-opus-5-5' },
    ],
    setAside: [
      { dir: 'stage5-0.9-claude-sonnet-5-5-set-aside-261/key-expired', why: 'aborted on an expired credential before any call reached the model, set aside and re-run by the user\'s choice (audit §261; carry-forward 12); they enter no value' },
    ],
    registryStage5: 'catalog/registry-stage5-0.9.json',
    documents: ['docs/AOI-spec-0.9.md', 'docs/AOI-0.9-publication.md'],
  },
};
// 1.0 takes 0.9's measurement (§14, §15): the same runs, with the held-out side released
// and the Stage 4 runs the calibrated values were read from.
SETS['1.0'] = {
  ...SETS['0.9'],
  released: { variants: ['v2'], why: 'the wording 0.9 held out of every task, with its answer keys and traces, on the public side from 1.0 on (§9-3, §14-6)' },
  pilots: [
    { dir: 'pilot-p21', artifacts: null, why: 'Stage 4 (a): the trap tasks at react, for the observation counts of R' },
    { dir: 'pilot-p22', artifacts: null, why: 'Stage 4 (a): the Generation L1 tasks at react, for L1 saturation' },
    { dir: 'pilot-p24', artifacts: null, why: 'Stage 4 (a): ten tasks at react, for n_sub, N_stall, N_idle and run_limit' },
    { dir: 'pilot-p25', artifacts: null, why: 'Stage 4 (a): the C-mix check and its two comparison arms, at react' },
    { dir: 'pilot-p26', artifacts: null, why: 'Stage 4 (b): the slice over five frameworks, for the K knots and the exclusion set' },
    { dir: 'pilot-p27', artifacts: 'pilot-p27-artifacts', why: 'Stage 4 (b): the Generation L1 tasks again with their submissions kept, for the pair D is tested on' },
  ],
  documents: ['docs/AOI-spec-1.0.md', 'docs/AOI-spec-1.0-rationale.md', 'docs/AOI-spec-1.0-carry-forward.md', 'docs/AOI-1.0-publication.md', 'docs/AOI-spec-0.9.md', 'docs/AOI-0.9-publication.md'],
};
// 1.1 takes AOI@2026-12 for the nine axes and compares the effort of reaching green on
// 1,000 runs of its own (§14-8, §7.5; audit §338, §339).
const EFFORT_MODELS = ['claude-opus-5-5', 'claude-sonnet-5-5'];
SETS['1.1'] = {
  scored: EFFORT_MODELS.map((m) => ({ dir: `effort-1.1-${m}`, artifacts: `effort-1.1-artifacts/${m}` })),
  traceSetBy: 'corpus/effort-1.1-set.json',
  takes: { measurement: 'AOI@2026-12', of: 'the nine axes, not measured again', set: 'the publication set of 1.0', registry_extension: 'catalog/registry-stage5-0.9.json', document: 'docs/AOI-1.0-publication.md' },
  pilots: [
    ['pilot-1.1-smoke', 'tried the tools and one task of each kind'],
    ['pilot-1.1-screen', 'tried how hard three of the tasks are'],
    ['effort-1.1-smoke', 'priced the twelve tasks no run had met'],
  ].flatMap(([dir, why]) => EFFORT_MODELS.map((m) => ({ dir: `${dir}-${m}`, artifacts: `${dir}-artifacts/${m}`, why }))),
  programs: { 'verify-effort.mjs': 'tools/effort-verify.mjs' },
  documents: ['docs/AOI-1.1-publication.md', 'docs/AOI-1.1-registration.md', 'docs/AOI-spec-1.1.md', 'docs/AOI-spec-1.1-rationale.md', 'docs/AOI-spec-1.1-carry-forward.md', 'docs/AOI-spec-1.0-carry-forward.md', 'docs/AOI-1.0-publication.md', 'docs/AOI-0.9-publication.md'],
};
/** What a run meets of the repository, besides the withheld sets and the harness. */
const MET_BY_A_RUN = /^(tasks|ladder|schema|tools\/scaffolds|tools\/pair-specs)\//;

// ---- the repository rules ------------------------------------------------------------
const WHOLE = [
  [/^catalog\//, 'the norm catalog, the FW × norm status matrix, the violation examples, the frozen objects and their identities (registry, weights, excluded@, tasks@, harness@ with the run allocation)'],
  [/^corpus\/(?!documents\/)/, 'the sealed corpus\'s pins and seal, the adversarial corpus, the C-mix set, the gold document sets, the catalog acceptance record, the stage records, the publication, and a release\'s scaffold that has since been rebuilt, kept as its runs were laid on it (audit §305)'],
  [/^ladder\//, 'the hint-ladder parameters'],
  [/^schema\//, 'the trace schema'],
  [/^tools\/scaffolds\//, 'the frozen framework scaffolds the starting repositories are laid over'],
  [/^tools\/pair-specs\//, 'the per-task gate specs: the scaffold, install and build commands each starting repository is handed over with'],
];
const SINGLE = new Map([
  ['LICENSE', 'the index repository\'s licence'],
  ['tools/build-corpus.mjs', 'the corpus assembler, which re-derives corpus/manifest.json from the pinned sources or names the document that moved'],
]);
// withheld.json names a task's files in the private repository by path and digest alone.
const TASK_FILES = new Set(['task.json', 'README.md', 'pairs.json', 'injections.json', 'withheld.json']);
const TASK_DIRS = new Map([
  ['reference', 'reference implementations (§4.5-b)'],
  ['shipped', 'the repository-shipped acceptance set and its runner manifest (§4.5-c)'],
  ['start', 'the starting repositories (§4.5-c)'],
  ['injected', 'the injection records (§4.4)'],
  ['pairs', 'the equivalence pair sets (§4.5-d)'],
  ['negative-control', 'the trap tasks\' negative controls (§4.5): implementations that ignore the norm, each with the assertions it fails'],
  ['lib', 'the sources a task\'s starting, reference and injected trees are built from (t-repair-todo\'s framework-free modules)'],
  ['component', 'the sources a task\'s starting, reference and injected trees are built from (t-repair-todo\'s per-framework component)'],
]);
const NOT_INCLUDED = [
  [/^corpus\/documents\//, 'corpus documents: the sealed corpus is published by reference and seal, and no document is redistributed (carry-forward 18)'],
  [/^tools\//, 'the instrument side is published as identifiers (§2.4); the scorer and the other tools are not members of §9-4'],
  [/^docs\//, 'working documents — the consistency audit, the record of changes, drafts, earlier versions and their registers — are not in §2.4\'s set'],
  [/^traces\//, 'synthetic conformance samples of the trace schema, not runs'],
  [/.*/, 'repository housekeeping'],
];

/**
 * Where one repository path goes: { put: true, why } into the bundle, { withheld } for a
 * member §9-4 withholds, { put: false, why } otherwise. Throws on a task entry no rule names.
 */
export function classify(path, splitOf, set) {
  if (set.documents.includes(path)) return { put: true, why: 'the specification and the publication' };
  if (SINGLE.has(path)) return { put: true, why: SINGLE.get(path) };
  for (const [re, why] of WHOLE) if (re.test(path)) return { put: true, why };
  const t = /^tasks\/([^/]+)\/(.+)$/.exec(path);
  if (t) {
    const [, id, rest] = t;
    const top = rest.split('/')[0];
    if (rest === top && TASK_FILES.has(rest)) return { put: true, why: 'task manifests and notes (§4.5)' };
    if (top === 'core') return { withheld: 'the harness-held core acceptance set (§4.5-c, §9-4)' };
    if (TASK_DIRS.has(top) && rest !== top) return { put: true, why: TASK_DIRS.get(top) };
    const split = splitOf(id);
    const side = (v) => (split?.public?.includes(`variants/${v}.md`) ? 'public' : split?.held_out?.includes(`variants/${v}.md`) ? 'held_out' : null);
    const v = /^variants\/([^/]+)\.md$/.exec(rest)?.[1];
    if (v) {
      const s = side(v);
      if (s === 'public') return { put: true, why: 'the public variant of every task (§4.5-a, §9-1)' };
      if (s === 'held_out' && set.released?.variants.includes(v)) return { put: true, why: 'the variant 0.9 held out of every task, released (§9-3, §14-6)' };
      if (s === 'held_out') return { withheld: 'the held-out variant of every task (§9-1, §9-4)' };
      throw new Error(`${path}: a variant file neither side of tasks/${id}'s variant_split names`);
    }
    const a = /^answer\/([^/]+)\/[^/]+$/.exec(rest)?.[1];
    if (a) {
      const s = side(a);
      if (s === 'public') return { put: true, why: 'the public variant\'s Comprehension answer schema and key (§4.5-e)' };
      if (s === 'held_out' && set.released?.variants.includes(a)) return { put: true, why: 'the released variant\'s Comprehension answer schema and key (§4.5-e, §14-6)' };
      if (s === 'held_out') return { withheld: 'the held-out side\'s Comprehension answer schemas and keys (§4.5-e, §9-4)' };
      throw new Error(`${path}: an answer for a variant neither side of tasks/${id}'s variant_split names`);
    }
    throw new Error(`${path}: a kind of task entry no rule names — say whether it is published before building`);
  }
  for (const [re, why] of NOT_INCLUDED) if (re.test(path)) return { put: false, why };
  return { put: false, why: 'repository housekeeping' };
}

// ---- git ---------------------------------------------------------------------------
function git(root, args, input) {
  return execFileSync('git', ['-C', root, ...args], { maxBuffer: 1 << 30, ...(input !== undefined ? { input } : {}) });
}
function gitTree(root, commit) {
  return git(root, ['ls-tree', '-r', '-z', commit]).toString('utf8').split('\0').filter(Boolean).map((l) => {
    const tab = l.indexOf('\t');
    const [mode, type, sha] = l.slice(0, tab).split(' ');
    return { mode, type, sha, path: l.slice(tab + 1) };
  });
}
function gitBlobs(root, shas) {
  const uniq = [...new Set(shas)];
  const out = new Map();
  if (!uniq.length) return out;
  const buf = git(root, ['cat-file', '--batch'], uniq.join('\n') + '\n');
  let i = 0;
  while (i < buf.length) {
    const nl = buf.indexOf(10, i);
    const [sha, type, size] = buf.subarray(i, nl).toString('utf8').split(' ');
    if (type !== 'blob') throw new Error(`git cat-file: ${sha} is ${type}`);
    const n = Number(size);
    out.set(sha, buf.subarray(nl + 1, nl + 1 + n));
    i = nl + 1 + n + 1;
  }
  return out;
}

function walkFiles(dir, base = dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walkFiles(p, base));
    else out.push(relative(base, p).split(sep).join('/'));
  }
  return out.sort();
}

const inside = (child, parent) => { const r = relative(parent, child); return r === '' || (!r.startsWith('..') && !isAbsolute(r)); };

// ---- the build ---------------------------------------------------------------------
export function buildBundle({ root = ROOT, version, set = SETS[version], commit = 'HEAD', runs = join(root, 'traces', 'runs'), out, log = () => {} }) {
  if (!set) throw new Error(`no publication set is declared for version ${version}`);
  if (!out) throw new Error('--out is required');
  out = resolve(out);
  if (inside(out, resolve(root))) throw new Error(`${out} is inside the repository: a bundle is assembled outside it`);
  if (existsSync(out) && readdirSync(out).length) throw new Error(`${out} is not empty`);

  const full = git(root, ['rev-parse', `${commit}^{commit}`]).toString('utf8').trim();
  const tree = gitTree(root, full).filter((e) => e.type === 'blob');
  const byPath = new Map(tree.map((e) => [e.path, e]));
  const manifests = new Map();
  const taskJson = gitBlobs(root, tree.filter((e) => /^tasks\/[^/]+\/task\.json$/.test(e.path)).map((e) => e.sha));
  for (const e of tree) if (/^tasks\/[^/]+\/task\.json$/.test(e.path)) manifests.set(e.path.split('/')[1], JSON.parse(taskJson.get(e.sha).toString('utf8')));
  const splitOf = (id) => manifests.get(id)?.variant_split ?? null;
  const sideOf = (id, v) => { const s = splitOf(id); return s?.public?.includes(`variants/${v}.md`) ? 'public' : s?.held_out?.includes(`variants/${v}.md`) ? 'held_out' : null; };

  const files = new Map();
  const put = (p, b) => { if (files.has(p)) throw new Error(`${p} is placed twice`); files.set(p, Buffer.isBuffer(b) ? b : Buffer.from(b)); };

  // 1. the repository's members, from the commit
  const placed = [];
  const withheld = new Map();
  const notIncluded = new Map();
  const includeWhy = new Map();
  for (const e of tree) {
    const c = classify(e.path, splitOf, set);
    if (c.withheld) { withheld.set(c.withheld, (withheld.get(c.withheld) ?? 0) + 1); continue; }
    if (!c.put) { notIncluded.set(c.why, (notIncluded.get(c.why) ?? 0) + 1); continue; }
    if (e.mode === '120000') throw new Error(`${e.path} is a symbolic link`);
    placed.push(e);
    includeWhy.set(c.why, (includeWhy.get(c.why) ?? 0) + 1);
  }
  const verifyEntry = byPath.get('tools/bundle-verify.mjs');
  if (!verifyEntry) throw new Error(`the commit ${full.slice(0, 12)} holds no tools/bundle-verify.mjs`);
  const traceSetBy = set.traceSetBy ?? set.registryStage5;
  const regEntry = byPath.get(traceSetBy);
  if (!regEntry) throw new Error(`the commit holds no ${traceSetBy}`);
  const programs = Object.entries(set.programs ?? {}).map(([to, from]) => { const e = byPath.get(from); if (!e) throw new Error(`the commit holds no ${from}`); return [to, e]; });
  const blobs = gitBlobs(root, [...placed.map((e) => e.sha), verifyEntry.sha, regEntry.sha, ...programs.map(([, e]) => e.sha)]);
  for (const e of placed) put(e.path, blobs.get(e.sha));
  put('verify.mjs', blobs.get(verifyEntry.sha));
  for (const [to, e] of programs) put(to, blobs.get(e.sha));
  const registry = JSON.parse(blobs.get(regEntry.sha).toString('utf8'));
  log(`repository: ${placed.length} file(s) placed from ${full.slice(0, 12)}`);
  // What the runs met is what is placed: a run that carries no stamp names it by its commit.
  const sessions = set.registryStage5 ? [] : registry.sessions ?? [];
  if (!set.registryStage5 && !sessions.length) throw new Error(`${traceSetBy} names no commit the runs were made at`);
  for (const s of sessions) {
    const then = new Map(gitTree(root, s.commit).map((e) => [e.path, e.sha])); const now = new Map(placed.filter((e) => MET_BY_A_RUN.test(e.path)).map((e) => [e.path, e.sha]));
    const moved = [...new Set([...now.keys(), ...[...then.keys()].filter((p) => MET_BY_A_RUN.test(p) && !byPath.has(p))])].filter((p) => then.get(p) !== now.get(p));
    if (moved.length) throw new Error(`${moved.length} file(s) a run meets are not the ones of ${s.commit.slice(0, 12)}, where ${s.runs} runs were made, first ${moved[0]}: the set would publish what its runs did not meet`);
  }

  // 2. the traces, by side
  const withheldTraces = [];
  const setLines = [];
  const perDir = {};
  const storeArtifacts = [];
  const stays = (side, v) => side === 'held_out' && !set.released?.variants.includes(v);
  const readTrace = (p) => { const raw = readFileSync(p); return { raw, t: JSON.parse(raw.toString('utf8')) }; };
  for (const { dir, artifacts } of set.scored) {
    const tdir = join(runs, ...dir.split('/'));
    if (!existsSync(tdir)) throw new Error(`${tdir} does not exist`);
    perDir[dir] = { public: 0, held_out: 0 };
    for (const f of readdirSync(tdir).filter((x) => x.endsWith('.json')).sort()) {
      if (f.endsWith('.rejected.json')) throw new Error(`${dir}/${f}: a rejected trace in a scored directory`);
      const { raw, t } = readTrace(join(tdir, f));
      const side = sideOf(t.run?.task?.id, t.run?.prompt_variant);
      if (!side) throw new Error(`${dir}/${f}: prompt variant ${t.run?.prompt_variant} is on neither side of ${t.run?.task?.id}'s variant_split`);
      perDir[dir][side] += 1;
      setLines.push(`${dir.split('/').pop()}/${f} ${sha256(raw)}`);
      if (stays(side, t.run.prompt_variant)) { withheldTraces.push({ trace: `${dir.split('/').pop()}/${f}`, sha256: sha256(raw) }); continue; }
      put(`traces/runs/${dir}/${f}`, raw);
      const cp = join(tdir, f.replace(/\.json$/, '.checkpoints'));
      if (existsSync(cp)) for (const p of walkFiles(cp)) put(`traces/runs/${dir}/${f.replace(/\.json$/, '.checkpoints')}/${p}`, readFileSync(join(cp, ...p.split('/'))));
      const snaps = t.events.filter((e) => e.type === 'artifact.snapshot');
      if (snaps.length) storeArtifacts.push({ dir, f, artifacts, snaps });
    }
  }
  const got = traceSetDigest(setLines);
  const named = registry.sources?.traces;
  if (setLines.length !== named?.traces || got !== named?.sha256) {
    throw new Error(`the scored directories give ${setLines.length} trace(s) and ${got.slice(0, 16)}…, and ${traceSetBy} names ${named?.traces} and ${String(named?.sha256).slice(0, 16)}…: these are not the runs the version ${set.registryStage5 ? 'froze its values on' : 'read its result from'}`);
  }
  log(`traces: ${setLines.length - withheldTraces.length} published, ${withheldTraces.length} withheld; the trace set recomputes to ${got.slice(0, 16)}…`);

  // 2b. the calibration runs' traces, apart from the scored set
  const pilots = [];
  for (const { dir, artifacts, why } of set.pilots ?? []) {
    const tdir = join(runs, ...dir.split('/'));
    if (!existsSync(tdir)) throw new Error(`${tdir} does not exist`);
    let pub = 0, held = 0, unkept = 0;
    for (const f of readdirSync(tdir).filter((x) => x.endsWith('.json')).sort()) {
      const { raw, t } = readTrace(join(tdir, f));
      const side = sideOf(t.run?.task?.id, t.run?.prompt_variant);
      if (!side) throw new Error(`${dir}/${f}: its prompt variant is on neither side of its task's split`);
      if (stays(side, t.run.prompt_variant)) { held += 1; continue; }
      put(`traces/runs/${dir}/${f}`, raw);
      const cp = join(tdir, f.replace(/\.json$/, '.checkpoints'));
      if (existsSync(cp)) for (const p of walkFiles(cp)) put(`traces/runs/${dir}/${f.replace(/\.json$/, '.checkpoints')}/${p}`, readFileSync(join(cp, ...p.split('/'))));
      const snaps = t.events.filter((e) => e.type === 'artifact.snapshot');
      if (snaps.length && artifacts) storeArtifacts.push({ dir, f, artifacts, snaps });
      else unkept += snaps.length;
      pub += 1;
    }
    pilots.push({ dir, published: pub, withheld: held, trees: artifacts ? 'kept' : 'not kept', submissions_without_trees: unkept, why });
  }
  if (pilots.length) log(`calibration runs: ${pilots.reduce((a, p) => a + p.published, 0)} traces`);

  // 3. the submitted trees, once per content
  const blobStore = new Map();
  let submissions = 0;
  for (const { dir, f, artifacts, snaps } of storeArtifacts) {
    const run = f.replace(/\.json$/, '');
    const holder = join(runs, ...artifacts.split('/'), run);
    // A run cut off before it submitted anything and made again leaves a directory with no
    // submissions beside the one its trace is of (audit §336).
    const work = existsSync(holder) ? readdirSync(holder).filter((d) => d.startsWith('aoi-run-') && existsSync(join(holder, d, 'submissions'))) : [];
    if (work.length !== 1) throw new Error(`${artifacts}/${run}: ${work.length} run directories with a submission, not one`);
    const subs = [];
    for (const e of snaps) {
      const sd = join(holder, work[0], 'submissions', String(e.submission_index));
      const list = e.files.map((p) => {
        const fp = join(sd, ...p.split('/'));
        if (!existsSync(fp)) throw new Error(`${artifacts}/${run}: submission ${e.submission_index} does not keep ${p}`);
        const b = readFileSync(fp);
        const s = sha256(b);
        blobStore.set(s, b);
        return [p, s];
      });
      const shaOf = new Map(list);
      const h = treeHash(e.files, (p) => blobStore.get(shaOf.get(p)));
      if (h !== e.tree_hash) throw new Error(`${artifacts}/${run}: submission ${e.submission_index}'s kept files hash to ${h.slice(0, 16)}…, its trace says ${e.tree_hash.slice(0, 16)}…`);
      subs.push({ submission_index: e.submission_index, tree_hash: e.tree_hash, files: list });
      submissions += 1;
    }
    put(`artifacts/${dir}/${f}`, JSON.stringify({ trace: `traces/runs/${dir}/${f}`, submissions: subs }, null, 1) + '\n');
  }
  for (const [s, b] of [...blobStore].sort(([a], [b2]) => (a < b2 ? -1 : 1))) put(blobPath(s), b);
  log(`artifacts: ${submissions} submission(s), ${blobStore.size} blob(s)`);

  // 4. the set-aside traces, public side only and apart from the scored set
  const setAside = [];
  for (const { dir, why } of set.setAside ?? []) {
    const tdir = join(runs, ...dir.split('/'));
    if (!existsSync(tdir)) throw new Error(`${tdir} does not exist`);
    let pub = 0, held = 0;
    for (const f of readdirSync(tdir).filter((x) => x.endsWith('.json')).sort()) {
      const { raw, t } = readTrace(join(tdir, f));
      const side = sideOf(t.run?.task?.id, t.run?.prompt_variant);
      if (!side) throw new Error(`${dir}/${f}: its prompt variant is on neither side of its task's split`);
      if (stays(side, t.run.prompt_variant)) { held += 1; continue; }
      if (t.events.some((e) => e.type === 'artifact.snapshot')) throw new Error(`${dir}/${f}: a set-aside trace with a submission, which this set does not carry`);
      put(`traces/runs/${dir}/${f}`, raw);
      const cp = join(tdir, f.replace(/\.json$/, '.checkpoints'));
      if (existsSync(cp)) for (const p of walkFiles(cp)) put(`traces/runs/${dir}/${f.replace(/\.json$/, '.checkpoints')}/${p}`, readFileSync(join(cp, ...p.split('/'))));
      pub += 1;
    }
    setAside.push({ dir, published: pub, withheld: held, why });
  }

  // 5. the manifest and the README
  const published = setLines.length - withheldTraces.length;
  const manifest = {
    bundle: `AOI ${version} publication set (§2.4)`,
    version,
    source_commit: full,
    assembled_by: 'tools/build-bundle.mjs at the source commit, over the run directories named below',
    verify: 'node verify.mjs',
    bundle_digest: 'the SHA-256 of SHA256SUMS, which lists every other file of the bundle (MANIFEST.json, README.md and verify.mjs included)',
    traces: {
      side_rule: 'a run is on the side its prompt variant is on in its task\'s variant_split (§9-1); the run header\'s task.variant reads "public" on every run and is not used (carry-forward 17)',
      scored_dirs: set.scored.map((s) => s.dir),
      per_dir: perDir,
      published,
      withheld_count: withheldTraces.length,
      withheld: withheldTraces.sort((a, b) => (a.trace < b.trace ? -1 : 1)),
      trace_set: { named_by: traceSetBy, traces: named.traces, sha256: named.sha256, rule: 'SHA-256 over the sorted lines "<directory name>/<trace file> <SHA-256 of the trace>", joined by LF, over the published traces of the scored directories and the withheld ones listed here' },
      checkpoint_trees: '<trace>.checkpoints/ beside each published trace, as the harness kept them (audit §255): the files of each checkpoint\'s tree that differ from the starting tree, and their starting side',
      set_aside: setAside,
      ...(pilots.length ? { pilots } : {}),
    },
    ...(set.released ? { released: set.released } : {}),
    ...(set.takes ? { takes: { ...set.takes, trace_set: JSON.parse(files.get(set.takes.registry_extension).toString('utf8')).sources.traces } } : {}),
    ...(sessions.length ? { made_at: sessions } : {}),
    artifacts: {
      layout: 'artifacts/<scored dir>/<trace file> lists each submission\'s files as [path, SHA-256] in the snapshot\'s order; artifacts/blobs/<first two hex digits>/<SHA-256> holds each content once',
      tree_hash: 'SHA-256 of the lines "<path>" NUL "<file read as UTF-8>", one per file in the snapshot\'s order, joined by LF (§2.2; tools/harness.mjs)',
      submissions,
      blobs: blobStore.size,
    },
    repository: {
      from: `the commit ${full}, as its blobs and not as a working tree`,
      included: Object.fromEntries([...includeWhy].sort()),
      withheld: Object.fromEntries([...withheld].sort()),
      not_included: Object.fromEntries([...notIncluded].sort()),
    },
    departures: [
      ...(set.released || set.takes ? [] : ['every published value pools the public and the held-out variant of its task, and the held-out side\'s traces are withheld here: a reader re-derives the values over the public side only (carry-forward 17)']),
      ...(pilots.some((p) => p.submissions_without_trees) ? [`the trees of ${pilots.reduce((a, p) => a + p.submissions_without_trees, 0)} submissions of the calibration runs were not kept, and their traces name them by tree_hash (§15, item 28)`] : []),
      ...(set.takes ? [`the runs of ${set.takes.measurement} are not held again: they are in ${set.takes.set}, whose trace set is named here`, 'the runs name the index version AOI@2026-12 in their headers, which is the harness\'s label: they are no part of that measurement'] : []),
      ...(set.released ? ['a withdrawn first half of 2,758 runs at one model is not published (§15, item 19)'] : []),
      'the sealed corpus is carried by its pins (corpus/sources.json), its seal (corpus/manifest.json) and its assembler (tools/build-corpus.mjs), not as documents (carry-forward 18)',
    ],
  };
  put('MANIFEST.json', JSON.stringify(manifest, null, 2) + '\n');
  put('README.md', readme({ version, full, manifest, set }));

  // Nothing of the machine: a home path with the user's name in it, or a key.
  const user = homedir().split(/[\\/]/).pop(); const home = new RegExp(`(Users|home)(\\\\|/)+${user.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  for (const [p, b] of files) { const t = b.toString('latin1'); if (home.test(t) || /sk-ant-[A-Za-z0-9_-]{8}/.test(t)) throw new Error(`${p} holds a home path of this machine or an API key`); }

  // 6. SHA256SUMS, then write, then verify
  const paths = [...files.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const sums = paths.map((p) => `${sha256(files.get(p))}  ${p}`).join('\n') + '\n';
  for (const p of paths) {
    const to = join(out, ...p.split('/'));
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, files.get(p));
  }
  writeFileSync(join(out, 'SHA256SUMS'), sums);
  const v = verifyBundle(out);
  if (!v.ok) throw new Error(`the bundle written does not verify:\n  ${v.problems.join('\n  ')}`);
  for (const [to] of programs) execFileSync(process.execPath, [join(out, to)], { stdio: ['ignore', 'ignore', 'pipe'] });
  return { out, commit: full, files: paths.length + 1, bytes: [...files.values()].reduce((a, b) => a + b.length, 0) + sums.length, published, withheld: withheldTraces.length, submissions, blobs: blobStore.size, bundle_digest: v.bundle_digest };
}

function readme({ version, full, manifest, set }) {
  const t = manifest.traces;
  if (set.takes) return readmeOwnRuns({ version, full, manifest });
  if (set.released) return readmeReleased({ version, full, manifest, set });
  return [
    `# AOI ${version} — publication set`,
    '',
    `This is the set §2.4 of the AOI specification defines for version ${version}: the traces of the public side, the trees they bind by tree_hash, every frozen component §9-4 does not withhold, the calibration registry, the version stamp and the auxiliary views. It was assembled from the index repository at commit \`${full}\`.`,
    '',
    '## Verify it',
    '',
    '```',
    'node verify.mjs            # Node 18 or later, nothing else installed',
    'sha256sum -c SHA256SUMS    # the file hashes alone',
    '```',
    '',
    'verify.mjs checks every file against SHA256SUMS, re-hashes every submitted tree against its trace\'s tree_hash, recomputes the trace-set digest the Stage 5 registry extension names, and checks that nothing §9-4 withholds is present. The bundle digest is the SHA-256 of SHA256SUMS.',
    '',
    '## What is here',
    '',
    `- \`docs/AOI-spec-${version}.md\` — the specification; \`docs/AOI-${version}-publication.md\` and \`corpus/publication-${version}.json\` — the publication (stamp, values, §7.5 views, §7.6 declaration, the publication-set section).`,
    `- \`traces/runs/<dir>/\` — ${t.published} public-side traces of ${t.scored_dirs.length} scored directories (${t.scored_dirs.join(', ')}), each with its \`.checkpoints/\` tree.`,
    `- \`artifacts/\` — the ${manifest.artifacts.submissions} submitted trees, stored once per content (${manifest.artifacts.blobs} blobs).`,
    '- `tasks/`, `catalog/`, `corpus/`, `ladder/`, `schema/`, `tools/scaffolds/`, `tools/pair-specs/` — the frozen components at their repository paths.',
    '- `MANIFEST.json` — what is here, what is withheld and why, the withheld traces\' digests, and what the repository holds that is not here.',
    '',
    '## What is withheld',
    '',
    `§9-4 withholds three members, and this set carries each by identifier and not as content: the held-out variant of every task, the held-out side's Comprehension answer schemas and keys, and the harness-held core acceptance set. The ${t.withheld_count} traces of the held-out side follow the variant; each is listed in MANIFEST.json by its SHA-256.`,
    '',
    '## Departures',
    '',
    ...manifest.departures.map((d) => `- ${d}.`),
    '',
    '## Not here',
    '',
    '- The corpus documents (third-party texts; one source states no licence). `node tools/build-corpus.mjs` fetches them at the pinned commits and versions and re-derives `corpus/manifest.json`, or names the document that moved.',
    '- The instrument side as programs: the harness, the retriever, the judge and the tokenizer are published as the identifiers the version stamp carries (§2.4).',
    `- ${set.setAside?.length ? `The set-aside runs' public-side traces are under traces/runs/ apart from the scored directories and enter no value: ${t.set_aside.map((s) => `${s.dir} (${s.published} published, ${s.withheld} withheld; ${s.why})`).join('; ')}.` : 'No set-aside runs.'}`,
    '',
    '## Licence',
    '',
    'The index\'s own content is under `LICENSE`. The starting scaffolds are what each framework\'s own CLI wrote at the pinned version, and the submitted trees hold those scaffolds with the code the models wrote.',
    '',
  ].join('\n');
}

/** The README of a set that releases the held-out side and takes an earlier version's measurement. */
function readmeReleased({ version, full, manifest, set }) {
  const t = manifest.traces;
  const p = t.pilots ?? [];
  const num = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  const count = (xs, k) => num(xs.reduce((a, x) => a + x[k], 0));
  return [
    `# AOI ${version} — publication set`,
    '',
    `AOI measures how well AI coding agents work with JavaScript frameworks. This is everything version ${version} publishes: the runs, the code they submitted, the tasks, the rules and the values. Version ${version} ran no measurement of its own. It takes the one made under 0.9, AOI@2026-12, as its first.`,
    '',
    `**Start with [\`docs/AOI-${version}-publication.md\`](docs/AOI-${version}-publication.md).** It gives the result, how far it can be trusted, and where the rest is.`,
    '',
    '## Verify it',
    '',
    '```',
    'node verify.mjs            # Node 18 or later, nothing else installed',
    'sha256sum -c SHA256SUMS    # the file hashes alone',
    '```',
    '',
    'verify.mjs checks every file against SHA256SUMS, hashes every submitted tree again and compares it with its trace, recomputes the digest of the 5,600 scored traces that the registry extension names, and checks that nothing withheld is here. The bundle digest is the SHA-256 of SHA256SUMS.',
    '',
    '## What is here',
    '',
    '| Path | What it holds |',
    '|---|---|',
    `| \`docs/\` | the specification of ${version} with its reasons, the list of what the next measurement takes up, the specification and the publication of 0.9 |`,
    `| \`corpus/publication-0.9.json\` | the published values, as data |`,
    `| \`traces/runs/stage5-…/\` | the ${num(t.published)} scored runs, each with the trees of its checkpoints in \`.checkpoints/\` |`,
    `| \`traces/runs/pilot-…/\` | ${count(p, 'published')} calibration runs, from which the registered values were read. They enter no published value. |`,
    `| \`artifacts/\` | the ${num(manifest.artifacts.submissions)} submitted trees, stored once per content (${num(manifest.artifacts.blobs)} files) |`,
    '| `tasks/` | every task: both wordings, the starting trees, the reference solutions and the checks on them |',
    '| `catalog/`, `corpus/`, `ladder/`, `schema/`, `tools/scaffolds/`, `tools/pair-specs/` | the other frozen components, at the paths they have in the index repository |',
    '| `MANIFEST.json` | what is here, what is not, and why |',
    '',
    `It was assembled from the index repository at commit \`${full}\`. Paths a document names that are not here, such as the audit and the tools, are in that repository.`,
    '',
    '## What is not here',
    '',
    '- **The core acceptance set**, the assertions that decide whether a submission is right (§4.5-c, §9-4). It stays withheld because an agent could be trained on it. Each trace holds its verdicts, assertion by assertion.',
    '- **The documents of the corpus.** They are third parties\' texts, and one source states no licence. `node tools/build-corpus.mjs` fetches them at the pinned commits and versions and rebuilds `corpus/manifest.json`, or names the document that moved.',
    '- **The harness, the retriever, the judge and the scorer as programs.** The version stamp names them by digest (§2.4).',
    ...manifest.departures.filter((d) => !/^the sealed corpus/.test(d)).map((d) => `- ${d[0].toUpperCase()}${d.slice(1)}.`),
    '',
    ...(t.set_aside.length ? ['## Runs set aside', '', ...t.set_aside.map((s) => `- \`${s.dir}\`: ${s.published} runs ${s.why}.`), ''] : []),
    '## Licence',
    '',
    'The index\'s own content is under `LICENSE`. The starting scaffolds are what each framework\'s own CLI wrote at the pinned version, and the submitted trees hold those scaffolds with the code the models wrote.',
    '',
  ].join('\n');
}

/** The README of a set whose version compares a quantity on runs of its own (§14-8). */
function readmeOwnRuns({ version, full, manifest }) {
  const t = manifest.traces; const p = t.pilots ?? []; const num = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  return [
    `# AOI ${version} — publication set`,
    '',
    `AOI measures how well AI coding agents work with JavaScript frameworks. Version ${version} compares how much an agent writes before its work is right, in five of them. This is everything that comparison rests on: the runs, the code they submitted, the tasks, the rules, and what was fixed before the runs.`,
    '',
    `**Start with [\`docs/AOI-${version}-publication.md\`](docs/AOI-${version}-publication.md).** It gives the result and how far it can be trusted.`,
    '',
    '## Verify it',
    '',
    '```',
    'node verify.mjs            # the files are whole, and nothing withheld is here',
    'node verify-effort.mjs     # the result, worked out again from the traces',
    '```',
    '',
    'Both need Node 18 or later and nothing else. verify.mjs checks every file against SHA256SUMS, hashes every submitted tree again and compares it with its trace, and recomputes the digest of the trace set. The bundle digest is the SHA-256 of SHA256SUMS.',
    '',
    '## What is here',
    '',
    '| Path | What it holds |',
    '|---|---|',
    `| \`docs/\` | the publication, the pre-registration, the specification of ${version} with its reasons, what it and 1.0 leave open, and the publications of 1.0 and 0.9 |`,
    '| `corpus/effort-1.1.json`, `corpus/effort-1.1-beside.json`, `corpus/effort-1.1-runs.csv` | the result, what stands beside it, and a line for each run |',
    `| \`traces/runs/effort-1.1-claude-…/\` | the ${num(t.published)} runs, each with the trees of its checkpoints in \`.checkpoints/\` |`,
    `| the other directories of \`traces/runs/\` | ${num(p.reduce((a, x) => a + x.published, 0))} runs that tried the tasks and the tools. They enter no figure. |`,
    `| \`artifacts/\` | the ${num(manifest.artifacts.submissions)} submitted trees, stored once per content (${num(manifest.artifacts.blobs)} files) |`,
    '| `tasks/` | every task: its public wordings, the starting trees, the reference solutions and the checks on them |',
    '| `catalog/`, `corpus/`, `ladder/`, `schema/`, `tools/scaffolds/`, `tools/pair-specs/` | the other components, at the paths they have in the index repository |',
    '| `MANIFEST.json` | what is here, what is not, and why |',
    '',
    `It was assembled from the index repository at commit \`${full}\`. Paths a document names that are not here, such as the audit and the tools, are in that repository.`,
    '',
    '## What is not here',
    '',
    `- **The runs of ${manifest.takes.measurement}**, the scores on the nine axes. ${version} takes them as they are, and they are in ${manifest.takes.set}. MANIFEST.json names the digest of their traces.`,
    '- **The core acceptance sets**, the assertions that decide whether a submission is right (§4.5-c, §9-4), and a third wording of each task, which no run has used. They stay withheld because an agent could be trained on them. `withheld.json` in a task names its files by digest, and each trace holds the verdicts, assertion by assertion. (Those of 1.0\'s tasks have been readable in the index repository; the comparison does not use them.)',
    '- **The documents of the corpus.** They are third parties\' texts, and one source states no licence. `node tools/build-corpus.mjs` fetches them at the pinned commits and versions and rebuilds `corpus/manifest.json`, or names the document that moved.',
    '- **The harness, the retriever and the reader of the result as programs.** They are in the index repository at the commits MANIFEST.json names under `made_at`.',
    '',
    '## Licence',
    '',
    'The index\'s own content is under `LICENSE`. The starting scaffolds are what each framework\'s own CLI wrote at the pinned version, and the submitted trees hold those scaffolds with the code the models wrote.',
    '',
  ].join('\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  guardArgs(import.meta.url, { string: ['--version', '--out', '--commit', '--runs'] });
  const args = process.argv.slice(2);
  const flag = (n, d = null) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
  const version = flag('--version');
  const out = flag('--out');
  if (!version || !out) { console.error('usage: node tools/build-bundle.mjs --version <v> --out <empty dir outside the repo> [--commit HEAD] [--runs traces/runs]'); process.exit(2); }
  try {
    const r = buildBundle({ version, out, commit: flag('--commit', 'HEAD'), runs: flag('--runs') ? resolve(flag('--runs')) : undefined, log: (m) => console.log(m) });
    console.log(`bundle at ${r.out}: ${r.files} files, ${(r.bytes / 1e6).toFixed(1)} MB, from ${r.commit.slice(0, 12)}\nverified; bundle digest (SHA-256 of SHA256SUMS): ${r.bundle_digest}`);
  } catch (e) {
    console.error(`refused: ${e.message}`);
    process.exit(1);
  }
}
