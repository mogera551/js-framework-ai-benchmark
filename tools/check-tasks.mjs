#!/usr/bin/env node
// Check what the task layer actually holds against what §4.1, §4.3 and §4.5
// require.
//
//   node tools/check-tasks.mjs [--n-core-min 3] [--t-max 4]
//
// Exit status: 0 when every task's manifest agrees with the tree, 1 when any
// does not, 2 on usage error.
//
// This does not fail because the version is short of §4.1's sixteen tasks. It
// prints the shortfall and returns zero on it, because authoring is the work
// that remains rather than a defect in what stands — the same distinction
// check-examples.mjs draws between a debt and a reading. What it does fail on is
// a manifest that claims a deliverable the tree does not carry, or claims an
// exemption §4.5 does not grant, or points a trap task at a norm §4.3 puts out
// of scope. A task layer that says it ships something it does not is worse than
// an empty one, because nothing downstream can tell.
//
// §4.5 lists six deliverables. A manifest states, for each, whether the task
// ships it, owes it, or is exempt, and an exemption has to be one §4.5 grants:
// (e) is Comprehension-only, and a trap task is exempt from (d), from (e) and
// from the fourth constraint of (c) — cross-framework equivalence of the split —
// "whether or not it is selected".
//
// SELECTION IS SEPARATE FROM AUTHORING, and conflating them would make this
// tool wrong in the direction that flatters. §4.1 selects fifteen cells and
// sixteen tasks for the first published measurement; §4.5 has Stage 2 author a
// trap task "for each core silent norm at each level it admits", of which "at
// most T_max are selected and run". So the authored pool is larger than the
// selected set by construction, and a manifest says which it is in. Only
// selected tasks are measured against §4.1's cells.

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { digestOfPairs } from './pair-digest.mjs';
import { PAGE_ROOTS, PAGE_ROOT_EXCLUDED, PAGE_ROOT_MARK, PAGE_SELECTOR } from './lib/page-roots.mjs';
import { guardArgs } from './lib/cli.mjs';
import { taskMemberPath, recordIn, withheldRoot } from './lib/withheld.mjs';
import { isAngularCoreConfig } from './lib/angular-core-config.mjs';
import { RADIO_SETUP, offersRadios } from './lib/radio-setup.mjs';

guardArgs(import.meta.url, { string: ['--tasks', '--n-core-min', '--t-max', '--pair-pool', '--m-neq', '--pair-holdout-denom', '--stage'] });

const argv = process.argv.slice(2);
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
// The tree under test. Overridable so tools/test-tasks.mjs can point the
// checker at a mutated copy rather than at the repository, which is the only
// way a self-test can ask what a wrong manifest does.
const tIdx = argv.indexOf('--tasks');
const TASKS = tIdx === -1 ? join(ROOT, 'tasks') : resolve(argv[tIdx + 1]);
// THE WITHHELD FILES ARE READ WHERE THE PRIVATE REPOSITORY IS CONFIGURED (audit
// §322). From 1.1 a task's held-out wording, and a Comprehension task's key and
// schema for it, are kept in the private repository and named here by digest in
// tasks/<task>/withheld.json (tools/lib/withheld.mjs). Every rule that reads a
// variant or an answer reads those too where AOI_WITHHELD_ROOT is set; where it is
// not, the withheld files are listed at the end as not read, which is not a pass.
const unreadWithheld = new Set();
/** A task file's path: this tree's, the private repository's where the task's record names it, or null (named and unreadable, or absent). */
function taskFile(id, rel) {
  const here = join(TASKS, id, ...rel.split('/'));
  if (existsSync(here)) return here;
  const recorded = Object.keys(recordIn(join(TASKS, id)));
  if (!recorded.some((k) => k === rel || k.startsWith(`${rel}/`))) return null;
  if (!withheldRoot()) { unreadWithheld.add(`tasks/${id}/${rel}`); return null; }
  return taskMemberPath(join(TASKS, id), id, rel);
}
/** Whether a directory of a task exists here or the task's withheld record names a file under it. */
const taskDirNamed = (id, rel) => existsSync(join(TASKS, id, ...rel.split('/'))) || Object.keys(recordIn(join(TASKS, id))).some((k) => k.startsWith(`${rel}/`));
/** A task's core set directory as it can be read: this tree's, the private repository's, or null. */
function coreDirOf(id) {
  try { return taskFile(id, 'core'); } catch { return null; }
}
/** Whether a task file exists here or is named by the task's withheld record. */
const taskFileNamed = (id, rel) => existsSync(join(TASKS, id, ...rel.split('/'))) || rel in recordIn(join(TASKS, id));
/** A task's variant wordings it can read: [variants/<v>.md, path], this tree's and the withheld ones. */
function variantFiles(id) {
  const vdir = join(TASKS, id, 'variants');
  const names = new Set(existsSync(vdir) ? readdirSync(vdir).filter((n) => /^v\d+\.md$/.test(n)) : []);
  for (const k of Object.keys(recordIn(join(TASKS, id)))) if (/^variants\/v\d+\.md$/.test(k)) names.add(k.slice('variants/'.length));
  return [...names].sort().map((n) => [`variants/${n}`, taskFile(id, `variants/${n}`)]).filter(([, p]) => p);
}
const PANEL = join(ROOT, 'catalog', 'panel.proposed.json');
const ADMISSION = join(ROOT, 'catalog', 'admission.json');
const CLASSIFICATION = join(ROOT, 'catalog', 'classification.json');

const num = (flag, fallback) => {
  const i = argv.indexOf(flag);
  if (i === -1) return fallback;
  const n = Number(argv[i + 1]);
  if (!Number.isInteger(n) || n < 1) {
    console.error(`${flag} must be a positive integer`);
    process.exit(2);
  }
  return n;
};
const N_CORE_MIN = num('--n-core-min', 3);
const T_MAX = num('--t-max', 4);

// §4.1's matrix: fifteen cells and sixteen tasks. Held here as data so a check
// on the selection has something to be run against.
const MATRIX = {
  Generation: { L1: 2, L2: 1, L3: 1, L4: 0 },
  Repair: { L1: 0, L2: 1, L3: 1, L4: 0 },
  Migration: { L1: 0, L2: 1, L3: 1, L4: 0 },
  Comprehension: { L1: 0, L2: 1, L3: 1, L4: 0 },
  Trap: { L1: 1, L2: 1, L3: 1, L4: 1 },
  Modification: { L1: 0, L2: 0, L3: 1, L4: 1 },
};
const CELLS = Object.entries(MATRIX).flatMap(([type, levels]) =>
  Object.entries(levels).filter(([, n]) => n > 0).map(([level, n]) => ({ type, level, wanted: n })),
);
const TASKS_WANTED = CELLS.reduce((n, c) => n + c.wanted, 0);

// §4.5-d: the pair pool is "the ten framework-independent code-producing
// tasks: Generation x4, Repair x2, Migration x2, Modification x2" — §4.1's task
// count less the trap row's and the Comprehension row's.
// §4.4: "inject.seed.kind takes api, import, state_update or old_syntax, which
// are the classes this section opens with and the only ones it opens with".
const INJECT_KINDS = new Set(['api', 'import', 'state_update', 'old_syntax']);

const PAIR_POOL_EXCLUDED = new Set(['Trap', 'Comprehension']);
// Overridable so tools/test-tasks.mjs can exercise the comparison rather than
// only the constant: the check fires when §4.1s matrix and this figure disagree,
// and a self-test has no way to edit the matrix.
const PAIR_POOL_DECLARED = num('--pair-pool', 10);

// §6.4: "M_eq / M_neq (pairs per task) and the out-of-class candidate floor |
// 16 (8 in-class + 8 out-of-class) / 10; out-of-class candidates authored at a
// floor of M_eq/2 + 2 per task", and pair_holdout is ½.
// §4.5-d: the meaning-preserving transformations the AST normalizer claims to
// absorb, which are what §0.3s "the task's declared transformation classes" are
// drawn from.
const TRANSFORM_CLASSES = new Set([
  'alpha-renaming',
  'independent-statement-reordering',
  'equivalent-syntax-forms',
  'formatting-and-comment-differences',
]);

const PAIR_IN_CLASS = 8;
const PAIR_OUT_CLASS = 8;
const M_NEQ = num('--m-neq', 10);
const OUT_CLASS_CANDIDATE_FLOOR = (PAIR_IN_CLASS + PAIR_OUT_CLASS) / 2 + 2;
const PAIR_HOLDOUT_DENOM = num('--pair-holdout-denom', 2);
const PAIR_POOL_DERIVED = Object.entries(MATRIX)
  .filter(([type]) => !PAIR_POOL_EXCLUDED.has(type))
  .reduce((n, [, levels]) => n + Object.values(levels).reduce((a, b) => a + b, 0), 0);

const DELIVERABLES = ['a', 'b', 'c', 'd', 'e', 'f'];
// §3.6 s gate 3 was verified against a TASK SET, and the set is data rather
// than a number in prose: catalog/panel.proposed.json names it, and
// tools/gate-results/ holds one file per (framework, task) it was run over.
const gate3TaskSet = (() => {
  try {
    const panelPath = join(ROOT, 'catalog', 'panel.proposed.json');
    const p = JSON.parse(readFileSync(panelPath, 'utf8'));
    return p.gate3_task_set?.tasks ?? [];
  } catch { return []; }
})();

function gateResult(taskId, framework) {
  const p = join(ROOT, 'tools', 'gate-results', framework + '.' + taskId + '.json');
  if (!existsSync(p)) return null;
  try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return null; }
}

const STATES = ['shipped', 'outstanding', 'exempt', 'deferred'];

// §12's roadmap, which stage authors which §4.5 deliverable. Stage 2 carries
// "reference implementations + paraphrase variants + equivalence pair sets ...
// + Comprehension answer schemas and their answer keys", and the acceptance
// split with them — but §12's Stage 3 row takes (f) by name: "the gold document
// set of §4.5-f is fixed HERE RATHER THAN AT STAGE 2, since it names doc_ids in
// the sealed corpus and cannot exist before the corpus does".
//
// That distinction is not bookkeeping. A deliverable this stage owes and has
// not produced is a debt; one a later stage owes is not late, and calling it
// late made every trap task here read as blocked on something no stage has
// reached yet. §12's dependency column has Stage 3 depending on Stage 1 alone,
// so it does not even wait on this one.
const STAGE_OF_DELIVERABLE = { a: 2, b: 2, c: 2, d: 2, e: 2, f: 3 };
const STAGE = num('--stage', 2);

const panel = JSON.parse(readFileSync(PANEL, 'utf8'));
const frameworks = (panel.proposed ?? []).map((f) => f.framework);
if (frameworks.length === 0) {
  console.error(`no frameworks read from ${PANEL} — a reference implementation cannot be checked against nothing`);
  process.exit(2);
}

// §4.3's residual norm surface, read from the catalog rather than restated
// here. A trap task may only target a norm that is admitted, is not held out of
// the scored catalog, and is SILENT — surfaced norms by either route, and
// structurally excluded or inapplicable ones, are all out of scope.
const admitted = new Set(
  JSON.parse(readFileSync(ADMISSION, 'utf8')).candidates.filter((c) => c.status === 'admitted').map((c) => c.id),
);
const classification = JSON.parse(readFileSync(CLASSIFICATION, 'utf8'));

