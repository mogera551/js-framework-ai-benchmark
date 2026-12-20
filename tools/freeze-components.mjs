#!/usr/bin/env node
// Freeze the tasks, the calibration registry and the harness group of a
// version: components §2.1 stamps per run and nothing here held as an object.
//
//   node tools/freeze-components.mjs [--version 0.9] [--supersede <stem>@<digest>]
//                                    [--supersede-stamped <stem>@<digest>]
//
// WHY (audit §252). §7.2's version stamp is read out of each run's `components`
// fields (§2.1), and the harness wrote three of them as literals — `tasks` as
// '0.6', `weights` and `registry` as 'none'. §248 froze the weights and the
// exclusion set; this freezes the other two, so a run of the version can name
// what it ran under:
//
//   catalog/tasks-<v>.json     §2.1: "tasks covers every §4.5 deliverable —
//                              including the harness-held core acceptance set
//                              … — together with the norm-intrinsic trap level
//                              data and the trap selection it feeds". Each task
//                              directory's digest (every file under tasks/<id>/,
//                              CRLF read as LF), and the catalogue files the
//                              group holds besides: the trap level data, the
//                              trap selection, and the gold document sets
//                              (§4.5-f is a §4.5 deliverable).
//   catalog/registry-<v>.json  §2.1: "registry covers §6.4 in full". §6.4 lives
//                              in the specification, so the object is the digest
//                              of §6.4's text in that version's specification,
//                              with what Stage 4 settled the rows it left to it
//                              to and the readings the user decided where the
//                              text left a state open. What Stage 5 sets (B's
//                              knots, F's slope) is named as pending: a registry
//                              that carries them is a new object, and a run's
//                              stamp names the one it ran under.
//
//   catalog/harness-<v>.json   §2.1: "harness covers the submission protocol,
//                              the request configuration §9-4 freezes with the
//                              harness itself (0.9) and the run allocation of
//                              §10-1" (audit §254). The harness's own digest —
//                              the request configuration is its REQUESTS table —
//                              the digests of the modules it imports that decide
//                              what a run is handed, every pair spec's, and the
//                              cells §10-1's rule yields over the tasks object's
//                              matrix with their seeds at both allocations.
//
// The registry also carries ladder/steps.json since §254: §2.1 has the group
// cover "§6.4 in full and therefore the transfer functions and the hint-ladder
// parameters", and the steps are not in §6.4's text.
//
// The identities are tools/lib/frozen-digest.mjs's tasksIdentity,
// registryIdentity and harnessIdentity. A FROZEN OBJECT IS NOT REWRITTEN: where
// the file exists the identity is recomputed, the same one leaves it, a
// different one is refused — unless --supersede names the object at the digest
// it holds AND no paid run on the ledger since its freeze stamped it, the one
// case where replacing it splits nothing. The new object records what it
// supersedes and why.
//
// AN OBJECT PAID RUNS STAMPED IS REPLACED ONLY WHERE THOSE RUNS ARE OUT OF EVERY
// RELEASE (audit §259). The guard above exists so that no measurement is split
// across two objects. Stage 5's sonnet half stamped tasks@0c78198734bbe449 and
// was then withdrawn whole — the user decided at audit §258 not to publish it and
// to re-run under fixed tasks — so replacing the object splits nothing that is
// published. --supersede-stamped <stem>@<digest> names such an object, and is
// refused unless STAMPED_DISPOSITION below records, for that object, which runs
// stamped it and the decision that keeps them out; the new object carries the
// count and the disposition, and scoring's admission refuses a run whose stamp
// names an object the catalogue no longer holds, so the two sets cannot meet.

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, isAbsolute } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { frozenDigest, tasksIdentity, registryIdentity, weightsIdentity, harnessIdentity, treeDigest, fileSha, registrySection } from './lib/frozen-digest.mjs';
import { harnessSelf, moduleDigests, pairSpecDigests, HARNESS_MODULES } from './lib/stamps.mjs';
import { allocationCells, heldOutCells, runsPerPoint, PER_POINT_BY_RULE } from './lib/allocation.mjs';
import { selectionFile, matrixByFramework, matrixUnion, FRAMEWORKS } from './lib/matrix.mjs';
import { parser } from './judge.mjs';
import { SCORING_READINGS } from './score/lib/readings.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--version', '--supersede', '--supersede-stamped'], multiple: ['--supersede', '--supersede-stamped'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};
const refuse = (why) => { console.error(`NOT FROZEN: ${why}`); process.exit(2); };
const VERSION = flag('--version', '0.9');
// §10-1's rule the version's allocation is taken under (tools/lib/allocation.mjs):
// 0.9's for 0.9, 1.1's — a framework's own matrix, P's cells at the
// recommendation, the held-out cells beside — for every version after it.
const RULE = VERSION === '0.9' ? '0.9' : '1.1';
const SUPERSEDE = args.filter((a, i) => i > 0 && args[i - 1] === '--supersede');
const SUPERSEDE_STAMPED = args.filter((a, i) => i > 0 && args[i - 1] === '--supersede-stamped');
/** Per object: the paid runs that stamped it and the decision that keeps them out of every release. */
const STAMPED_DISPOSITION = {
  'tasks@0c78198734bbe449': {
    runs: "Stage 5's sonnet-5-5 half, pilot s5, 2026-12-04 to 2026-12-06: 2,758 runs, moved at audit §259 from traces/runs/stage5-0.9-claude-sonnet-5-5/ to traces/runs/stage5-0.9-claude-sonnet-5-5-withdrawn-258/ (their kept submissions to traces/runs/stage5-0.9-artifacts/claude-sonnet-5-5-withdrawn-258/) so that the re-run writes its own; the ledger's entries name the old paths",
    decision: 'not published: the core sets read the page from a module the prompt names only in its tree listing, which failed every first submission of react\'s and solid\'s t-saved-notes and 182 of angular\'s 498, and the user chose to fix the tasks and re-run the half whole (audit §258)',
  },
};
const readJson = (rel) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
const need = (rel) => { if (!existsSync(join(ROOT, rel))) refuse(`${rel} does not exist`); return rel; };

