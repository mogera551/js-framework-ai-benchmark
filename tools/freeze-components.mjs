#!/usr/bin/env node
// Freeze the tasks and the calibration registry of a version, the two
// content-side components §2.1 stamps per run and nothing here held as an object.
//
//   node tools/freeze-components.mjs [--version 0.9]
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
// The identities are tools/lib/frozen-digest.mjs's tasksIdentity and
// registryIdentity. A FROZEN OBJECT IS NOT REWRITTEN: where the file exists the
// identity is recomputed, the same one leaves it, a different one is refused.

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { frozenDigest, tasksIdentity, registryIdentity, weightsIdentity, treeDigest, fileSha, registrySection } from './lib/frozen-digest.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};
const refuse = (why) => { console.error(`NOT FROZEN: ${why}`); process.exit(2); };
const VERSION = flag('--version', '0.9');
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
const GROUP_FILES = ['catalog/trap-levels.json', 'catalog/trap-selection.json', 'corpus/gold-sets.json'];
const files = Object.fromEntries(GROUP_FILES.map((p) => [need(p), { sha256: fileSha(join(ROOT, p)) }]));
const matrix = ids.filter((id) => tasks[id].type && (tasks[id].type !== 'Trap' || tasks[id].selected));
const tasksFile = {
  _what: `The tasks of ${VERSION}, frozen as one object for the stamp's tasks field (§2.1, §7.2): every task directory's digest and the catalogue files §2.1 puts in the group. tasks@v is the digest of its identity (tools/lib/frozen-digest.mjs). A run stamps tasks@v where its own task directory still hashes to the digest frozen here, and says it does not where it does not (tools/harness.mjs).`,
  version: VERSION,
  grouping: "§2.1: tasks covers every §4.5 deliverable — including the harness-held core acceptance set, which lives with the harness but versions with the task it grades — together with the norm-intrinsic trap level data and the trap selection it feeds",
  digest_rule: 'a task directory\'s digest is sha256 over one line per file, "<path relative to tasks/<id>> <sha256>", sorted; each file is read as UTF-8 with CRLF taken as LF unless it holds a NUL byte',
  counts: { tasks: ids.length, files: Object.values(tasks).reduce((a, t) => a + t.files, 0) },
  matrix_tasks: matrix,
  matrix_note: "the version runs §4.1's matrix: the non-trap tasks and the trap tasks the selection places; the other authored trap tasks are frozen with it because the selection is a function of the pool (catalog/trap-selection.json says it is not final until authoring settles removals)",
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

// ---- write, or leave, or refuse -------------------------------------------------------
const outcomes = [];
for (const [rel, file, identity] of [
  [`catalog/tasks-${VERSION}.json`, tasksFile, tasksIdentity],
  [`catalog/registry-${VERSION}.json`, registryFile, registryIdentity],
]) {
  const abs = join(ROOT, rel);
  if (existsSync(abs)) {
    const held = JSON.parse(readFileSync(abs, 'utf8'));
    const heldDigest = frozenDigest(identity(held));
    if (heldDigest !== file.digest) refuse(`${rel} is frozen at ${heldDigest} and the tree now gives ${file.digest} — a frozen object is not rewritten`);
    outcomes.push(`${rel} already frozen at ${heldDigest}; left as it is`);
    continue;
  }
  file.frozen_at_utc = new Date().toISOString();
  writeFileSync(abs, JSON.stringify(file, null, 2) + LF);
  outcomes.push(`${rel} frozen at ${file.digest}`);
}
console.log(`components of ${VERSION}`);
console.log(`  tasks@${tasksFile.digest}: ${ids.length} task(s), ${tasksFile.counts.files} file(s), ${matrix.length} in the matrix; ${GROUP_FILES.join(', ')}`);
console.log(`  registry@${registryFile.digest}: §6.4 of ${specRel} (${section.length} characters) with Stage 4's settled values and ${Object.keys(registryFile.readings).length} reading(s)`);
for (const o of outcomes) console.log(`  ${o}`);