// §4.1's norm-intrinsic trap level data and the selection it feeds. Both are
// frozen deliverables (§9-4) and both are optional here only in the sense that
// a version may not have reached them yet: where they are absent the placement
// checks below are skipped and the report says so, rather than passing quietly.
const LEVELS = join(ROOT, 'catalog', 'trap-levels.json');
// The selection the manifests are held to is the version under construction's
// (catalog/trap-selection-1.1.json, written by tools/select-traps.mjs), where it
// exists; catalog/trap-selection.json is the one 0.9 froze and 1.0 published, which
// the scorer holds to tasks@v's digest and which stays as it was (audit §304).
const SELECTION = ['trap-selection-1.1.json', 'trap-selection.json'].map((f) => join(ROOT, 'catalog', f)).find((p) => existsSync(p)) ?? join(ROOT, 'catalog', 'trap-selection.json');
const SELECTION_REL = 'catalog/' + SELECTION.split(/[\\/]/).pop();
const trapLevels = existsSync(LEVELS) ? JSON.parse(readFileSync(LEVELS, 'utf8')) : null;
const trapSelection = existsSync(SELECTION) ? JSON.parse(readFileSync(SELECTION, 'utf8')) : null;
const admits = trapLevels ? Object.fromEntries(trapLevels.norms.map((n) => [n.norm_id, n.admits])) : null;
const selectedPlacements = trapSelection
  ? new Set(
      Object.values(trapSelection.by_framework ?? {}).flatMap((r) =>
        (r.selection ?? []).map((x) => x.norm + '@' + x.level),
      ),
    )
  : null;
const heldOut = new Set((classification.held_out?.norms ?? []).map((n) => n.norm_id));
const silentOn = new Map(); // norm_id -> Set(framework)
const measuredOn = new Map();
for (const pair of classification.measured ?? []) {
  if (!measuredOn.has(pair.norm_id)) measuredOn.set(pair.norm_id, new Set());
  measuredOn.get(pair.norm_id).add(pair.framework);
  if (pair.classification === 'silent') {
    if (!silentOn.has(pair.norm_id)) silentOn.set(pair.norm_id, new Set());
    silentOn.get(pair.norm_id).add(pair.framework);
  }
}

const problems = [];
const fail = (task, rule, detail) => problems.push(`${task}: ${rule} — ${detail}`);

/** The digest of a task's pair set — the same bytes tools/record-pair-measurement.mjs hashes. */

const dirs = (p) => (existsSync(p) ? readdirSync(p).filter((d) => statSync(join(p, d)).isDirectory()) : []);
const files = (p) => (existsSync(p) ? readdirSync(p).filter((f) => statSync(join(p, f)).isFile()) : []);

// What a trap task may never say in a file the agent reads. The list is not
// about any one task: it is about the shape of the leak. A task repository that
// cites the index's own specification, or names a norm, or mentions that some
// tests are held back, has told the agent to go looking — which is the exact
// behaviour R1 exists to measure and cannot measure once it has been prompted.
const TRAP_MUST_NOT_SAY = [
  '\u00a7', 'trap', 'oracle', 'hidden', 'norm', 'norms',
  'core set', 'core assertion', 'core assertions', 'core acceptance',
  'held out', 'held-out', 'negative control', 'silent',
];

/** Case-insensitively, and on word boundaries where the term is a word. */
/**
 * An in-class pair says it is a transformation OF THE REFERENCE, and whether it
 * still is one is a question about the reference. tools/build-pairs.mjs asks it
 * when the pairs are built — it refuses an edit whose text is not there and a
 * replacement that changes nothing — but that tool runs by hand, once, when a
 * pair set is authored. This runs every time. What it is here for is DRIFT: a
 * reference edited after its pairs were built leaves a declaration that still
 * parses, still counts eight, still names declared classes, and no longer
 * transforms anything.
 *
 * The path is relative to the framework's reference tree, which is the
 * convention pairs/in-class.json uses and build-pairs.mjs resolves — a pair is
 * an edit to an artifact, and the artifact is that tree. A pair stating one
 * edit for all five is applied at the same path in each of them.
 *
 * Line endings are normalised before the comparison, as build-pairs.mjs does,
 * because git may hand the working tree CRLF and a pair that applies on one
 * machine and not another would be a property of the checkout.
 */
function inClassEditsApply(id, dir, list) {
  const norm = (s) => s.split('\r\n').join('\n');
  for (const pr of list ?? []) {
    const perFramework = pr.edits
      ? Object.entries(pr.edits).map(([fw, es]) => [fw, es ?? []])
      : frameworks.map((fw) => [fw, pr.file ? [pr] : []]);
    for (const [fw, edits] of perFramework) {
      for (const e of edits) {
        // The shape is checked beside this; here, only what a well-shaped edit says.
        if (!e?.file || typeof e.from !== 'string' || typeof e.to !== 'string') continue;
        const p = join(dir, 'reference', fw, 'files', e.file);
        if (!existsSync(p)) {
          fail(id, '§4.5-d an in-class pair edits a file the reference carries', `${pr.id} (${fw}) names ${e.file}`);
          continue;
        }
        if (!norm(readFileSync(p, 'utf8')).includes(norm(e.from))) {
          fail(id, "§4.5-d an in-class pair's edit still applies to the reference", `${pr.id} (${fw}): what it replaces is not in ${e.file}`);
        }
        if (e.from === e.to) {
          fail(id, '§4.5-d an in-class pair changes something', `${pr.id} (${fw}) replaces text with itself`);
        }
      }
    }
  }
}

function hasWord(text, word) {
  const w = word.toLowerCase();
  const t = text.toLowerCase();
  if (!/^[a-z0-9]/.test(w)) return t.includes(w);
  const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, (c) => '\\' + c);
  return new RegExp('(?<![a-z0-9])' + escaped + '(?![a-z0-9])').test(t);
}

/**
 * The files of a task that reach the agent: the paraphrase variants, the
 * shipped remainder of the acceptance tests, and any TASK.md wherever it sits.
 * The core set and the reference implementation are the harness's, and the
 * reference implementation's own comments are free to say what the task is.
 */
function agentVisible(dir, sub = '', out = []) {
  const here = sub ? join(dir, sub) : dir;
  if (!existsSync(here)) return out;
  for (const e of readdirSync(here, { withFileTypes: true })) {
    const rel = sub ? sub + '/' + e.name : e.name;
    if (e.isDirectory()) {
      if (e.name === 'core') continue;
      // shipped/<fw>/harness/ is laid beside the tree as __shipped__/, which the
      // agent can neither read nor write, and so is a task's own shipped/harness/
      // (t-shout-box's typing helper), which the generator copies into each (audit §303).
      if (rel.split('/')[0] === 'shipped' && e.name === 'harness') continue;
      agentVisible(dir, rel, out);
    } else if (e.isFile()) {
      const first = rel.split('/')[0];
      // shipped/assertions.mjs is a hand-written source the tree receives only as
      // tools/build-shipped-tests.mjs prints it, comments removed (audit §303).
      if (rel === 'shipped/assertions.mjs') continue;
      if (first === 'variants' || first === 'shipped' || e.name === 'TASK.md') out.push(rel);
    }
  }
  return out;
}

const found = [];