// ---- the tasks ---------------------------------------------------------------------
const tasksDir = join(ROOT, 'tasks');
const ids = readdirSync(tasksDir).filter((id) => existsSync(join(tasksDir, id, 'task.json'))).sort();
const strays = readdirSync(tasksDir).filter((id) => !ids.includes(id));
if (strays.length) refuse(`tasks/ holds entries that are not tasks: ${strays.join(', ')}`);
const tasks = {};
for (const id of ids) {
  const m = JSON.parse(readFileSync(join(tasksDir, id, 'task.json'), 'utf8'));
  const t = treeDigest(join(tasksDir, id));
  tasks[id] = { type: m.type ?? null, level: m.level ?? null, ...(m.selected === true ? { selected: true } : {}), files: t.files, digest: t.digest };
}
const SELECTION = selectionFile(VERSION);
const GROUP_FILES = ['catalog/trap-levels.json', SELECTION, 'corpus/gold-sets.json'];
const files = Object.fromEntries(GROUP_FILES.map((p) => [need(p), { sha256: fileSha(join(ROOT, p)) }]));
const manifestOf = (id) => JSON.parse(readFileSync(join(tasksDir, id, 'task.json'), 'utf8'));
// THE MATRIX (audit §320). 0.9's selection placed the same trap tasks at every
// framework, and one list was every framework's matrix. From 1.1 the selection is
// per framework (§304), so each framework's matrix is the selected non-trap tasks
// and the trap tasks at its placements (tools/lib/matrix.mjs), and matrix_tasks is
// their union, the tasks a run of the version can name.
let byFramework = null;
if (RULE !== '0.9') {
  try { byFramework = matrixByFramework({ ids, manifestOf, selection: readJson(SELECTION), frameworks: FRAMEWORKS }); } catch (e) { refuse(`the matrix per framework: ${e.message}`); }
}
const matrix = byFramework ? matrixUnion(ids, byFramework) : ids.filter((id) => tasks[id].type && (tasks[id].type !== 'Trap' || tasks[id].selected));
const matrixOf = (fw) => (byFramework ? byFramework[fw] : matrix);
const tasksFile = {
  _what: `The tasks of ${VERSION}, frozen as one object for the stamp's tasks field (§2.1, §7.2): every task directory's digest and the catalogue files §2.1 puts in the group. tasks@v is the digest of its identity (tools/lib/frozen-digest.mjs). A run stamps tasks@v where its own task directory still hashes to the digest frozen here, and says it does not where it does not (tools/harness.mjs).`,
  version: VERSION,
  grouping: "§2.1: tasks covers every §4.5 deliverable — including the harness-held core acceptance set, which lives with the harness but versions with the task it grades — together with the norm-intrinsic trap level data and the trap selection it feeds",
  digest_rule: 'a task directory\'s digest is sha256 over one line per file, "<path relative to tasks/<id>> <sha256>", sorted; each file is read as UTF-8 with CRLF taken as LF unless it holds a NUL byte',
  counts: { tasks: ids.length, files: Object.values(tasks).reduce((a, t) => a + t.files, 0) },
  matrix_tasks: matrix,
  ...(byFramework ? { matrix_by_framework: byFramework } : {}),
  matrix_note: byFramework
    ? `each framework runs §4.1's matrix: the selected non-trap tasks and the trap tasks ${SELECTION} places for it (tools/lib/matrix.mjs); matrix_tasks is their union. The other authored trap tasks are frozen with them because the selection is a function of the pool`
    : "the version runs §4.1's matrix: the non-trap tasks and the trap tasks the selection places; the other authored trap tasks are frozen with it because the selection is a function of the pool (catalog/trap-selection.json says it is not final until authoring settles removals)",
  tasks,
  files,
};
tasksFile.digest = frozenDigest(tasksIdentity(tasksFile));