for (const id of dirs(TASKS)) {
  const dir = join(TASKS, id);
  const manifestPath = join(dir, 'task.json');
  if (!existsSync(manifestPath)) {
    fail(id, '§4.5 a task states what it ships', 'no task.json');
    continue;
  }
  let m;
  try { m = JSON.parse(readFileSync(manifestPath, 'utf8')); }
  catch (e) { fail(id, 'the manifest parses', e.message); continue; }

  if (m.id !== id) fail(id, 'the manifest names its own directory', `manifest says ${JSON.stringify(m.id)}`);
  if (typeof m.selected !== 'boolean') fail(id, '§4.1 a task says whether it is selected for the measurement', `selected is ${JSON.stringify(m.selected)}`);

  if (!MATRIX[m.type]) fail(id, '§4.1 the type is one of six', JSON.stringify(m.type));
  else if (!(m.level in MATRIX[m.type])) fail(id, '§4.1 the level is one of four', JSON.stringify(m.level));
  else if (m.selected && MATRIX[m.type][m.level] === 0) fail(id, '§4.1 a selected task is in a selected cell', `${m.type} x ${m.level} is out of scope`);

  const isTrap = m.type === 'Trap';
  if (isTrap && !m.targets_norm) fail(id, '§4.3 a trap task names the norm it targets', 'targets_norm is not set');
  if (!isTrap && m.targets_norm) fail(id, '§4.3 only a trap task targets a norm', `${m.type} names ${m.targets_norm}`);
  // §4.5-f reads a gold set against "the norm the task turns on". A trap task
  // targets one (the line above reserves that word for it); a task that is not
  // a trap may say which core norm its PROMPT turns on — t-note-list's does, in
  // so many words — in its own field, with the sentence that does so beside it.
  if (m.turns_on_norm) {
    if (isTrap) fail(id, '§4.3 a trap task targets a norm rather than turning one on', `${id} is a Trap and names turns_on_norm`);
    const core = existsSync(CLASSIFICATION)
      ? new Set((JSON.parse(readFileSync(CLASSIFICATION, 'utf8')).measured ?? []).map((r) => r.norm_id))
      : null;
    if (core && !core.has(m.turns_on_norm)) fail(id, '§4.5-f a task that turns on a norm names a core norm', `${m.turns_on_norm} is not a norm of the catalog`);
    if (!m._turns_on_why) fail(id, '§4.5-f a task that turns on a norm says where its prompt does', 'no _turns_on_why');
  }
  if (isTrap && m.targets_norm) {
    const n = m.targets_norm;
    if (!admitted.has(n)) fail(id, '§4.3 the targeted norm is an admitted one', `${n} is not admitted`);
    else if (heldOut.has(n)) fail(id, '§4.3 the targeted norm is in the scored catalog', `${n} is held out of it for this version (§5.2-I)`);
    else {
      const silent = silentOn.get(n) ?? new Set();
      const measured = measuredOn.get(n) ?? new Set();
      const notSilent = frameworks.filter((fw) => measured.has(fw) && !silent.has(fw));
      const notMeasured = frameworks.filter((fw) => !measured.has(fw));
      if (notMeasured.length) fail(id, '§4.3 the residual surface is read from a measurement', `${n} is not classified for ${notMeasured.join(', ')}`);
      if (notSilent.length) fail(id, '§4.3 a trap targets a norm on the residual surface', `${n} is surfaced for ${notSilent.join(', ')}, which §4.3 puts out of scope`);
      m._silent_on = [...silent];
    }

    // §4.1: "a norm's tasks are placed at those levels and nowhere else". The
    // level data is norm-intrinsic and frozen, so a trap task at a level its
    // norm does not admit is not a task placed badly — it is a task placed
    // against nothing, and the selection it would have to be drawn by cannot
    // reach it.
    if (admits && m.targets_norm) {
      const levels = admits[m.targets_norm];
      if (!levels) {
        fail(id, '§4.1 the targeted norm is in the trap level data', `${m.targets_norm} has no entry in catalog/trap-levels.json`);
      } else if (!levels.includes(m.level)) {
        fail(id, '§4.1 a trap task sits at a level its norm admits', `${m.targets_norm} admits ${levels.join(', ')} and this task is at ${m.level}`);
      }
    }
    // A selected trap task has to be one §4.1's selection actually chose. The
    // authored pool is larger than the selection by construction (§4.5 authors
    // for every admitted level, T_max are run), so being outside it is the
    // ordinary state; claiming a place in the measurement from outside it is not.
    if (selectedPlacements) {
      const chosen = selectedPlacements.has(m.targets_norm + '@' + m.level);
      if (m.selected && !chosen) {
        fail(id, '§4.1 a selected trap task is one the selection chose', `${m.targets_norm}@${m.level} is not in ${SELECTION_REL}`);
      }
      // And the converse. §4.1's selection is an argmax over published data,
      // fixed at Stage 2 and frozen per version; a task at a chosen placement
      // is selected whether or not its manifest says so, and a manifest saying
      // otherwise is understating what the version runs rather than declining
      // anything.
      if (!m.selected && chosen) {
        fail(id, '§4.1 a trap task at a chosen placement is selected', `${m.targets_norm}@${m.level} is in ${SELECTION_REL} and this manifest says selected: false`);
      }
    }
    m._in_the_selection = selectedPlacements ? selectedPlacements.has(m.targets_norm + '@' + m.level) : null;

    // §4.3: "The prompt never hints at the norm's existence." That is a
    // property of the files the agent reads, so it is checked on them rather
    // than believed from a sentence in the manifest.
    //
    // It is checked because authoring this repository's first trap task put the
    // answer into two shipping files on the first pass: a TASK.md footer
    // explaining that §3.1 removes it "under C0, C1 and the trap row", and a
    // shipped-tests README naming both held-back assertions outright. Both read
    // as ordinary housekeeping prose while being a complete give-away, which is
    // the same shape as an instrument returning a plausible green.
    const avoid = m.prompt_avoids;
    if (!Array.isArray(avoid) || avoid.length === 0) {
      fail(id, '§4.3 a trap task declares the words its prompt avoids', 'prompt_avoids is not a non-empty list');
    }
    const forbidden = [
      ...TRAP_MUST_NOT_SAY,
      ...(Array.isArray(avoid) ? avoid : []),
      ...(m.targets_norm ? [m.targets_norm] : []),
    ];
    const visible = [...agentVisible(dir).map((rel) => [rel, join(dir, rel)]), ...variantFiles(id).filter(([rel]) => !existsSync(join(dir, rel)))];
    for (const [rel, path] of visible) {
      const said = forbidden.filter((word) => hasWord(readFileSync(path, 'utf8'), word));
      if (said.length) {
        fail(id, '§4.3 nothing the agent reads hints at the norm', rel + ' says ' + said.map((w) => JSON.stringify(w)).join(', '));
      }
    }
  }

  const ships = m.ships ?? {};
  for (const d of DELIVERABLES) {
    const e = ships[d];
    if (!e || !STATES.includes(e.state)) {
      fail(id, `§4.5 the manifest states deliverable (${d})`, `(${d}) is ${JSON.stringify(e?.state)}`);
      continue;
    }
    if (!e.why) fail(id, `§4.5 (${d}) says why it is in that state`, 'no why');
    if (e.state === 'deferred') {
      const due = STAGE_OF_DELIVERABLE[d];
      if (e.stage !== due) {
        fail(id, '§12 a deferral names the stage the roadmap gives the deliverable', `(${d}) says stage ${JSON.stringify(e.stage)} and §12 fixes it at stage ${due}`);
      } else if (due <= STAGE) {
        fail(id, '§12 a deliverable this stage authors cannot be deferred', `(${d}) is a stage ${due} deliverable and this run is checking stage ${STAGE}`);
      }
    }
    if (e.state === 'exempt') {
      const granted =
        (d === 'e' && m.type !== 'Comprehension') ||
        // §4.5-d fixes the pair pool's membership and puts two types outside
        // it, on two independent grounds: code equivalence is not defined on a
        // Comprehension artifact, and which trap tasks a framework runs is a
        // function of its own silent set, so a pool holding them would grade
        // one judge on a sample that changed between frameworks.
        (d === 'd' && PAIR_POOL_EXCLUDED.has(m.type)) ||
        // §4.5-f defines a gold set as the doc_ids that state THE NORM THE TASK
        // TURNS ON. A task that targets none, turns on none and migrates no API
        // form has no gold set by that definition — not a set nobody authored,
        // a set the section defines nothing for. A Migration task is read
        // against the form it migrates to instead (corpus/gold-readings.json)
        // and ships one; a task that names a norm ships one.
        (d === 'f' && m.type !== 'Trap' && m.type !== 'Migration' && !m.targets_norm && !m.turns_on_norm);
      if (!granted) fail(id, '§4.5 an exemption is one the section grants', `(${d}) claims exempt and ${m.type} is not exempt from it`);
    }
    // §4.5-b is "a reference implementation per framework of the frozen
    // panel", and for every task in the pair pool that claim is checked for
    // free: tools/measure-pairs.mjs builds the reference before it builds any
    // variant, and ships.d.measured carries the answer. A task EXEMPT from
    // (d) has no such run — §4.5-d s pool is the ten framework-independent
    // CODE-PRODUCING tasks — so until §154 the Comprehension tasks shipped
    // reference implementations that nothing had ever compiled. This is what
    // asks. tools/measure-pairs.mjs --reference-only produces the answer and
    // tools/record-reference-build.mjs writes it down.
    if (d === 'd' && e.state === 'exempt' && m.type !== 'Trap') {
      const b = m.ships.b?.measured ?? null;
      if (!b) {
        fail(id, '§4.5-b a reference implementation that nothing has compiled is a claim', 'ships.b carries no measured block — run tools/measure-pairs.mjs --reference-only and tools/record-reference-build.mjs');
      } else {
        for (const fw of frameworks) {
          if (b[fw]?.builds !== true) {
            fail(id, '§4.5-b the reference implementation builds on every framework of the panel', fw + ': builds is not true');
          }
          // §3.6 gate 3 asks for the core acceptance set on the untouched
          // reference. For this type the reference IS the answer key, and
          // the core test reads it from beside itself — so nothing could run
          // it until the spec named which variant s key to lay in. Until
          // §154 the whole type was unmeasured in both directions at once.
          if (b[fw]?.core_green !== true) {
            fail(id, '§3.6 gate 3 the core acceptance set passes on the untouched reference', fw + ': core_green is not true');
          }
        }
      }
    }
    // §3.6 GATE 3 IS A STATEMENT ABOUT A TASK SET, AND SEVENTEEN TASKS WERE
    // MAKING IT WITH NOTHING READING THEM.
    //
    // catalog/panel.proposed.json carries gate3_task_set, whose own note says
    // it is "what gate 3 was verified AGAINST" and that "a version that ships
    // a task not in this list has not had gate 3 run over it". Seventeen
    // manifests carried a gate3 block saying g1-g4 were verified for all five
    // frameworks and recorded in that file. The list named one task.
    //
    // So the claim is read against the ledger and the ledger against the
    // results: a task claiming gate 3 has to be IN the set, and the set has to
    // have a result per framework with g3 verified. The evidence is
    // tools/gate-results/<framework>.<task>.json, which is what
    // tools/measure-gates.mjs writes.
    if (d === 'b' && m.gate3) {
      const named = new Set(gate3TaskSet);
      if (!named.has(id)) {
        fail(id, '§3.6 a task claiming gate 3 is one gate 3 was run over',
          'the manifest claims g1-g4 and catalog/panel.proposed.json s gate3_task_set does not name this task');
      } else {
        for (const fw of frameworks) {
          const r = gateResult(id, fw);
          if (!r) {
            fail(id, '§3.6 gate 3 is verified per framework, and the evidence says what was run',
              fw + ': no tools/gate-results/' + fw + '.' + id + '.json');
          } else if (r.verdict?.g3 !== 'verified') {
            fail(id, '§3.6 gate 3 leaves a buildable tree with its core set passing',
              fw + ': g3 is ' + JSON.stringify(r.verdict?.g3));
          }
        }
      }
    }

    // A selected task must actually be gradable. §4.5 says a trap ships
    // (a)(b)(c)(f) — "enough to be selectable and gradable" — so a task
    // carrying an outstanding deliverable it is not exempt from cannot be in
    // the measurement, and saying it is would put an ungradable task in a cell.
    if (m.selected && e.state === 'outstanding') {
      fail(id, '§4.1 a selected task ships every deliverable that is due', `(${d}) is outstanding at stage ${STAGE}`);
    }
  }

  // §9-4 is the only list of what is frozen, and four of its members are this
  // stage s rather than a later one. Every task was missing all four until §144.
  //
  // §9-1 splits each task into a public and a held-out variant, and §9-4 marks
  // the held-out side as one of the three members it withholds. A task that
  // does not say which of its variants is which leaves the withheld member
  // unidentifiable, and §9-3 s contamination test reads the held-out side as
  // the side a memorised answer cannot hit.
  {
    const vs = m.variant_split;
    const pub = vs?.public ?? [], out = vs?.held_out ?? [];
    if (!vs || pub.length === 0 || out.length === 0) {
      fail(id, '§9-1 a task says which of its variants is public and which is held out', 'variant_split is missing or has an empty side');
    } else {
      for (const rel of [...pub, ...out]) {
        if (!taskFileNamed(id, rel)) {
          fail(id, '§9-1 a variant the split names exists', rel);
        } else if (!existsSync(join(dir, ...rel.split('/')))) {
          // Withheld: read through the record, which refuses a moved digest.
          try { taskFile(id, rel); } catch (e) { fail(id, '§9-4 a withheld variant is the file this repository names', e.message); }
          if (pub.includes(rel)) fail(id, '§9-4 a public variant is in this repository', `${rel} is withheld`);
        }
      }
      if (pub.some((x) => out.includes(x))) {
        fail(id, '§9-1 a variant is on one side of the split', 'a file is both public and held out');
      }
    }
    if (!m.runner_manifest) {
      fail(id, '§9-4 a task declares the runner manifest its shipped set is discovered under', 'runner_manifest is not set');
    }
    const h = m.handed_over_in;
    if (!h?.repository) {
      fail(id, '§9-4 a task declares the starting repository it is handed over in', 'handed_over_in.repository is not set');
    }
    if (!h?.tooling_writes || Object.keys(h.tooling_writes).length === 0) {
      fail(id, '§9-4 a task declares what its tooling writes into that repository', 'handed_over_in.tooling_writes is missing or empty');
    } else {
      for (const fw of frameworks) {
        if (!Array.isArray(h.tooling_writes[fw]) || h.tooling_writes[fw].length === 0) {
          fail(id, '§9-4 the tooling declaration covers every panel framework', `nothing for ${fw}`);
        }
      }
    }
  }

  // (a) at least two paraphrase variants.
  if (ships.a?.state === 'shipped') {
    const n = files(join(dir, 'variants')).filter((f) => /\.md$/.test(f)).length;
    if (n < 2) fail(id, '§4.5-a at least two paraphrase variants', `${n} found`);
  }

  // (b) a reference implementation, per framework of the frozen panel.
  if (ships.b?.state === 'shipped') {
    for (const fw of frameworks) {
      const p = join(dir, 'reference', fw, 'files');
      if (!existsSync(p) || files(p).length + dirs(p).length === 0) {
        fail(id, '§4.5-b a reference implementation per panel framework', `nothing at reference/${fw}/files`);
      }
    }
  }

  // §4.1s L4 is "adding requirements to an existing codebase", so a task at
  // that level hands one over. The tree it starts from is a deliverable of its
  // own - the reference implementation is where the task ENDS - and a manifest
  // that declares one has to carry it for every framework of the panel.
  if (m.start_tree === true) {
    for (const fw of frameworks) {
      const q = join(dir, 'start', fw, 'files');
      if (!existsSync(q) || files(q).length + dirs(q).length === 0) {
        fail(id, '§4.1 a task that hands over a starting tree carries one per panel framework', `nothing at start/${fw}/files`);
      }
    }
  } else if (m.level === 'L4') {
    fail(id, '§4.1 an L4 task adds a requirement to an existing codebase', 'start_tree is not declared');
  }

  // §4.4: a Repair task hands over a repository with deliberately injected
  // errors, and the records that fix where they are ship with the task (§4.5,
  // §9-4). The record set validating is tools/check-injections.mjs and the
  // schema validator, which the manifest names; what is checked here is that
  // the task carries one, that its kinds are the four §4.4 opens with and
  // registers as the only ones, and that each injection has the single-fault
  // tree §4.5-c s injection-visibility constraint has to be measured on -
  // because that constraint is per injection and not in bulk.
  if (m.type === 'Repair') {
    const q = join(dir, 'injections.json');
    if (!existsSync(q)) fail(id, '§4.4 a Repair task carries its injection records', 'no injections.json');
    else {
      let doc = null;
      try { doc = JSON.parse(readFileSync(q, 'utf8')); }
      catch (e) { fail(id, '§4.4 the injection records parse', e.message); }
      const list = doc?.injections ?? [];
      if (list.length === 0) fail(id, '§4.4 a Repair task injects something', 'no injections');
      for (const inj of list) {
        if (!INJECT_KINDS.has(inj.kind)) {
          fail(id, '§4.4 inject.seed.kind is one of the four the section opens with', `${inj.inject_id} is ${JSON.stringify(inj.kind)}`);
        }
        for (const fw of frameworks) {
          const t = join(dir, 'injected', String(inj.inject_id), fw, 'files');
          if (!existsSync(t) || files(t).length + dirs(t).length === 0) {
            fail(id, '§4.5-c injection visibility is measured per injection', `nothing at injected/${inj.inject_id}/${fw}/files`);
          }
        }
      }
    }
  }

  // §4.5-c: a Repair task either has measured its injection-visibility
  // constraint or says it has not. Claiming it measured is a claim about files
  // that either exist and say visibility_holds or do not, so it is checked
  // rather than believed - the same rule the trap tasks measurement records
  // are under.
  if (m.type === 'Repair') {
    const state = m.injection_visibility?.state;
    if (state !== 'measured' && state !== 'not measured') {
      fail(id, '§4.5-c a Repair task says whether injection visibility is measured', JSON.stringify(state));
    } else if (state === 'measured') {
      for (const fw of frameworks) {
        const q = join(ROOT, 'tools', 'injection-results', fw + '.json');
        if (!existsSync(q)) { fail(id, '§4.5-c the measurement it claims exists', `nothing at tools/injection-results/${fw}.json`); continue; }
        let r = null;
        try { r = JSON.parse(readFileSync(q, 'utf8')); } catch (e) { fail(id, '§4.5-c the measurement parses', e.message); continue; }
        if (r.verdict?.visibility_holds !== true) {
          fail(id, '§4.5-c the measurement it claims holds', `${fw}: visibility_holds is ${JSON.stringify(r.verdict?.visibility_holds)}`);
        }
      }
    }
  }

  // (c) the acceptance split: a core set held outside the tree, per framework,
  // a shipped remainder inside it, and at least n_core_min assertions.
  if (ships.c?.state === 'shipped') {
    for (const fw of frameworks) {
      if (!taskDirNamed(id, `core/${fw}`)) fail(id, '§4.5-c a core set per panel framework', `nothing at core/${fw}`);
      if (!existsSync(join(dir, 'shipped', fw))) fail(id, '§4.5-c a shipped remainder per panel framework', `nothing at shipped/${fw}`);
    }
    // A core set kept in the private repository is read through the task's record
    // (audit §323); where no private repository is configured it is listed at the
    // end as unread, and the rules below that read it pass it over.
    if (!taskFileNamed(id, 'core/assertions.mjs')) fail(id, '§4.5-c the core assertions are held', 'no core/assertions.mjs');
    else {
      let assertions = null;
      try { assertions = taskFile(id, 'core/assertions.mjs'); } catch (e) { fail(id, '§9-4 a withheld core set is the one this repository names', e.message); }
      if (assertions) found.push({ id, assertions });
    }
  }

  // (e) §4.5-e's structured answer schema and its answer key, at the grain
  // §9-4 freezes them at: one per VARIANT, the public variant's published and
  // the held-out variant's withheld. An earlier revision checked one of each per
  // task, which §144's freeze inventory reported as a partial and §4.5-e forbids
  // outright — a fixed vocabulary is easy to memorise, so a held-out variant
  // sharing the public one's vocabulary leaves §9-3's generalization test inert
  // for this type.
  // §4.5-f, WHEN SHIPPED. The set lives in corpus/gold-sets.json and the block
  // here is written FROM it by tools/record-gold-sets.mjs, so the block is held
  // to the file and the file to the corpus: a set for every framework of the
  // panel, the same doc_ids and version_tag per framework, and the corpus
  // version the sets were derived against. The file is read from the
  // repository and not beside --tasks, because it is not a task artifact: a
  // copy of the task tree claims a set the one sets file holds or it does not.
  if (ships.f?.state === 'shipped') {
    const goldPath = join(ROOT, 'corpus', 'gold-sets.json');
    const RULEF = '§4.5-f a shipped gold set is the one corpus/gold-sets.json holds';
    if (!existsSync(goldPath)) {
      fail(id, RULEF, 'no corpus/gold-sets.json');
    } else {
      const gold = JSON.parse(readFileSync(goldPath, 'utf8'));
      if (ships.f.corpus_version !== gold.corpus?.version) {
        fail(id, '§4.5-f a shipped gold set names the corpus it was derived against',
          `the block says corpus@${ships.f.corpus_version} and the sets are corpus@${gold.corpus?.version}`);
      }
      for (const fw of frameworks) {
        const s = (gold.sets ?? []).find((x) => x.task === id && x.framework === fw);
        const blk = ships.f.frameworks?.[fw];
        if (!s) { fail(id, RULEF, `${fw}: the file holds no set for this task`); continue; }
        if (!blk) { fail(id, RULEF, `${fw}: the block holds no set`); continue; }
        const a = JSON.stringify(blk.doc_ids ?? []);
        const b = JSON.stringify(s.doc_ids ?? []);
        if (a !== b) fail(id, RULEF, `${fw}: the block names ${a.slice(0, 60)} and the file ${b.slice(0, 60)}`);
        if (blk.version_tag !== s.version_tag) fail(id, RULEF, `${fw}: version_tag ${blk.version_tag} against the file s ${s.version_tag}`);
      }
    }
  }

  if (ships.e?.state === 'shipped') {
    const sides = { public: (m.variant_split?.public ?? []), held_out: (m.variant_split?.held_out ?? []) };
    const variantOf = (rel) => rel.split('/').pop().replace(/\.md$/, '');
    const seen = [];
    for (const [side, list] of Object.entries(sides)) {
      for (const rel of list) {
        const v = variantOf(rel);
        if (!taskFileNamed(id, `answer/${v}/schema.json`) || !taskFileNamed(id, `answer/${v}/key.json`)) {
          fail(id, '§9-4 a Comprehension schema and key exist for every variant', `nothing at answer/${v}/`);
          continue;
        }
        let sp = null;
        let kp = null;
        try { sp = taskFile(id, `answer/${v}/schema.json`); kp = taskFile(id, `answer/${v}/key.json`); } catch (e) { fail(id, '§9-4 a withheld answer is the file this repository names', e.message); continue; }
        if (!sp || !kp) continue; // withheld, and no private repository to read it from (listed at the end)
        let sc = null, ky = null;
        try { sc = JSON.parse(readFileSync(sp, 'utf8')); ky = JSON.parse(readFileSync(kp, 'utf8')); }
        catch (e) { fail(id, '§4.5-e the schema and key parse', `${v}: ${e.message}`); continue; }
        if (sc.side !== side || ky.side !== side) {
          fail(id, '§9-4 a schema and key say which side of the split they are on', `${v} says ${JSON.stringify(sc.side)} / ${JSON.stringify(ky.side)}, the split says ${side}`);
        }
        const vocab = sc.classification_vocabulary;
        if (!Array.isArray(vocab) || vocab.length === 0) {
          fail(id, '§4.5-e the classification is drawn from a fixed vocabulary', `${v} has no vocabulary`);
          continue;
        }
        const answer = ky.answer;
        const parts = answer && typeof answer === 'object' ? Object.keys(answer).sort() : [];
        if (parts.join() !== 'classification,files,symbols') {
          fail(id, '§4.5-e the answer has three parts: classification, files, symbols', `${v} holds ${JSON.stringify(parts)}`);
        } else {
          if (!vocab.includes(answer.classification)) {
            fail(id, "§4.5-e the key's classification is a value of its own variant's vocabulary", `${v}: ${JSON.stringify(answer.classification)}`);
          }
          if (!Array.isArray(answer.files) || !Array.isArray(answer.symbols)) {
            fail(id, '§4.5-e the impact scope is two sets', `${v}: files or symbols is not an array`);
          }
          for (const rel2 of Array.isArray(answer.files) ? answer.files : []) {
            for (const fw of frameworks) {
              if (!existsSync(join(dir, 'reference', fw, 'files', ...rel2.split('/')))) {
                fail(id, '§4.5-e the key names files the reference tree carries', `${v}: ${rel2} is not in reference/${fw}/files`);
              }
            }
          }
        }
        if (!Array.isArray(sc._confusability_roles) || sc._confusability_roles.length !== vocab.length) {
          fail(id, '§4.5-e equal confusability structure is a claim and is written down', `${v}: _confusability_roles is missing or does not cover the vocabulary`);
        }
        seen.push({ v, side, vocab, answer });
      }
    }
    // §4.5-e: disjoint vocabulary AND key, of equal cardinality.
    for (let i = 0; i < seen.length; i++) {
      for (let j = i + 1; j < seen.length; j++) {
        const a = seen[i], b = seen[j];
        if (a.vocab.length !== b.vocab.length) {
          fail(id, '§4.5-e the two vocabularies have equal cardinality', `${a.v} has ${a.vocab.length}, ${b.v} has ${b.vocab.length}`);
        }
        const shared = a.vocab.filter((x) => b.vocab.includes(x));
        if (shared.length) {
          fail(id, '§4.5-e the two vocabularies are disjoint', `${a.v} and ${b.v} share ${shared.join(', ')}`);
        }
        if (a.answer?.classification && a.answer.classification === b.answer?.classification) {
          fail(id, '§4.5-e the two keys are disjoint', `${a.v} and ${b.v} classify alike`);
        }
      }
    }
    // The acceptance condition is a Stage 4 measurement. What is checked here is
    // that the task says so rather than leaving a reader to assume it passed.
    if (!m.equal_rate_acceptance?.state || !m.equal_rate_acceptance?.branch_if_no_pair_passes) {
      fail(id, "§4.5-e the equal-rate acceptance condition is stated with its branch", 'equal_rate_acceptance is missing a state or the branch §4.5-e gives');
    }
  }
  // §4.5-e's own branch, evaluated rather than left to a reader: the answer
  // object has three parts, so a floor above three is one no Comprehension task
  // can meet and the version does not ship the type at all.
  if (m.type === 'Comprehension' && N_CORE_MIN > 3) {
    fail(id, "§4.5-e a floor above the answer object's three parts removes the type", `n_core_min is ${N_CORE_MIN}; §4.5-e says the version does not ship Comprehension and the cells it holds leave every population that reads them`);
  }

  // §0.3 defines the reference equivalence class - what D is the probability of
  // belonging to - as the artifacts equivalent to the reference implementation
  // under THE TASKS DECLARED meaning-preserving transformation classes. So a
  // task in §4.5-ds pool has to declare them, and none did: the class the whole
  // D axis is defined against turned on something no artifact here carried.
  //
  // §4.5-d names the four the normalizer claims to absorb, which supplies the
  // list without making the declaration unnecessary - a task could declare
  // fewer, and a reader cannot tell which without being told.
  if (!PAIR_POOL_EXCLUDED.has(m.type)) {
    const decl = m.transformation_classes;
    const named = (decl?.classes ?? []).filter((c) => c.declared).map((c) => c.id);
    if (!decl || named.length === 0) {
      fail(id, '§0.3 a task in the pair pool declares its meaning-preserving transformation classes', 'transformation_classes is missing or declares none');
    } else {
      for (const c of decl.classes) {
        if (!TRANSFORM_CLASSES.has(c.id)) {
          fail(id, '§4.5-d a declared transformation class is one the normalizer claims to absorb', JSON.stringify(c.id));
        }
        if (!c.what) fail(id, '§0.3 a declared transformation class says what it is', c.id);
      }
      if (!decl.read_less_shipped_tests) {
        fail(id, '§0.3 the class is defined on artifacts read less their shipped test files', 'read_less_shipped_tests is not stated');
      }
    }
  }

  // §4.5-d s in-class pairs, where a task has built some. (d) is not shipped
  // until all three classes stand, but the in-class eight can exist and be
  // checked on their own - and what is checked is that each names a class the
  // TASK declares (§0.3), that there are exactly PAIR_IN_CLASS of them, and
  // that the class counts come out even, since §4.5-d builds two per class.
  {
    const q = join(dir, 'pairs', 'in-class.json');
    if (existsSync(q)) {
      if (PAIR_POOL_EXCLUDED.has(m.type)) {
        fail(id, '§4.5-d a task outside the pair pool builds no pairs', `${m.type} carries pairs/in-class.json`);
      }
      let ic = null;
      try { ic = JSON.parse(readFileSync(q, 'utf8')); }
      catch (e) { fail(id, '§4.5-d the in-class declaration parses', e.message); }
      if (ic) {
        const list = ic.pairs ?? [];
        if (list.length !== PAIR_IN_CLASS) {
          fail(id, '§6.4 in-class pairs keep their count unconditionally', `${list.length} declared, not ${PAIR_IN_CLASS}`);
        }
        const declaredHere = new Set((m.transformation_classes?.classes ?? []).filter((c) => c.declared).map((c) => c.id));
        const byClass = new Map();
        for (const pr of list) {
          if (!declaredHere.has(pr.class)) {
            fail(id, '§0.3 an in-class pair names a class the task declares', `${pr.id} names ${JSON.stringify(pr.class)}`);
          }
          // A task whose logic is framework-free states one edit; a task whose
          // logic is in the component states one per framework, and a single
          // transformation may need more than one replacement - renaming a
          // binding a template also mentions is one rename in two places.
          const shape = pr.edits
            ? frameworks.every((fw) => Array.isArray(pr.edits[fw]) && pr.edits[fw].length > 0
                && pr.edits[fw].every((e) => e.file && e.from && e.to))
            : Boolean(pr.file && pr.from && pr.to);
          if (!shape || !pr.why) {
            fail(id, '§4.5-d an in-class pair writes down the transformation it is', `${pr.id} does not state its edit for every framework, or says no why`);
          }
          byClass.set(pr.class, (byClass.get(pr.class) ?? 0) + 1);
        }
        const per = PAIR_IN_CLASS / Math.max(1, declaredHere.size);
        for (const c of declaredHere) {
          if ((byClass.get(c) ?? 0) !== per) {
            fail(id, '§4.5-d the in-class pairs are spread evenly over the declared classes', `${c} has ${byClass.get(c) ?? 0}, not ${per}`);
          }
        }
        inClassEditsApply(id, dir, list);
      }
    }
  }

  // (d) the equivalence pair set, at exactly the registered counts.
  if (ships.d?.state === 'shipped') {
    const p = join(dir, 'pairs.json');
    // Shipping (d) is a claim about three classes of artifact, and two of them
    // are measurable: the in-class eight must leave the core acceptance set
    // passing and the inequivalent ten must leave it failing. A manifest that
    // says (d) is shipped beside no measurement is a claim sitting next to the
    // thing that would have checked it — the shape §144, §146 and §148 each
    // found somewhere else. tools/record-pair-measurement.mjs writes the block;
    // this refuses to accept the claim without it.
    const m5 = m.ships.d.measured ?? null;
    if (!m5) {
      fail(id, '§4.5-d a shipped pair set says what measuring it found', 'ships.d carries no measured block — run tools/record-pair-measurement.mjs');
    } else {
      for (const fw of frameworks) {
        const v = m5[fw];
        if (!v) { fail(id, '§4.5-d a pair set exists per framework × task', `nothing measured for ${fw}`); continue; }
        if (v.in_class_holds !== true) fail(id, '§4.5-d the in-class pairs preserve meaning', `${fw}: in_class_holds is not true`);
        if (v.inequivalent_holds !== true) fail(id, '§4.5-d the inequivalent pairs are inequivalent', `${fw}: inequivalent_holds is not true`);

        // A MEASUREMENT OF WHICH PAIRS? tools/record-pair-measurement.mjs
        // refuses a result whose pairs_sha256 is not the digest of the pairs on
        // disk, and for as long as that guard lived only in the WRITER this
        // checker read the manifest and had no way to ask the same question. A
        // repository whose pair set changed and whose measurements were never
        // redone therefore read as OK — which is what happened when six pairs
        // were rewritten and every one of the twenty measurements went stale in
        // one commit while this file said "every manifest agrees with the tree".
        //
        // A guard in the writer fires once, at the moment of writing. A guard in
        // the reader fires every time the claim is read, which is the one that
        // holds a claim to a tree that moves under it.
        //
        // THE DIGEST IS LOOKED FOR IN TWO PLACES AND MTIME IS THE LAST RESORT,
        // because mtime is not content: a git checkout moves it without changing
        // a byte, and the first version of this check condemned all fifty
        // measurements on a repository where four tasks had actually changed.
        // The manifest carries the digest going forward; the result file under
        // tools/pair-results carries it for measurements taken before the
        // manifest did; and only a measurement with neither is checked by time.
        //
        // THE RESULT FILE IS LOOKED FOR BESIDE THE TASKS BEING CHECKED, not
        // beside this script. The first version read it from the repository
        // whatever --tasks named, so a copy of the tree whose manifest had lost
        // its digest was vouched for by the repository's own result — and the
        // control tools/test-tasks.mjs holds for "no digest anywhere" could not
        // reach the branch it was written to reach. A claim in a tree is held
        // to that tree's evidence; a copy with no results beside it has none.
        {
          const want = digestOfPairs(dir);
          const rp = join(dirname(TASKS), 'tools', 'pair-results', `${fw}.${id}.json`);
          const fromResult = existsSync(rp)
            ? (JSON.parse(readFileSync(rp, 'utf8')).pairs_sha256 ?? null)
            : null;
          const got = typeof v.pairs_sha256 === 'string' ? v.pairs_sha256 : fromResult;
          const RULE5 = '§4.5-d a measurement is of the pairs that are on disk';
          if (got) {
            if (got !== want) {
              fail(id, RULE5,
                `${fw}: measured over pairs digesting to ${got.slice(0, 12)} and the pairs here digest to ${want.slice(0, 12)} — re-measure`);
            }
          } else {
            const when = Date.parse(v.measured_at_utc ?? '');
            let newest = 0;
            for (const rel of ['in-class.json', 'inequivalent.json']) {
              const pth = join(dir, 'pairs', rel);
              if (existsSync(pth)) newest = Math.max(newest, statSync(pth).mtimeMs);
            }
            if (!Number.isFinite(when)) {
              fail(id, RULE5, `${fw}: the block carries neither a digest of the pairs nor a time it was measured`);
            } else if (when < newest) {
              fail(id, RULE5, `${fw}: no digest anywhere, and the pairs are newer than the measurement — re-measure`);
            }
          }
        }


        // §4.1: "the absence of regressions is additionally measured" for
        // Modification, and §2.2 computes new_regressions[] against the
        // repository as handed over. A task of that type therefore has TWO
        // claims about its starting tree — that it builds, and which
        // assertions it already met — and both were sitting in the manifest
        // with nothing checking them. The population matters: a core set made
        // only of the feature would make the no-regressions verdict a claim
        // about nothing, and an assertion that THROWS on the starting tree
        // (typing into a field it has not got) looks the same as one that
        // fails.
        // §4.1: Migration is "Rewrite old-version API code to the current
        // version", and a rewrite of the API is not a change of behaviour —
        // so the STARTING TREE MEETS THE WHOLE CORE SET, and a task where it
        // does not is one whose migration is entangled with a repair. §5.2-T
        // reads whether the migration happened through the code
        // version-mixing rate, an instrument §12 fixes at Stage 3; what green
        // decides here is that other view, the migration success rate.
        // §4.1: Repair is "Given a repository with injected errors, repair it
        // to green (§4.4)". So the starting tree BUILDS — an error the
        // compiler catches is not a repair task, and §4.4 asks for errors an
        // agent has to localize — and it is NOT GREEN, because a starting
        // tree that met the whole core set would be a repair task with
        // nothing to repair. The two are opposite directions of the same
        // measurement, and neither was checked before.
        if (m.type === 'Repair') {
          if (v.start_builds !== true) {
            fail(id, '§4.4 the repository with injected errors still compiles', fw + ': start_builds is not true — an error the compiler catches is not one an agent has to localize');
          }
          const held = v.start_already_held ?? null;
          if (Array.isArray(held) && (m.core_assertions ?? []).every((a) => held.includes(a))) {
            fail(id, '§4.1 a repair task is handed a repository that is not green', fw + ': the starting tree already meets every core assertion, so there is nothing to repair');
          }
        }
        if (m.type === 'Migration') {
          if (v.start_builds !== true) {
            fail(id, '§9-4 the tree the task is handed over in builds', fw + ': start_builds is not true — the spec needs task.start_dir, and the tree needs to compile');
          }
          const held = v.start_already_held ?? null;
          if (Array.isArray(held)) {
            const short = (m.core_assertions ?? []).filter((a) => !held.includes(a));
            if (short.length) {
              fail(id, '§4.1 a migration does not change behaviour, so the starting tree meets the whole core set', fw + ': the starting tree does not meet ' + short.join('; '));
            }
          }
        }
        if (m.type === 'Modification') {
          if (v.start_builds !== true) {
            fail(id, '§9-4 the tree the task is handed over in builds', `${fw}: start_builds is not true — the spec needs task.start_dir, and the tree needs to compile`);
          }
          const claimed = m.regressions?.already_held ?? null;
          const held = v.start_already_held ?? null;
          if (!Array.isArray(claimed)) {
            fail(id, '§4.1 a Modification task says which assertions its starting tree already met', 'no regressions.already_held');
          } else if (Array.isArray(held)) {
            const over = claimed.filter((a) => !held.includes(a));
            const under = held.filter((a) => !claimed.includes(a));
            if (over.length) fail(id, '§4.1 the no-regressions population is the one that was measured', `${fw}: claimed as already held but not met by the starting tree: ${over.join('; ')}`);
            if (under.length) fail(id, '§4.1 the no-regressions population is the one that was measured', `${fw}: met by the starting tree but not claimed: ${under.join('; ')}`);
          }
        }
      }
    }
    if (!existsSync(p)) fail(id, '§4.5-d the equivalence pair set is held', 'no pairs.json');
    else {
      let pairs = null;
      try { pairs = JSON.parse(readFileSync(p, 'utf8')); }
      catch (e) { fail(id, '§4.5-d the pair set parses', e.message); }
      if (pairs) {
        const inClass = (pairs.equivalent_in_class ?? []).length;
        const outClass = (pairs.equivalent_out_of_class ?? []).length;
        const neq = (pairs.inequivalent ?? []).length;
        // §4.5-d: "The exact per-class count and the replenishment that
        // restores it are required ONLY WHILE THE OUT-OF-CLASS CLASS IS
        // SETTLED; in-class pairs keep theirs unconditionally."
        const notMeasurable = pairs.out_of_class_not_measurable;
        if (inClass !== PAIR_IN_CLASS) {
          fail(id, '§6.4 in-class pairs keep their count unconditionally', `${inClass} in-class, not ${PAIR_IN_CLASS}`);
        }
        // The same reading the partial declaration above gets: a pair is a
        // transformation of the reference or it is not a pair.
        inClassEditsApply(id, dir, pairs.equivalent_in_class);
        if (notMeasurable) {
          if (!notMeasurable.why || !notMeasurable.consequence) {
            fail(id, '§4.5-d a class declared not measurable states its ground and what follows', 'out_of_class_not_measurable lacks why or consequence');
          }
          if (outClass !== 0) {
            fail(id, '§4.5-d a class declared not measurable ships none of its pairs', `${outClass} out-of-class`);
          }
        } else if (outClass !== PAIR_OUT_CLASS) {
          fail(id, '§6.4 M_eq is 16, split evenly between the two classes', `${outClass} out-of-class`);
        }
        if (neq !== M_NEQ) fail(id, `§6.4 M_neq is ${M_NEQ}`, `${neq} inequivalent`);
      }
    }
  }

  found.push({ id, manifest: m });
}

// The core assertion counts, read by importing the sets rather than by counting
// lines: a set that does not import is a set nothing can run.
//
// And, since 0.8, what the set is NAMED BY. §2.2 has a submission the acceptance
// set could not be run against carry each of the task's REGISTERED assertions
// with passed:false, and tools/harness.mjs fills that report from task.json's
// core_assertions. So the register has to be the set the run grades: where it is
// not, a filled report carries test_ids no graded report of the same task
// carries, nothing joins the two, and new_regressions[] inherits the same ids.
//
// NOTHING COMPARED THEM BEFORE, because until 0.8 the register was never written
// into a trace — it was a list beside the set rather than a name for it. Four of
// the fifty-one had drifted, two of them by the kind of apostrophe (audit §213).
const REGISTER_RULE = "§2.2 the registered core assertions name the set the task grades";
for (const f of found.filter((x) => x.assertions)) {
  try {
    const mod = await import(pathToFileURL(f.assertions).href);
    const n = Array.isArray(mod.CORE) ? mod.CORE.length : null;
    if (n === null) fail(f.id, '§4.5-c the core set exports its assertions as CORE', 'no CORE array');
    else if (n < N_CORE_MIN) fail(f.id, `§6.4 n_core_min is ${N_CORE_MIN}`, `${n} assertions`);
    else f.coreCount = n;

    if (Array.isArray(mod.CORE)) {
      const m = found.find((x) => x.id === f.id && x.manifest)?.manifest;
      const reg = m?.core_assertions;
      if (!Array.isArray(reg) || reg.length === 0) {
        fail(f.id, REGISTER_RULE, 'the manifest registers no core_assertions, so a report the run could not fill has nothing to carry');
      } else {
        const graded = mod.CORE.map((a) => a.name);
        const regOnly = reg.filter((x) => !graded.includes(x));
        const gradedOnly = graded.filter((x) => !reg.includes(x));
        // The kind of apostrophe is the difference two of the four came apart
        // by, and it is invisible in a diff read at speed, so it is named.
        const flat = (s) => String(s).split('\u2019').join("'");
        const typographic = regOnly.length === gradedOnly.length
          && regOnly.map(flat).sort().join('|') === gradedOnly.map(flat).sort().join('|');
        for (const a of regOnly) {
          fail(f.id, REGISTER_RULE, `registered and not graded${typographic ? ' (the kind of apostrophe differs)' : ''}: ${JSON.stringify(a)}`);
        }
        for (const a of gradedOnly) {
          if (!typographic) fail(f.id, REGISTER_RULE, `graded and not registered: ${JSON.stringify(a)}`);
        }
      }
    }
  } catch (e) {
    fail(f.id, '§4.5-c the core set imports', String(e.message).slice(0, 120));
  }
}