// ---- the registry --------------------------------------------------------------------
const specRel = need(`docs/AOI-spec-${VERSION}.md`);
const section = registrySection(readFileSync(join(ROOT, specRel), 'utf8'));
if (!section) refuse(`${specRel} has no §6.4`);
const stage4 = readJson(need(`corpus/stage-4-${VERSION}.json`));
if (stage4.verdict?.closed !== true) refuse(`corpus/stage-4-${VERSION}.json does not record Stage 4 as closed, and the registry carries what Stage 4 settled`);
const knobs = readJson(need(`corpus/knob-calibration-${VERSION}-stage4.json`));
const runLimit = readJson(need(`corpus/run-limit-${VERSION}-stage4.json`));
const slice = readJson(need(`corpus/slice-${VERSION}.json`));
const weights = readJson(need(`catalog/weights-${VERSION}.json`));
const sat = readJson(need(`corpus/saturation-${VERSION}.json`));
if (frozenDigest(weightsIdentity(weights)) !== weights.digest) refuse(`catalog/weights-${VERSION}.json does not hash to its digest`);
const sha = (rel) => createHash('sha256').update(readFileSync(join(ROOT, rel), 'utf8').split('\r\n').join('\n')).digest('hex');
const k = slice.settled_knots ?? {};
const registryFile = {
  _what: `The calibration registry of ${VERSION} (§6.4), frozen as one object for the stamp's registry field (§2.1, §7.2). §6.4 lives in the specification, so the object is the digest of §6.4's text there, with what Stage 4 settled the rows it left to that stage to and the readings the user decided where the text left a state open. registry@v is the digest of its identity (tools/lib/frozen-digest.mjs). What Stage 5 sets is named under pending: a registry carrying it is a new object, and a run's stamp names the one it ran under.`,
  version: VERSION,
  spec: { path: specRel, section: '§6.4', digest: createHash('sha256').update(section).digest('hex'), characters: section.length },
  ladder: { path: need('ladder/steps.json'), sha256: fileSha(join(ROOT, 'ladder', 'steps.json')), why: "§2.1: registry covers §6.4 in full and therefore the transfer functions and the hint-ladder parameters — the steps are authored in this file, not in §6.4's text, and N_stall and N_idle are settled below (audit §254)" },
  settled: {
    n_sub: { value: knobs.n_sub?.registered_value ?? 10, state: 'the registered value stands: the statistic is under its bound (§2.3)', stage: '4 (a)' },
    N_stall: { value: knobs.N_stall?.registered_value ?? 3, state: 'the registered value stands: the statistic is under its bound (§2.3)', stage: '4 (a)' },
    N_idle: { value: knobs.N_idle?.registered_value ?? 10, state: 'the criterion resolves at the provisional value (§2.3)', stage: '4 (a)' },
    run_limit: { wall_clock_minutes: runLimit.registered?.wall_clock_minutes ?? 60, tokens: runLimit.registered?.token_ceiling ?? 920100, tool_calls: runLimit.registered?.call_ceiling ?? 600, state: 'all three stand: no converging run was cut, and the candidates sit above the registered ceilings (§6.4 (iv))', stage: '4 (a)' },
    doc_open_token_knots: { x_floor: k.k_ctx?.x_floor, x_cap: k.k_ctx?.x_cap, state: k.k_ctx?.reading === 'provisional' ? 'provisional, not re-derived' : k.k_ctx?.reading, stage: '4 (b)' },
    touched_file_knots: { x_floor: k.k_touch?.x_floor, x_cap: k.k_touch?.x_cap, state: k.k_touch?.reading === 'rederived' ? 're-derived at the slice' : k.k_touch?.reading, stage: '4 (b)' },
    intra_axis_view_weights: { object: `catalog/weights-${VERSION}.json`, weights: `weights@${weights.digest}`, state: weights.re_registration?.state === 'unchanged' ? 're-registered unchanged: §7.5\'s effective-weight norm holds at the settled exclusion set' : weights.re_registration?.state, stage: '4 (b)' },
    theta_sat: { value: sat.registered?.theta_sat?.value ?? null, state: 'cleared at the registered allocation on the single-FW pilot (react\'s vote; §7.3 takes the majority on the scored panel)', stage: '4 (a)' },
  },
  readings: {
    hole_16_token_ceiling: "reading A: 'that call ceiling' in the run_limit row's calibration cell is the call-ceiling candidate the fixed wall-clock buys (audit §239)",
    k_ctx_zero_median: 'a slice median of zero forms no scale and is read under the (iii) branch: the provisional knot stands and is recorded as not re-derived (audit §243; carry-forward item 5)',
    // The scoring readings the user decided before any Stage 5 result (audit §256),
    // and the scanner and resolver identities §6.4's rows carry.
    ...SCORING_READINGS,
    kappa_R_unmeasured: "an unmeasured agreement is not one at or above κ_R: R's stage configuration is the floor {R1, R2–5}, T is scored from the migration success rate alone, F's classes contribute 0, the runtime route is unsettled (audit §250; carry-forward item 6)",
  },
  pending_stage_5: [
    "B's absolute knots, or the record that the panel supplied no calibration (§6.3, §12 Stage 5)",
    "F's slope (§6.2, §12 Stage 5) — under the κ_R reading F's classes contribute 0, so the slope reads nothing at 0.9",
    'the cross-FW saturation majority (§7.3)',
    'the cross-FW AOI(τ) levels S₅₀ is read against, an input to the next version (§12 Stage 5)',
  ],
  sources: {
    stage_4_record: { path: `corpus/stage-4-${VERSION}.json`, sha256: sha(`corpus/stage-4-${VERSION}.json`) },
    knob_calibration: { path: `corpus/knob-calibration-${VERSION}-stage4.json`, sha256: sha(`corpus/knob-calibration-${VERSION}-stage4.json`) },
    run_limit: { path: `corpus/run-limit-${VERSION}-stage4.json`, sha256: sha(`corpus/run-limit-${VERSION}-stage4.json`) },
    slice: { path: `corpus/slice-${VERSION}.json`, sha256: sha(`corpus/slice-${VERSION}.json`) },
    saturation: { path: `corpus/saturation-${VERSION}.json`, sha256: sha(`corpus/saturation-${VERSION}.json`) },
  },
};
registryFile.digest = frozenDigest(registryIdentity(registryFile));