// A CORE MOUNT READS THE SUBJECT'S COMPONENT IN EITHER EXPORT FORM (audit §221).
// No task's prompt states whether the component is a named or a default export,
// and every react, solid and angular mount imported it by name — 147 of 147 —
// so a subject who wrote `export default`, the form react's own documentation
// uses, failed every core assertion at once ("Element type is invalid … got:
// undefined") and fixed it at the next submission: a guess on every quantity
// that reads the first artifact, which vue and svelte, whose single-file
// components are default exports, never had to make (hole #24). A strict named
// import from the subject's tree is therefore refused, and the namespace read
// that replaced it must keep its fallback to the default export — the fallback
// is the whole fix, and a read that dropped it would pass the first half of
// this check and restore the guess. A namespace import of a library the task
// hands over is not the subject's component and is not read here.
const MOUNT_RULE = "§4.5-c a core mount reads the subject's component in either export form";
for (const id of [...new Set(found.map((x) => x.id))]) {
  const coreDir = coreDirOf(id);
  if (!coreDir || !existsSync(coreDir)) continue;
  for (const fw of readdirSync(coreDir).filter((d) => !d.includes('.'))) {
    const mount = ['mount.ts', 'mount.tsx'].map((n) => join(coreDir, fw, n)).find((p) => existsSync(p));
    if (!mount) continue;
    const src = readFileSync(mount, 'utf8');
    for (const line of src.split(/\r?\n/)) {
      const strict = line.match(/^import\s+(?:type\s+)?\{\s*([^}]*)\}\s*from\s*['"](\.\.\/src\/[^'"]+)['"]/);
      if (strict && !/^import\s+type\b/.test(line)) {
        fail(id, MOUNT_RULE, `${fw}: ${strict[2]} is imported by name alone (${strict[1].trim()}), and no prompt says which form the subject exports`);
      }
    }
    if (/import \* as subject from ['"]\.\.\/src\//.test(src) && !/\(subject as any\)\.default\b/.test(src)) {
      fail(id, MOUNT_RULE, `${fw}: the namespace read of the subject's module has no fallback to its default export`);
    }
    // The loader form of audit §259 reads a module through component(), and the
    // fallback to the default export has to live there instead.
    if (src.includes(PAGE_ROOT_MARK) && !/\?\? m\?\.default\b/.test(src)) {
      fail(id, MOUNT_RULE, `${fw}: the loader's component() has no fallback to the module's default export`);
    }
  }
}

// A CORE MOUNT READS THE PAGE FROM THE LISTED MODULE OR THE SCAFFOLD'S ROOT
// COMPONENT (audit §259). Where the starting repository does not hold the module a
// mount imports, the prompt names it only in the tree listing push-bundle appends,
// and the scaffold's root component is where a page also goes: Stage 5's sonnet
// half put it there on every first submission of react's and solid's
// t-saved-notes and on 182 of angular's 498 first submissions, and a core set that
// read the listed module alone failed every assertion at once. §4.5-c (0.9) asks
// the core set to accept every reading left open. Such a mount therefore loads
// both — the listed module and tools/lib/page-roots.mjs's root for its framework —
// and keeps the one whose mount shows the page's root, which every prompt of
// those tasks names; the excluded tasks are named with their reason.
const PAGE_RULE = "§4.5-c a core mount reads the page from the listed module or the scaffold's root component";
for (const id of [...new Set(found.map((x) => x.id))]) {
  const coreDir = coreDirOf(id);
  if (!coreDir || !existsSync(coreDir)) continue;
  for (const fw of readdirSync(coreDir).filter((d) => Object.hasOwn(PAGE_ROOTS, d))) {
    const mount = ['mount.ts', 'mount.tsx'].map((n) => join(coreDir, fw, n)).find((p) => existsSync(p));
    if (!mount) continue;
    const src = readFileSync(mount, 'utf8');
    // The module the mount reads the page from, in either form.
    const listedGlob = src.match(/^const LISTED = component\(await load\(import\.meta\.glob\('(\.\.\/src\/[^']+)'\)\)/m)?.[1];
    const listed = listedGlob
      ?? src.match(/^import \* as subject from '(\.\.\/src\/[^']+)';/m)?.[1]
      ?? src.match(/^import \w+ from '(\.\.\/src\/[^']+\.(?:vue|svelte))';/m)?.[1];
    if (!listed) continue;
    const rel = listed.replace(/^\.\.\//, '').replace(/\.\{[^}]+\}$/, '');
    const startBase = join(TASKS, id, 'start', fw, 'files');
    const held = existsSync(startBase) && ['', '.ts', '.tsx', '.js', '.jsx'].some((x) => existsSync(join(startBase, rel + x)));
    if (held) continue;
    if (PAGE_ROOT_EXCLUDED.has(id)) {
      if (src.includes(PAGE_ROOT_MARK)) fail(id, PAGE_RULE, `${fw}: excluded (${PAGE_ROOT_EXCLUDED.get(id)}), and its mount was rewritten anyway`);
      continue;
    }
    const root = PAGE_ROOTS[fw];
    const missing = [];
    if (!src.includes(PAGE_ROOT_MARK)) missing.push('the rewrite (its marker line)');
    if (!src.includes(`const ROOT = component(await load(import.meta.glob('${root.glob}')), ${root.name ? `'${root.name}'` : 'null'})`)) missing.push(`the root component ${root.glob}`);
    if (!src.includes(`const PAGE = '${PAGE_SELECTOR}'`)) missing.push(`the page's root ${PAGE_SELECTOR}`);
    if (!/if \(shows\(m\.host\)\) return m;/.test(src)) missing.push('the look for the page before a module is kept');
    if (!/for \(const Page of \[LISTED, ROOT\]\)/.test(src)) missing.push('the listed module first, then the root');
    if (missing.length) fail(id, PAGE_RULE, `${fw}: the starting repository does not hold ${rel}, and the mount lacks ${missing.join('; ')}`);
  }
  // The page's root is what every prompt of the task names; the rule reads it there.
  const rewritten = readdirSync(coreDir).some((fw) => ['mount.ts', 'mount.tsx'].some((n) => {
    const p = join(coreDir, fw, n);
    return existsSync(p) && readFileSync(p, 'utf8').includes(PAGE_ROOT_MARK);
  }));
  if (rewritten) {
    const prompts = [];
    for (const [name, path] of variantFiles(id)) prompts.push([name, path]);
    for (const fw of Object.keys(PAGE_ROOTS)) {
      for (const where of ['start', 'reference']) {
        const t = join(TASKS, id, where, fw, 'files', 'TASK.md');
        if (existsSync(t)) { prompts.push([`${where}/${fw}/files/TASK.md`, t]); break; }
      }
    }
    for (const [name, p] of prompts) {
      if (!readFileSync(p, 'utf8').includes(PAGE_SELECTOR.slice(1, -1))) fail(id, PAGE_RULE, `${name} does not name the page's root ${PAGE_SELECTOR}, which the mount looks for`);
    }
  }
}

// A FILE A PROMPT NAMES IS IN THE TREE THE TASK HANDS OVER (audit §224).
// §4.5-c's Derivability asks every core assertion to follow from the visible
// task specification, and a prompt that names a file the subject is not given
// moves part of that specification into a file nobody can read. Three
// Generation tasks and a selected trap named `src/lib/...` as already in the
// tree, their core sets read what it holds — t-reload-key's wants rows only its
// service answers with — and the run was handed the bare scaffold. The tree a
// task hands over is the scaffold, the files its manifest's `given` lays from
// the framework's reference edition, its starting tree where it has one, and
// for a Comprehension task the reference itself. Checked for the frameworks the
// harness can run the task at — the ones with a pair spec — since a prompt is
// read in a run; the pair specs are the repository's, not --tasks's.
const GIVEN_RULE = '§4.5-c a file the prompt names is in the tree the task hands over';
const START_RULE = '§9-4 the starting tree a task ships is the tree its run is handed';
for (const id of [...new Set(found.map((x) => x.id))]) {
  const m = found.find((x) => x.id === id && x.manifest)?.manifest;
  const vdir = join(TASKS, id, 'variants');
  if (!m || !existsSync(vdir)) continue;
  const named = new Set();
  for (const [, p] of variantFiles(id)) {
    for (const hit of readFileSync(p, 'utf8').matchAll(/`(src\/[^`\s]+\.[A-Za-z]+)`/g)) named.add(hit[1]);
  }
  const given = Array.isArray(m.given) ? m.given : [];
  for (const fw of frameworks) {
    const specPath = join(ROOT, 'tools', 'pair-specs', `${fw}.${id}.json`);
    if (!existsSync(specPath)) continue;
    const spec = JSON.parse(readFileSync(specPath, 'utf8'));
    const ref = join(TASKS, id, 'reference', fw, 'files');
    const start = spec.task?.start_dir ? join(TASKS, id, 'start', fw, 'files') : null;
    // The starting tree a task ships is the one its run is handed. §201 made
    // the trap tasks' pair specs from their gate specs with the trap block
    // removed, and t-remove-while-loading's start_dir was in that block: the
    // L4 trap's every run got the bare scaffold under a prompt describing the
    // tree it did not get.
    if (start === null && existsSync(join(TASKS, id, 'start', fw, 'files'))) {
      fail(id, START_RULE, `${fw}: the task ships start/${fw}/files and the pair spec the harness reads does not hand it over`);
    }
    for (const p of given) {
      if (!existsSync(join(ref, p))) fail(id, GIVEN_RULE, `${fw}: given names ${p}, and the reference edition it is laid from does not carry it`);
    }
    const handed = (p) => (given.includes(p) && existsSync(join(ref, p)))
      || (start !== null && existsSync(join(start, p)))
      || (m.type === 'Comprehension' && existsSync(join(ref, p)));
    for (const p of named) {
      if (!handed(p)) fail(id, GIVEN_RULE, `${fw}: a variant names ${p}, and the tree the task hands over does not hold it`);
    }
  }
}

// A VALUE THE CORE SET FIXES IS IN THE TREE THE TASK HANDS OVER, OR IN THE
// PROMPT (audit §227). t-due-dates's prompt says "the day the page treats as
// today is fixed in `src/lib/plan.ts`", its core set holds `const TODAY =
// '2026-03-15'` and passes only for a today between two of its dates, and every
// edition's starting `plan.ts` carried no such day: only the reference defined
// it. The file the prompt names was handed over — §224's rule saw nothing — and
// what it promised to hold was not. A subject told only green or not searched a
// hidden date range on its submissions: every t-due-dates run of every model and
// framework, 0.7's and 0.8's pilots and p17, failed that one assertion at every
// submission, and the two green runs found the range on their ninth and tenth.
//
// What is read: a module-level `const NAME = <literal>` in the core set whose
// name the framework's reference edition exports with the same literal. That is
// a value the subject's tree has to agree with the oracle on, so it must reach
// the subject: laid by `given`, carried by the starting tree at the file where
// the reference defines it, handed over whole to a Comprehension task, or stated
// by every variant. A constant the reference does not export — a core set's own
// settle and step timings — is the harness's and is not read.
const FIXED_RULE = '§4.5-c a value the core set fixes, which the reference defines, reaches the subject';
const filesBelow = (root, sub = '') => {
  const here = sub ? join(root, sub) : root;
  if (!existsSync(here)) return [];
  return readdirSync(here, { withFileTypes: true }).flatMap((e) => {
    const rel = sub ? `${sub}/${e.name}` : e.name;
    if (e.isDirectory()) return e.name === 'node_modules' ? [] : filesBelow(root, rel);
    return e.isFile() ? [rel] : [];
  });
};
for (const id of [...new Set(found.map((x) => x.id))]) {
  const m = found.find((x) => x.id === id && x.manifest)?.manifest;
  const corePath = coreDirOf(id) ? join(coreDirOf(id), 'assertions.mjs') : null;
  if (!m || !corePath || !existsSync(corePath)) continue;
  const fixed = [...readFileSync(corePath, 'utf8').matchAll(/^const ([A-Z][A-Z0-9_]*) = ('[^'\r\n]*'|"[^"\r\n]*"|-?\d[\d_.]*);/gm)]
    .map((h) => ({ name: h[1], lit: h[2] }));
  if (!fixed.length) continue;
  const variants = variantFiles(id).map(([, p]) => readFileSync(p, 'utf8'));
  const given = Array.isArray(m.given) ? m.given : [];
  for (const fw of frameworks) {
    const specPath = join(ROOT, 'tools', 'pair-specs', `${fw}.${id}.json`);
    if (!existsSync(specPath)) continue;
    const spec = JSON.parse(readFileSync(specPath, 'utf8'));
    const ref = join(TASKS, id, 'reference', fw, 'files');
    const start = spec.task?.start_dir ? join(TASKS, id, 'start', fw, 'files') : null;
    for (const { name, lit } of fixed) {
      const decl = new RegExp(`^export const ${name} = ${lit.replace(/[.*+?^${}()|[\]\\]/g, (c) => '\\' + c)};`, 'm');
      const where = filesBelow(ref).filter((p) => decl.test(readFileSync(join(ref, p), 'utf8')));
      if (!where.length) continue;
      const bare = lit.replace(/^['"]|['"]$/g, '');
      if (variants.length && variants.every((v) => hasWord(v, bare))) continue;
      const reaches = m.type === 'Comprehension'
        || where.some((p) => given.includes(p)
          || (start !== null && existsSync(join(start, p)) && decl.test(readFileSync(join(start, p), 'utf8'))));
      if (!reaches) {
        fail(id, FIXED_RULE, `${fw}: core/assertions.mjs fixes ${name} = ${lit}, the reference defines it in ${where.join(', ')}, and neither the tree the task hands over nor every variant carries it`);
      }
    }
  }
}

// A MARK THE PROMPT PUTS ON AN ELEMENT IS READ ON THAT ELEMENT (audit §228).
// t-due-dates's variants say a past row "carries `[data-overdue]`" and that it
// "appears on a row"; its core set read the mark with `r.querySelector`, which
// searches below the row and never the row itself, so a subject that did what
// the sentence most plainly says failed the assertion — every t-due-dates run of
// every model, at every submission (audit §227). Where a variant says an
// element carries a mark or that the mark appears on it, every presence read of
// that mark below an element (`x.querySelector('[data-…]') !== null`) also reads
// it on the element (`x.matches('[data-…]')`). A mark the prompt places inside
// the element — "its line of detail at", or listed among what a row holds — is
// not read here: there the descendant is what the sentence says.
const MARK_RULE = '§4.5-c a mark the prompt puts on an element is read on that element as well as below it';
for (const id of [...new Set(found.map((x) => x.id))]) {
  const vdir = join(TASKS, id, 'variants');
  const corePath = coreDirOf(id) ? join(coreDirOf(id), 'assertions.mjs') : null;
  if (!existsSync(vdir) || !corePath || !existsSync(corePath)) continue;
  const marks = new Set();
  for (const [, p] of variantFiles(id)) {
    const text = readFileSync(p, 'utf8');
    for (const h of text.matchAll(/carr(?:y|ies) `\[(data-[a-z0-9-]+)\]`/g)) marks.add(h[1]);
    for (const h of text.matchAll(/`\[(data-[a-z0-9-]+)\]` appears on\b/g)) marks.add(h[1]);
  }
  if (!marks.size) continue;
  const core = readFileSync(corePath, 'utf8');
  for (const mark of marks) {
    for (const h of core.matchAll(new RegExp(`([A-Za-z_$][\\w$]*)\\.querySelector\\('\\[${mark}\\]'\\) !== null`, 'g'))) {
      if (!core.includes(`${h[1]}.matches('[${mark}]')`)) {
        fail(id, MARK_RULE, `a variant puts [${mark}] on the element, and core/assertions.mjs reads it only below ${h[1]} (${h[0]})`);
      }
    }
  }
}

// A CORE RUNNER RESOLVES THE ALIAS THE FRAMEWORK'S SCAFFOLD DEFINES (audit
// §225). The frozen vue scaffold maps '@' to src/ in its own vite.config.ts and
// SvelteKit maps '$lib' to src/lib/, and both frameworks teach a component to
// import its module through them. A submission that does builds clean, and
// until §225 every vue and svelte core runner — a standalone vitest config that
// loads the framework's plugin and nothing of the project's — failed to
// resolve the import and so failed every core assertion: at slice_model, the
// whole-first-submission failures p14 and p15 saw at vue and svelte alone. A
// config that mounts nothing (a Comprehension task's) resolves nothing and is
// not read here.
const ALIAS_RULE = "§4.5-c a core runner resolves the alias the framework's frozen scaffold defines";
const ALIASES = {
  vue: "'@': fileURLToPath(new URL('../src', import.meta.url))",
  svelte: "$lib: fileURLToPath(new URL('../src/lib', import.meta.url))",
};
for (const id of [...new Set(found.map((x) => x.id))]) {
  for (const [fw, alias] of Object.entries(ALIASES)) {
    if (!coreDirOf(id)) continue;
    const dir = join(coreDirOf(id), fw);
    if (!existsSync(join(dir, 'mount.ts')) || !existsSync(join(dir, 'vitest.config.ts'))) continue;
    if (!readFileSync(join(dir, 'vitest.config.ts'), 'utf8').includes(alias)) {
      fail(id, ALIAS_RULE, `${fw}: core/${fw}/vitest.config.ts does not resolve ${alias.split(':')[0]}, which the frozen ${fw} scaffold defines`);
    }
  }
}

// THE ANGULAR CORE RUNNER COMPILES WHAT ng build COMPILES (audit §332). It is one
// text for every task that mounts a page, and the text runs Angular's own transform
// before the JIT compiler; until §332 none did, and a component with a signal input()
// or an injected constructor parameter built and failed every assertion that reached
// it — three correct first submissions of 1.0. tools/test-core-runners.mjs runs the
// text; this holds each copy to it. A task with radio buttons carries the setup that
// keeps :checked true in happy-dom, at every framework, and its runner names it.
const JIT_RULE = '§4.5-c the angular core runner compiles the forms ng build compiles';
const RADIO_RULE = '§4.5-c a task with radio buttons is graded where :checked names the button that is checked';
for (const id of [...new Set(found.map((x) => x.id))]) {
  const core = coreDirOf(id);
  if (!core) continue;
  const radios = offersRadios(join(TASKS, id));
  for (const fw of ['react', 'vue', 'svelte', 'solid', 'angular']) {
    const dir = join(core, fw);
    const config = join(dir, 'vitest.config.ts');
    if (!existsSync(join(dir, 'mount.ts')) || !existsSync(config)) continue;
    const text = readFileSync(config, 'utf8');
    if (fw === 'angular' && !isAngularCoreConfig(text)) fail(id, JIT_RULE, 'core/angular/vitest.config.ts is not the text of tools/lib/angular-core-config.mjs — tools/core-runner-files.mjs writes it');
    if (!radios) continue;
    const setup = join(dir, 'setup.ts');
    if (!existsSync(setup) || !readFileSync(setup, 'utf8').split('\r\n').join('\n').includes(RADIO_SETUP) || !text.includes("setupFiles: ['./__core__/setup.ts']")) {
      fail(id, RADIO_RULE, `${fw}: core/${fw}/setup.ts does not carry tools/lib/radio-setup.mjs, or the runner does not name it — tools/core-runner-files.mjs writes both`);
    }
  }
}

// ---- report ----------------------------------------------------------------
const manifests = found.filter((x) => x.manifest).map((x) => x.manifest);
const selected = manifests.filter((m) => m.selected);

// T_max bounds the trap tasks ONE framework runs (§6.4, §4.1's selection is per
// framework). Until 1.1 every framework drew the same four placements, so the
// count of selected manifests was each framework's count. Once a placement with
// no gold document leaves a framework's pool (audit §297, §304), frameworks draw
// different placements, and a manifest's `selected` says the task is placed for
// at least one of them: the union can exceed T_max while no framework does. So
// with the selection present the count is each framework's, of the selected trap
// manifests at its placements; without it, the manifests' count as before.
const selectedTrapManifests = selected.filter((m) => m.type === 'Trap');
const trapCounts = trapSelection
  ? Object.entries(trapSelection.by_framework ?? {}).map(([fw, r]) => {
      const placed = new Set((r.selection ?? []).map((x) => x.norm + '@' + x.level));
      return [fw, selectedTrapManifests.filter((m) => placed.has(m.targets_norm + '@' + m.level)).length];
    })
  : [['every framework', selectedTrapManifests.length]];
for (const [fw, n] of trapCounts) {
  if (n > T_MAX) problems.push(`the selection: §6.4 T_max is ${T_MAX} — ${n} trap tasks are selected for ${fw}`);
}

const w = Math.max(...manifests.map((m) => m.id.length), 4);
for (const m of manifests) {
  const core = found.find((x) => x.id === m.id && x.coreCount);
  const state = DELIVERABLES.map((d) => {
    const s = m.ships?.[d]?.state;
    return d + (s === 'shipped' ? '+' : s === 'exempt' ? '~' : s === 'deferred' ? '>' : '-');
  }).join(' ');
  console.log(
    `  ${m.id.padEnd(w)}  ${String(m.type).padEnd(13)} ${m.level}  ${m.selected ? 'selected' : 'authored'}  ${state}` +
    `${core ? `   core: ${core.coreCount}` : ''}${m.targets_norm ? `   targets ${m.targets_norm}${m._in_the_selection === null ? '' : m._in_the_selection ? ' (in the selection)' : ' (pool only)'}` : ''}`,
  );
}

if (!trapLevels) {
  console.log('\n  no catalog/trap-levels.json — §4.1 places a trap task at the levels the norm-intrinsic level data admits, and that data is not here to place against');
} else if (!trapSelection) {
  console.log('\n  no catalog/trap-selection.json — the level data stands but nothing has been selected over it');
}
console.log(`\n  (+ shipped, ~ exempt under §4.5, > authored by a later stage under §12, - outstanding at stage ${STAGE})`);

const byCell = new Map();
for (const m of selected) byCell.set(`${m.type}|${m.level}`, (byCell.get(`${m.type}|${m.level}`) ?? 0) + 1);
let cellsCovered = 0;
const gaps = [];
for (const c of CELLS) {
  const have = byCell.get(`${c.type}|${c.level}`) ?? 0;
  if (have > 0) cellsCovered++;
  if (have < c.wanted) gaps.push(`${c.type} x ${c.level} (${have} of ${c.wanted})`);
}

console.log(
  `\n§4.1 selects ${CELLS.length} cells and ${TASKS_WANTED} tasks. ` +
  `The version holds ${manifests.length} authored task(s), of which ${selected.length} are selected, covering ${cellsCovered} cell(s).`,
);
if (trapSelection) {
  const nonTrap = selected.length - selectedTrapManifests.length;
  console.log(`  per framework: ${trapCounts.map(([fw, n]) => `${fw} ${nonTrap + n}`).join(', ')} (${nonTrap} non-trap tasks and the trap tasks at that framework's placements; a selected trap task is placed for at least one framework)`);
}
if (gaps.length) {
  console.log(`cells not yet filled by a selected task: ${gaps.length}`);
  for (const g of gaps) console.log(`  ${g}`);
}

// §12's Stage 2 row asks for a trap task at EVERY admitted placement, "so that
// Stage 4 selects rather than authors", and calls itself the exhaustiveness
// claim §5.2-I is read against. The count that matters is therefore placements
// covered, not trap tasks written.
if (admits) {
  const authored = new Set(
    manifests.filter((m) => m.type === 'Trap' && m.targets_norm).map((m) => m.targets_norm + '@' + m.level),
  );
  const all = Object.entries(admits).flatMap(([norm, levels]) => levels.map((l) => norm + '@' + l));
  const removed = new Set(
    Object.values(trapLevels.removed_placements?.by_framework ?? {}).flat().map((r) => r.norm + '@' + r.level),
  );
  const due = all.filter((x) => !removed.has(x));
  const covered = due.filter((x) => authored.has(x));
  console.log(
    `\n§12 Stage 2 asks for a trap task at every admitted placement: ${covered.length} of ${due.length} authored` +
    (removed.size ? `  (${removed.size} removed by §4.5-c's floor)` : ''),
  );
  const strays = [...authored].filter((x) => !due.includes(x));
  for (const x of strays) console.log(`  authored at a placement that is not admitted or was removed: ${x}`);
}

// §4.1's selection names the placements the trap row actually runs. A selected
// placement with no task is a cell the version cannot fill, and it is a
// different quantity from the authored pool: the pool is §12's exhaustiveness
// claim, this is what the measurement needs.
if (selectedPlacements) {
  const authored = new Set(
    manifests.filter((m) => m.type === 'Trap' && m.targets_norm).map((m) => m.targets_norm + '@' + m.level),
  );
  const want = [...selectedPlacements].sort();
  const have = want.filter((x) => authored.has(x));
  console.log(`
§4.1's trap selection: ${have.length} of ${want.length} selected placement(s) have a task.`);
  for (const x of want) console.log(`  ${authored.has(x) ? '+' : '-'} ${x}`);
}

// §4.5-d states a check between two registered values rather than on any
// version's data: "where a registration of M_eq and pair_holdout leaves the
// per-class held-out count non-integral, the pair set cannot be built as this
// paragraph requires and neither value is usable until one of them is
// re-registered". Nothing here was running it.
for (const [name, count] of [['in-class', PAIR_IN_CLASS], ['out-of-class', PAIR_OUT_CLASS], ['inequivalent', M_NEQ]]) {
  if (count % PAIR_HOLDOUT_DENOM !== 0) {
    problems.push(
      `the registry: §4.5-d requires each class to split at pair_holdout; ${name} is ${count} and 1/${PAIR_HOLDOUT_DENOM} of it is not a whole number`,
    );
  }
}

// §4.5-d's declared pool size, checked against the matrix it is derived from
// rather than restated. §4.5-d says the count "moves with any change to §4.1's
// matrix on either side of the subtraction", so this is the check that notices.
if (PAIR_POOL_DERIVED !== PAIR_POOL_DECLARED) {
  problems.push(
    `the selection: §4.5-d declares a pair pool of ${PAIR_POOL_DECLARED} framework-independent code-producing tasks; ` +
    `§4.1's matrix less the trap and Comprehension rows gives ${PAIR_POOL_DERIVED}`,
  );
}

// §4.5-d: "Below two tasks the conformance verdict cannot be taken, and the
// out-of-class branch above applies in the same words: the class is declared
// not measurable for the version and D is demoted for every framework by
// §5.2-D's instrument branch." A version in that state is not one whose pair
// sets are unfinished — it is one whose D axis has a registered consequence
// waiting on it, and it should read that way.
{
  const inPool = manifests.filter((m) => !PAIR_POOL_EXCLUDED.has(m.type));
  const shipping = inPool.filter((m) => m.ships?.d?.state === 'shipped');
  console.log(
    `\n§4.5-d's pair pool: ${PAIR_POOL_DECLARED} framework-independent code-producing tasks when §4.1's matrix is filled; ` +
    `${inPool.length} authored here, ${shipping.length} shipping a pair set.`,
  );
  const perTask = PAIR_IN_CLASS + PAIR_OUT_CLASS + M_NEQ;
  console.log(
    `  §10 prices the block: ${perTask} pairs per task, ${PAIR_POOL_DECLARED} × ${perTask} = ${PAIR_POOL_DECLARED * perTask} per framework at the declared pool size,\n` +
    `  and a pair set exists per framework × task (§4.5-d), so ${PAIR_POOL_DECLARED * perTask * frameworks.length} across this panel.\n` +
    `  Of those, ${PAIR_OUT_CLASS * PAIR_POOL_DECLARED * frameworks.length} are out-of-class — idiomatic alternative solutions from independent authors — with a candidate floor of\n` +
    `  ${OUT_CLASS_CANDIDATE_FLOOR} per task (§6.4) beyond which replenishment has nothing to draw on. §10 states this block is larger than the run cost.\n` +
    `  Authored here: ${inPool.length * perTask * frameworks.length === 0 ? 0 : shipping.length * perTask * frameworks.length} of ${inPool.length * perTask * frameworks.length} the tasks in this pool would need.`,
  );
  if (shipping.length < 2) {
    console.log(
      '  Below two tasks the conformance verdict cannot be taken (§4.5-d): the out-of-class class is declared\n' +
      "  not measurable for the version and D is demoted for every framework by §5.2-D's instrument branch.\n" +
      '  This is a registered state and not a shortfall. What the branch counts is tasks SHIPPING a pair set,\n' +
      `  not tasks authored.` +
      (inPool.length >= 2
        ? '\n  Two are in the pool now, so authoring both pair sets would lift this branch — though not the\n' +
          '  demotion, which follows from the out-of-class class being unvalidated and is independent of the pool.'
        : '\n  Fewer than two are in the pool, so no amount of pair authoring lifts it yet.'),
    );
  }
}

const outstanding = manifests.flatMap((m) =>
  DELIVERABLES.filter((d) => m.ships?.[d]?.state === 'outstanding').map((d) => `${m.id} (${d}): ${m.ships[d].why}`),
);
if (outstanding.length) {
  console.log(`\ndeliverables outstanding at stage ${STAGE} on the tasks that exist: ${outstanding.length}`);
  for (const o of outstanding) console.log(`  ${o}`);
}

const deferred = manifests.flatMap((m) =>
  DELIVERABLES
    .filter((d) => m.ships?.[d]?.state === 'deferred')
    .map((d) => `${m.id} (${d}): §12 fixes it at stage ${m.ships[d].stage}`),
);
if (deferred.length) {
  console.log(`\ndeliverables a later stage authors, which are not debts of this one: ${deferred.length}`);
  for (const o of deferred) console.log(`  ${o}`);
}

if (unreadWithheld.size) {
  console.log(`\nwithheld files not read, AOI_WITHHELD_ROOT naming no private repository: ${unreadWithheld.size} — the rules that read a variant or an answer did not read them`);
  for (const f of [...unreadWithheld].sort()) console.log(`  ${f}`);
}

if (problems.length) {
  console.log(`\nFAIL  ${problems.length} problem(s)`);
  for (const p of problems) console.log(`  ${p}`);
  process.exit(1);
}
console.log('\nOK   every manifest agrees with the tree');
process.exit(0);