// ---- the harness group -----------------------------------------------------------------
const TS = await parser();
const pairSpecs = pairSpecDigests(ROOT);
const fws = [...new Set(Object.keys(pairSpecs).map((k) => k.split('.')[0]))].sort();
if (byFramework) { const missing = FRAMEWORKS.filter((fw) => !fws.includes(fw)); if (missing.length) refuse(`no pair spec for any task of ${missing.join(', ')}`); }
const unwired = fws.flatMap((fw) => matrixOf(fw).filter((id) => !pairSpecs[`${fw}.${id}`]).map((id) => `${fw}.${id}`));
if (unwired.length) refuse(`no pair spec for ${unwired.join(', ')} — every framework × matrix task is a cell of the allocation, and the harness refuses a run without its pair spec (audit §253)`);
const PER_POINT = PER_POINT_BY_RULE[RULE];
if (!PER_POINT) refuse(`§10 of the version's text states no per framework × model figure for ${RULE}'s rule yet — 1.1's matrix is restated at Step 5, when the pilot has said which candidates join it, and the figure is written into tools/lib/allocation.mjs's PER_POINT_BY_RULE with it`);
const allocationOf = (fw) => {
  let cells;
  let held = [];
  try {
    cells = allocationCells(matrixOf(fw), manifestOf, { rule: RULE });
    if (byFramework) held = heldOutCells(matrixOf(fw), manifestOf);
  } catch (e) { refuse(`§10-1's rule over ${byFramework ? `${fw}'s` : 'the'} matrix: ${e.message}`); }
  const perPoint = { floor: runsPerPoint(cells, 'floor'), recommended: runsPerPoint(cells, 'recommended') };
  for (const a of Object.keys(PER_POINT)) {
    if (perPoint[a] !== PER_POINT[a]) refuse(`§10-1's rule yields ${perPoint[a]} runs per framework × model at the ${a} allocation over ${byFramework ? `${fw}'s` : 'this'} matrix, and §10 states ${PER_POINT[a]}`);
  }
  return { cells, held, perPoint };
};
const one = byFramework ? null : allocationOf(fws[0]);
const perFw = byFramework ? Object.fromEntries(FRAMEWORKS.map((fw) => [fw, allocationOf(fw)])) : null;
const cells = one ? one.cells : [];
const perPoint = one ? one.perPoint : perFw[FRAMEWORKS[0]].perPoint;
const harnessFile = {
  _what: `The harness group of ${VERSION}, frozen as one object for the stamp's harness field (§2.1, §7.2): tools/harness.mjs's own digest, the modules it imports that decide what a run is handed, every pair spec, and §10-1's allocation. harness@v is the digest of its identity (tools/lib/frozen-digest.mjs). A run stamps harness@v where the harness, its modules and its own pair spec still hash to what is frozen here, and says it does not where they do not (tools/lib/stamps.mjs).`,
  version: VERSION,
  grouping: '§2.1: harness covers the submission protocol, the request configuration §9-4 freezes with the harness itself (0.9) and the run allocation of §10-1',
  digest_rule: "a module's digest — tools/harness.mjs's included — is sha256 over its token stream, comments and whitespace excluded, cut to 16 hex; a pair spec's is the canonical JSON the harness reads, its _-prefixed notes left out",
  self: harnessSelf(TS, ROOT),
  self_covers: "the submission protocol (§2.2's loop) and the request configuration §9-4 freezes — the thinking, effort and output limit sent to each model of the version's model set, tools/harness.mjs's REQUESTS",
  modules: moduleDigests(TS, ROOT),
  modules_why: `the modules tools/harness.mjs imports that decide what a run is handed or what its trace records, and carry no field of their own: ${HARNESS_MODULES.join(', ')}; retrieve.mjs, tokenizer.mjs and judge.mjs are stamped as retriever@v, tokenizer@v and judge@v`,
  pair_specs: pairSpecs,
  pair_specs_why: 'tools/pair-specs/<fw>.<task>.json wires a task\'s reference, core and starting trees into a run and names its build and core commands; the harness resolves a task at that path and nowhere else',
  allocation: {
    rule: "§10-1, tools/lib/allocation.mjs: s_base per task × condition × variant (floor 5, recommended 10), the L1 Generation C1@τ_max carve-out at 20 per variant, s_trap = ⌈60 / n_trap⌉ per trap cell; §4.2's conditions; n_para 2",
    matrix_from: `tasks@${tasksFile.digest}`,
    per_point: perPoint,
    cells,
    ...(perFw ? {
      rule_version: RULE,
      rule_note: "1.1's rule (audit §320): each framework's cells over its own matrix, P's C0 cells at s_base's recommendation at either allocation, the two public variants the manifests' variant_split names; the held-out variant's cells (C2, s_base's floor, one a task) beside them and outside per_point; cells is empty, per_point is every framework's",
      by_framework: Object.fromEntries(FRAMEWORKS.map((fw) => [fw, { cells: perFw[fw].cells, per_point: perFw[fw].perPoint }])),
      held_out: Object.fromEntries(FRAMEWORKS.map((fw) => [fw, perFw[fw].held])),
    } : {}),
  },
};
harnessFile.digest = frozenDigest(harnessIdentity(harnessFile));

// ---- write, or leave, or refuse -------------------------------------------------------
// A paid run on the ledger since an object's freeze that stamped it: the case in
// which replacing the object would split a measurement across two of them. A
// ledger entry whose trace is not here to read counts, since it cannot be shown
// not to.
const stampedBy = (stem, digest, since) => {
  const ledger = existsSync(join(ROOT, 'tools', 'run-ledger.json')) ? JSON.parse(readFileSync(join(ROOT, 'tools', 'run-ledger.json'), 'utf8')) : { runs: [] };
  const out = [];
  for (const r of ledger.runs ?? []) {
    if (!since || !r.at || r.at < since) continue;
    const p = r.trace ? (isAbsolute(r.trace) ? r.trace : join(ROOT, r.trace)) : null;
    if (!p || !existsSync(p)) { out.push(`${r.at} (no trace to read)`); continue; }
    const value = JSON.parse(readFileSync(p, 'utf8')).run?.components?.[stem] ?? '';
    if (value.split(' ').includes(`${stem}@${digest}`)) out.push(r.trace);
  }
  return out;
};
const SUPERSEDE_WHY = {
  tasks: "the core sets of the thirty tasks whose starting repository does not hold the page's module read the page from that module alone, which the prompt names only in its tree listing, while the scaffold's root component is a second reading §4.5-c (0.9) requires them to accept; they now read either and keep the one whose mount shows the page's root ([data-app]), t-stamp-page excepted (it hydrates server output rendered from the listed module). Angular's core config reads templateUrl / styleUrl / styleUrls at load, Angular's own default form, which failed every assertion before; and solid's t-show-detail reference, unselected, imported For twice and did not compile (audit §259)",
  registry: "the registry object did not carry the scoring readings the user decided before any Stage 5 result, nor the identities of the formatting-only scanner and of the static resolver, which §6.4's diff_id and resolver_id rows put on registry@v (audit §256)",
  harness: "the harness emitted no inject.seed and no inject.localized, so V's error observation rate — a scored view — had no input in any trace; it now emits both, deciding §4.4's localization predicate with tools/lib/localize.mjs. It graded a tree that does not build by running vitest on it, where §2.2 (0.8) has such a tree carry every registered assertion failed; and it wrote index_version '0.7', the trace schema's version, where §2.1's form is AOI@YYYY-MM (audit §255)",
};
// Every object is judged before any is written, so a refusal leaves the
// catalogue as it was rather than half-frozen.
const outcomes = [];
const writes = [];
for (const [stem, file, identity] of [
  ['tasks', tasksFile, tasksIdentity],
  ['registry', registryFile, registryIdentity],
  ['harness', harnessFile, harnessIdentity],
]) {
  const rel = `catalog/${stem}-${VERSION}.json`;
  const abs = join(ROOT, rel);
  if (existsSync(abs)) {
    const held = JSON.parse(readFileSync(abs, 'utf8'));
    const heldDigest = frozenDigest(identity(held));
    if (heldDigest === file.digest) { outcomes.push(`${rel} already frozen at ${heldDigest}; left as it is`); continue; }
    const named = `${stem}@${heldDigest}`;
    const viaStamped = SUPERSEDE_STAMPED.includes(named);
    if (!SUPERSEDE.includes(named) && !viaStamped) refuse(`${rel} is frozen at ${heldDigest} and the tree now gives ${file.digest} — a frozen object is not rewritten (--supersede ${named} replaces it where no paid run stamped it)`);
    if (heldDigest !== held.digest) refuse(`${rel} does not hash to the digest it records, and an edited object is not superseded — restore it first`);
    const stamped = stampedBy(stem, heldDigest, held.frozen_at_utc);
    if (stamped.length && !viaStamped) refuse(`${named} is named by ${stamped.length} paid run(s) since its freeze (${stamped.slice(0, 3).join(', ')}) — an object a paid run stamped is not replaced (--supersede-stamped ${named} does, where STAMPED_DISPOSITION records why those runs are out of every release)`);
    if (viaStamped && !stamped.length) refuse(`--supersede-stamped ${named}: no paid run stamped it — --supersede is the flag for that case`);
    if (viaStamped && !STAMPED_DISPOSITION[named]) refuse(`--supersede-stamped ${named}: STAMPED_DISPOSITION records no decision keeping its ${stamped.length} paid run(s) out of every release`);
    file.supersedes = {
      digest: heldDigest, frozen_at_utc: held.frozen_at_utc ?? null, why: SUPERSEDE_WHY[stem] ?? 'named by --supersede',
      paid_runs_since: stamped.length,
      ...(viaStamped ? { paid_runs: STAMPED_DISPOSITION[named].runs, paid_runs_disposition: STAMPED_DISPOSITION[named].decision } : {}),
    };
  }
  writes.push([rel, abs, stem, file]);
}
const unused = [...SUPERSEDE, ...SUPERSEDE_STAMPED].filter((s) => !writes.some(([, , stem, file]) => file.supersedes && `${stem}@${file.supersedes.digest}` === s));
if (unused.length) refuse(`--supersede / --supersede-stamped ${unused.join(', ')} names no object this run replaces`);
for (const [rel, abs, stem, file] of writes) {
  file.frozen_at_utc = new Date().toISOString();
  writeFileSync(abs, JSON.stringify(file, null, 2) + LF);
  outcomes.push(file.supersedes
    ? `${rel} frozen at ${file.digest}, superseding ${stem}@${file.supersedes.digest} (${file.supersedes.paid_runs_since ? `${file.supersedes.paid_runs_since} paid run(s) stamped it, out of every release: ${file.supersedes.paid_runs_disposition}` : 'no paid run stamped it'})`
    : `${rel} frozen at ${file.digest}`);
}
console.log(`components of ${VERSION}`);
console.log(`  tasks@${tasksFile.digest}: ${ids.length} task(s), ${tasksFile.counts.files} file(s), ${matrix.length} in the matrix; ${GROUP_FILES.join(', ')}`);
console.log(`  registry@${registryFile.digest}: §6.4 of ${specRel} (${section.length} characters) and ladder/steps.json, with Stage 4's settled values and ${Object.keys(registryFile.readings).length} reading(s)`);
console.log(`  harness@${harnessFile.digest}: tools/harness.mjs self@${harnessFile.self}, ${Object.keys(harnessFile.modules).length} module(s), ${Object.keys(pairSpecs).length} pair spec(s), ${perFw ? `each framework's cells over its own matrix (${FRAMEWORKS.map((fw) => `${fw} ${perFw[fw].cells.length}`).join(', ')}) and ${perFw[FRAMEWORKS[0]].held.length} held-out cell(s) each` : `${cells.length} cell(s) per framework × model`} (${perPoint.floor} runs at the floor, ${perPoint.recommended} at the recommendation)`);
for (const o of outcomes) console.log(`  ${o}`);
