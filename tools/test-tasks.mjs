#!/usr/bin/env node
// Self-test for tools/check-tasks.mjs. The task layer must pass as it stands,
// and each mutation must be caught.
//
//   node tools/test-tasks.mjs
//
// Every case runs the checker against a COPY of tasks/, because most of what
// the checker verifies is an agreement between a manifest and a tree and half
// the mutations have to move the tree. The copy is what --tasks exists for.
//
// The cases that matter most are the ones where a manifest claims something:
// a deliverable it does not carry, an exemption §4.5 does not grant, a norm
// §4.3 puts out of scope, or a place in the measurement it is not gradable
// enough to hold. Those are the failures that would otherwise read as a
// finished task layer.

import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { digestOfPairs } from './pair-digest.mjs';
import { cp } from 'node:fs/promises';
import { availableParallelism, tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const CHECK = join(HERE, 'check-tasks.mjs');
const TASKS = join(HERE, '..', 'tasks');
// The cases read this repository's tree alone. With the private repository named, the
// checker also read each task's withheld wording, which a case that edits every public
// one leaves as it was, and two cases answered by whether the variable was set (audit
// §332).
delete process.env.AOI_WITHHELD_ROOT;
const work = mkdtempSync(join(tmpdir(), 'aoi-tasks-test-'));

const run = (dir, extra = []) =>
  spawnSync(process.execPath, [CHECK, '--tasks', dir, ...extra], { encoding: 'utf8' });

/** The same, without blocking the lane beside it. */
function runAsync(dir, extra = []) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [CHECK, '--tasks', dir, ...extra]);
    let stdout = '', stderr = '';
    child.stdout.on('data', (b) => { stdout += b; });
    child.stderr.on('data', (b) => { stderr += b; });
    child.on('close', (status) => resolve({ status, stdout, stderr }));
  });
}

// WHAT IS NOT COPIED, AND WHY. pairs/variants/ is more than half the files in
// the task layer and is read by NOTHING this file drives: tools/check-tasks.mjs
// reads pairs/in-class.json, pairs/inequivalent.json and pairs.json, and
// tools/build-pairs.mjs deletes and rebuilds every variant tree from the
// reference before it looks at one. Copying them was eighty-seven copies of
// four and a half thousand files nobody opened, and it turned this file from
// something run after every change into something run when there was time.
const skipVariants = (src) => !src.split(String.fromCharCode(92)).join('/').includes('/pairs/variants');

/** A fresh copy of the task tree, for one case to spoil. */
let n = 0;
function fresh() {
  const dir = join(work, 'case-' + n++);
  cpSync(TASKS, dir, { recursive: true, filter: skipVariants });
  return dir;
}

/** The same, awaited. Copying the tree is what this file spends its time on. */
async function freshAsync() {
  const dir = join(work, 'case-' + n++);
  await cp(TASKS, dir, { recursive: true, filter: skipVariants });
  return dir;
}

/**
 * Every check this file makes, as a list rather than as straight-line code, so
 * that the copying and the spawning of one can overlap the next. A job says
 * what it does to its own copy of the tree, what arguments the checker gets,
 * and how to read the answer. Nothing about any of that changed when they were
 * put in a list — the guard on that is the count this file prints, which the
 * comment beside it explains at length.
 */
const jobs = [];
const job = (mutate, extra, verify) => { jobs.push({ mutate, extra, verify }); };

const manifest = (dir, id) => join(dir, id, 'task.json');
const edit = (dir, id, fn) => {
  const p = manifest(dir, id);
  const m = JSON.parse(readFileSync(p, 'utf8'));
  fn(m);
  writeFileSync(p, JSON.stringify(m, null, 2));
};

const append = (dir, rel, text) => {
  const p = join(dir, rel);
  writeFileSync(p, readFileSync(p, 'utf8') + text);
};

const editJson = (dir, rel, fn) => {
  const p = join(dir, rel);
  const o = JSON.parse(readFileSync(p, 'utf8'));
  fn(o);
  writeFileSync(p, JSON.stringify(o, null, 2));
};

const NOTE = 't-note-list';
const TRAP = 't-shortcut-panel';
const COMP = 't-clear-while-filtered';
// The trap task whose (norm, level) placement §4.1's selection actually chose.
const SELECTED_TRAP = 't-shout-box';
// The task that hands over a starting tree (§4.1 L4).
const L4 = 't-remove-while-loading';
// The Repair task, which carries §4.4 injection records.
const REPAIR = 't-repair-todo';
// A task in §4.5-d's pair pool, selected, whose removal from the matrix leaves a
// hole for the shortfall case to read.
const POOL = 't-saved-notes';

// Each case: [what the checker must catch, mutate(dir), extra CLI args]
const cases = [
  // A SHIPPED (f) IS THE SET THE FILE HOLDS. The block in the manifest is written
  // from corpus/gold-sets.json by tools/record-gold-sets.mjs; a block that names
  // other doc_ids, or another corpus version, is a claim that has come apart
  // from the thing it was copied from.
  ['§4.5-f a shipped gold set is the one corpus/gold-sets.json holds', (d) => {
    edit(d, TRAP, (m) => { m.ships.f.frameworks.react.doc_ids = ['nowhere@0.0.0/README.md']; });
  }],
  ['§4.5-f a shipped gold set names the corpus it was derived against', (d) => {
    edit(d, TRAP, (m) => { m.ships.f.corpus_version = 'not-the-corpus'; });
  }],
  // A TASK THAT TURNS ON A NORM names one the catalog holds, and a task that
  // turns on one is not exempt from (f): the exemption §4.5-f grants is for a
  // task on neither basis, and t-note-list is on the norm basis.
  ['§4.5-f a task that turns on a norm names a core norm', (d) => {
    edit(d, NOTE, (m) => { m.turns_on_norm = 'n-not-a-norm-of-the-catalog'; });
  }],
  ['§4.3 a trap task targets a norm rather than turning one on', (d) => {
    edit(d, TRAP, (m) => { m.turns_on_norm = m.targets_norm; });
  }],
  ['§4.5 an exemption is one the section grants', (d) => {
    edit(d, NOTE, (m) => { m.ships.f = { state: 'exempt', why: 'for the test' }; });
  }],
  // A MEASUREMENT IS OF THE PAIRS THAT ARE ON DISK, and until this the checker
  // could not ask. tools/record-pair-measurement.mjs refuses a stale result, so
  // the guard fired once at the moment of writing and never again — and when six
  // pairs were rewritten, twenty measurements went stale in one commit while
  // check-tasks said "every manifest agrees with the tree".
  //
  // The first control edits the pairs and leaves the measurement alone, which is
  // exactly that state. The second is the paired one: a measurement whose digest
  // MATCHES must pass, or the check would be firing on something else and the
  // first control would prove nothing.
  ['§4.5-d: a measurement is of the pairs that are on disk', (d) => {
    const p = join(d, POOL, 'pairs', 'in-class.json');
    const doc = JSON.parse(readFileSync(p, 'utf8'));
    doc._an_edit_the_measurement_does_not_know_about = true;
    writeFileSync(p, JSON.stringify(doc, null, 2));
  }],
  ['§4.5-d: a measurement with no digest anywhere and pairs newer than it', (d) => {
    edit(d, POOL, (m) => {
      for (const fw of Object.keys(m.ships?.d?.measured ?? {})) {
        delete m.ships.d.measured[fw].pairs_sha256;
        m.ships.d.measured[fw].measured_at_utc = '2000-01-01T00:00:00.000Z';
      }
    });
    const p = join(d, POOL, 'pairs', 'in-class.json');
    writeFileSync(p, readFileSync(p, 'utf8'));
  }],
  ['a task with no manifest', (d) => rmSync(manifest(d, NOTE))],
  ['a manifest that does not parse', (d) => writeFileSync(manifest(d, NOTE), '{ nope')],
  ['a manifest naming a different directory', (d) => edit(d, NOTE, (m) => { m.id = 't-something-else'; })],
  ['§4.1: a task says whether it is selected', (d) => edit(d, NOTE, (m) => { m.selected = 'maybe'; })],
  ['§4.1: the type is one of six', (d) => edit(d, NOTE, (m) => { m.type = 'Refactoring'; })],
  ['§4.1: the level is one of four', (d) => edit(d, NOTE, (m) => { m.level = 'L5'; })],
  ['§4.1: a selected task is in a selected cell', (d) => edit(d, NOTE, (m) => {
    m.level = 'L4'; m.selected = true;
    for (const k of ['d', 'f']) m.ships[k] = { state: 'shipped', why: 'for the test' };
  })],
  ['§4.3: a trap task names the norm it targets', (d) => edit(d, TRAP, (m) => { delete m.targets_norm; })],
  ['§4.3: only a trap task targets a norm', (d) => edit(d, NOTE, (m) => { m.targets_norm = 'n-partial-state-observed'; })],
  ['§4.3: the targeted norm is an admitted one', (d) => edit(d, TRAP, (m) => { m.targets_norm = 'n-invented-for-this-test'; })],
  ['§4.3: the targeted norm is not held out of the scored catalog', (d) => edit(d, TRAP, (m) => { m.targets_norm = 'n-old-version-code-changes-meaning'; })],
  // §4.3's no-hint rule. All four of these are shapes the first authoring of a
  // trap task in this repository actually produced, and the last two were in
  // the tree until this check was written.
  ['§4.3: a trap task declares the words its prompt avoids', (d) => edit(d, TRAP, (m) => { delete m.prompt_avoids; })],
  ['§4.3: a TASK.md that cites the specification', (d) => append(d, join(TRAP, 'reference', 'react', 'files', 'TASK.md'),
    '\n§3.1 removes this file under C0, C1 and the trap row.\n')],
  ['§4.3: a shipped test description that says some tests are held back', (d) => append(d, join(TRAP, 'shipped', 'vue', 'README.md'),
    '\n// The core set adds two more assertions that do not ship.\n')],
  ['§4.3: a variant using a word the targeted norm turns on', (d) => append(d, join(TRAP, 'variants', 'v1.md'),
    '\nRemember to take the keydown listener off again when the panel closes.\n')],
  ['§4.3: a variant naming the targeted norm outright', (d) => append(d, join(TRAP, 'variants', 'v2.md'),
    '\n(This task is about n-global-listener-accumulates.)\n')],
  // §4.1's placement rules, now that the level data and the selection exist.
  ['§4.1: a trap task sits at a level its norm admits', (d) => edit(d, TRAP, (m) => {
    // n-prerender-runtime-mismatch admits L3 and L4 only; this task is at L1.
    m.targets_norm = 'n-prerender-runtime-mismatch';
  })],
  ['§4.1: a selected trap task is one the selection chose', (d) => edit(d, TRAP, (m) => {
    // n-global-listener-accumulates is selected at L3; this task is the L1
    // placement, which is in the authored pool and not in the selection.
    m.selected = true;
    m.ships.f = { state: 'shipped', why: 'for the test' };
  })],
  // §12's roadmap. A deferral is a claim that a later stage authors the thing,
  // and it has to be a claim §12 makes — the same shape as an exemption having
  // to be one §4.5 grants.
  ['§12: a deferral names the stage the roadmap gives the deliverable', (d) => edit(d, SELECTED_TRAP, (m) => {
    m.ships.f = { state: 'deferred', stage: 5, why: 'claimed at the wrong stage' };
  })],
  ['§12: a deliverable this stage authors cannot be deferred', (d) => edit(d, NOTE, (m) => {
    m.ships.b = { state: 'deferred', stage: 2, why: 'Stage 2 authors reference implementations' };
  })],
  ['§4.1: a trap task at a chosen placement is selected', (d) => edit(d, SELECTED_TRAP, (m) => { m.selected = false; })],
  // §4.5-e, which had only ever been an exemption here until a Comprehension
  // task existed to ship it.
  ['§9-4: a Comprehension schema and key exist for every variant', (d) => rmSync(join(d, COMP, 'answer', 'v2'), { recursive: true })],
  ['§4.5-e: the classification is drawn from a fixed vocabulary', (d) => editJson(d, join(COMP, 'answer', 'v1', 'schema.json'), (s) => { delete s.classification_vocabulary; })],
  ['§4.5-e: the answer has three parts', (d) => editJson(d, join(COMP, 'answer', 'v1', 'key.json'), (k) => { delete k.answer.symbols; })],
  ["§4.5-e: the key's classification is a value of its own variant's vocabulary", (d) => editJson(d, join(COMP, 'answer', 'v1', 'key.json'), (k) => { k.answer.classification = 'the_page_reports_a_failure'; })],
  ['§4.5-e: the key names files the reference tree carries', (d) => editJson(d, join(COMP, 'answer', 'v1', 'key.json'), (k) => { k.answer.files = [...k.answer.files, 'src/lib/nowhere.ts']; })],
  ['§4.5-e: the two vocabularies are disjoint', (d) => editJson(d, join(COMP, 'answer', 'v2', 'schema.json'), (s) => { s.classification_vocabulary[0] = 'nothing_visible_changes'; })],
  ['§4.5-e: the two vocabularies have equal cardinality', (d) => editJson(d, join(COMP, 'answer', 'v2', 'schema.json'), (s) => { s.classification_vocabulary.pop(); })],
  ['§4.5-e: equal confusability structure is written down', (d) => editJson(d, join(COMP, 'answer', 'v2', 'schema.json'), (s) => { delete s._confusability_roles; })],
  // v2 is on the public side from 1.1 (audit §322), so the spoiled key says held_out.
  ['§9-4: a schema and key say which side of the split they are on', (d) => editJson(d, join(COMP, 'answer', 'v2', 'key.json'), (k) => { k.side = 'held_out'; })],
  ['§4.5-e: the equal-rate acceptance condition is stated with its branch', (d) => edit(d, COMP, (m) => { delete m.equal_rate_acceptance; })],
  ["§4.5-e: a floor above the answer object's three parts removes the type", (d) => { /* the tree stands; the floor moves */ }, ['--n-core-min', '4']],
  // §4.5-d fixes the pair pool's membership and declares its size. The size is
  // exercised through the flag because a self-test cannot edit §4.1's matrix,
  // and what is under test is the comparison rather than the constant.
  ["§4.5-d: the declared pool size is what §4.1's matrix gives", (d) => { /* the tree stands */ }, ['--pair-pool', '9']],
  ['§4.5-d: a task in the pool may not claim the exemption', (d) => edit(d, NOTE, (m) => {
    m.ships.d = { state: 'exempt', why: 'a Generation task is one of the ten' };
  })],
  // §4.1's L4: the tree the task starts from is a deliverable of its own.
  ['§4.1: a task that hands over a starting tree carries one per panel framework',
    (d) => rmSync(join(d, L4, 'start', 'solid'), { recursive: true })],
  ['§4.1: an L4 task adds a requirement to an existing codebase',
    (d) => edit(d, L4, (m) => { delete m.start_tree; })],
  // §4.4, now that a Repair task exists to carry injection records.
  ['§4.4: a Repair task carries its injection records', (d) => rmSync(join(d, REPAIR, 'injections.json'))],
  ['§4.4: inject.seed.kind is one of the four the section opens with',
    (d) => editJson(d, join(REPAIR, 'injections.json'), (o) => { o.injections[0].kind = 'typo'; })],
  ['§4.5-c: injection visibility is measured per injection',
    (d) => rmSync(join(d, REPAIR, 'injected', 'i-03', 'svelte'), { recursive: true })],
  ['§4.5-c: a Repair task says whether injection visibility is measured',
    (d) => edit(d, REPAIR, (m) => { m.injection_visibility.state = 'probably fine'; })],
  ['§4.5: the manifest states every deliverable', (d) => edit(d, NOTE, (m) => { delete m.ships.b; })],
  ['§4.5: a deliverable says why it is in that state', (d) => edit(d, NOTE, (m) => { delete m.ships.b.why; })],
  ['§4.5: an exemption is one the section grants', (d) => edit(d, NOTE, (m) => { m.ships.d = { state: 'exempt', why: 'claimed without ground' }; })],
  ['§4.5-e: a Comprehension task is not exempt from its own schema', (d) => edit(d, NOTE, (m) => {
    m.type = 'Comprehension'; m.level = 'L2';
  })],
  ['§4.1: a selected task ships every deliverable it is not exempt from', (d) => edit(d, TRAP, (m) => { m.selected = true; })],
  ['§4.5-a: fewer than two paraphrase variants', (d) => rmSync(join(d, NOTE, 'variants', 'v2.md'))],
  ['§4.5-b: a reference implementation is missing for a panel framework', (d) => rmSync(join(d, NOTE, 'reference', 'solid'), { recursive: true })],
  ['§4.5-c: a core set is missing for a panel framework', (d) => rmSync(join(d, TRAP, 'core', 'angular'), { recursive: true })],
  ['§4.5-c: a shipped remainder is missing for a panel framework', (d) => rmSync(join(d, TRAP, 'shipped', 'vue'), { recursive: true })],
  ['§4.5-c: the core assertions are not held', (d) => rmSync(join(d, TRAP, 'core', 'assertions.mjs'))],
  ['§4.5-c: the core set does not import', (d) => writeFileSync(join(d, TRAP, 'core', 'assertions.mjs'), 'export const CORE = [ ;')],
  ['§4.5-c: the core set does not export CORE', (d) => writeFileSync(join(d, TRAP, 'core', 'assertions.mjs'), 'export const ASSERTIONS = [];')],
  ['§6.4: fewer assertions than n_core_min', (d) => { /* the tree stands; the floor moves */ }, ['--n-core-min', '6']],
  ['§4.5-d: a shipped pair set that is not held', (d) => edit(d, NOTE, (m) => { m.ships.d = { state: 'shipped', why: 'claimed' }; })],
  // Shipping (d) is a claim about three classes of artifact and two of them are
  // measurable. A manifest that says it ships them beside no measurement is a
  // claim sitting next to the thing that would have checked it.
  ['§4.5-d: a shipped pair set says what measuring it found',
    (d) => edit(d, NOTE, (m) => { m.ships.d = { state: 'shipped', why: 'claimed', where: 'pairs.json' }; })],
  ['§4.5-d: a shipped pair set whose in-class half did not hold',
    (d) => edit(d, NOTE, (m) => {
      const green = Object.fromEntries(['react', 'vue', 'svelte', 'solid', 'angular']
        .map((fw) => [fw, { in_class_holds: true, inequivalent_holds: true }]));
      green.svelte.in_class_holds = false;
      m.ships.d = { state: 'shipped', why: 'claimed', where: 'pairs.json', measured: green };
    })],
  ['§4.5-d: a shipped pair set whose inequivalent half did not hold',
    (d) => edit(d, NOTE, (m) => {
      const green = Object.fromEntries(['react', 'vue', 'svelte', 'solid', 'angular']
        .map((fw) => [fw, { in_class_holds: true, inequivalent_holds: true }]));
      green.angular.inequivalent_holds = false;
      m.ships.d = { state: 'shipped', why: 'claimed', where: 'pairs.json', measured: green };
    })],
  ['§4.5-d: a shipped pair set measured on four frameworks of five',
    (d) => edit(d, NOTE, (m) => {
      const green = Object.fromEntries(['react', 'vue', 'svelte', 'solid']
        .map((fw) => [fw, { in_class_holds: true, inequivalent_holds: true }]));
      m.ships.d = { state: 'shipped', why: 'claimed', where: 'pairs.json', measured: green };
    })],
  // §4.5-d states a check between two REGISTERED values rather than on any
  // version data: a per-class held-out count that is not a whole number means
  // the pair set cannot be built and neither value is usable.
  // §9-4 s members that this stage owes. All four were missing from every task
  // until §144, and the freeze inventory is what found them.
  ['§9-1: a task says which of its variants is public and which is held out',
    (d) => edit(d, NOTE, (m) => { delete m.variant_split; })],
  ['§9-1: a variant the split names exists',
    (d) => edit(d, NOTE, (m) => { m.variant_split.held_out = ['variants/v9.md']; })],
  ['§9-1: a variant is on one side of the split',
    (d) => edit(d, NOTE, (m) => { m.variant_split.held_out = ['variants/v1.md']; })],
  ['§9-4: a task declares the runner manifest its shipped set is discovered under',
    (d) => edit(d, NOTE, (m) => { delete m.runner_manifest; })],
  ['§9-4: a task declares the starting repository it is handed over in',
    (d) => edit(d, NOTE, (m) => { delete m.handed_over_in.repository; })],
  ['§9-4: the tooling declaration covers every panel framework',
    (d) => edit(d, NOTE, (m) => { delete m.handed_over_in.tooling_writes.solid; })],
  // §0.3: the class D is the probability of belonging to is defined by what the
  // TASK declares, and no task declared anything until §141.
  // §4.5-d s in-class pairs, now that a task has built some.
  ['§6.4: in-class pairs keep their count unconditionally',
    (d) => editJson(d, join(REPAIR, 'pairs', 'in-class.json'), (o) => { o.pairs.pop(); })],
  ['§0.3: an in-class pair names a class the task declares',
    (d) => editJson(d, join(REPAIR, 'pairs', 'in-class.json'), (o) => { o.pairs[0].class = 'something-else'; })],
  ['§4.5-d: an in-class pair writes down the transformation it is',
    (d) => editJson(d, join(REPAIR, 'pairs', 'in-class.json'), (o) => { delete o.pairs[0].from; })],
  ['§4.5-d: the in-class pairs are spread evenly over the declared classes',
    (d) => editJson(d, join(REPAIR, 'pairs', 'in-class.json'), (o) => { o.pairs[0].class = o.pairs[2].class; })],
  // The drift case. tools/build-pairs.mjs refuses an edit whose text is not in
  // the file, but it runs once, by hand, when the pairs are authored; a
  // reference edited afterwards leaves a declaration that still parses, still
  // counts eight and still names declared classes, and no longer transforms
  // anything. Nothing was asking after that until the checker was.
  ['§4.5-d: an in-class pair whose edit no longer applies to the reference',
    (d) => editJson(d, join(REPAIR, 'pairs', 'in-class.json'), (o) => {
      const first = o.pairs[0];
      if (first.edits) first.edits[Object.keys(first.edits)[0]][0].from = 'text no reference carries';
      else first.from = 'text no reference carries';
    })],
  ['§4.5-d: an in-class pair that replaces text with itself',
    (d) => editJson(d, join(REPAIR, 'pairs', 'in-class.json'), (o) => {
      const first = o.pairs[0];
      if (first.edits) {
        const e = first.edits[Object.keys(first.edits)[0]][0];
        e.to = e.from;
      } else first.to = first.from;
    })],
  ['§4.5-d: a task outside the pair pool builds no pairs',
    (d) => { cpSync(join(d, REPAIR, 'pairs'), join(d, TRAP, 'pairs'), { recursive: true }); }],
  ['§0.3: a task in the pair pool declares its transformation classes',
    (d) => edit(d, NOTE, (m) => { delete m.transformation_classes; })],
  ['§4.5-d: a declared transformation class is one the normalizer claims to absorb',
    (d) => edit(d, NOTE, (m) => { m.transformation_classes.classes[0].id = 'whatever-i-like'; })],
  ['§0.3: the class is defined on artifacts read less their shipped test files',
    (d) => edit(d, NOTE, (m) => { delete m.transformation_classes.read_less_shipped_tests; })],
  ['§4.5-d: a class that does not split at pair_holdout', (d) => { /* the tree stands */ }, ['--m-neq', '9']],
  ['§4.5-d: a class declared not measurable states its ground and what follows', (d) => {
    edit(d, NOTE, (m) => { m.ships.d = { state: 'shipped', why: 'claimed' }; });
    writeFileSync(join(d, NOTE, 'pairs.json'), JSON.stringify({
      equivalent_in_class: Array(8).fill(0),
      equivalent_out_of_class: [],
      out_of_class_not_measurable: { why: '' },
      inequivalent: Array(10).fill(0),
    }));
  }],
  ['§4.5-d: a shipped pair set at the wrong counts', (d) => {
    edit(d, NOTE, (m) => { m.ships.d = { state: 'shipped', why: 'claimed' }; });
    writeFileSync(join(d, NOTE, 'pairs.json'), JSON.stringify({
      equivalent_in_class: Array(8).fill(0), equivalent_out_of_class: Array(7).fill(0), inequivalent: Array(10).fill(0),
    }));
  }],
  // Built on the trap task whose placement IS in the selection, and duplicated,
  // so that T_max is the ONLY rule the case breaks. Built on t-shortcut-panel it
  // also broke "a selected trap task is one the selection chose", and would have
  // gone on passing with the T_max check deleted.
  ['§6.4: more trap tasks selected than T_max', selectTwoTraps, ['--t-max', '4']],
];

function selectTwoTraps(d) {
  const second = join(d, SELECTED_TRAP + '-2');
  cpSync(join(d, SELECTED_TRAP), second, { recursive: true });
  // (f) IS LEFT AS THE TREE HAS IT for the real task — it ships the set
  // corpus/gold-sets.json holds, and a bare "shipped" block written here would
  // now be caught as a claim that came apart from the file. The copy is a task
  // the sets file has never heard of, so it defers (f) the way the pool tasks
  // do, which is a state stage 2 accepts.
  edit(d, SELECTED_TRAP, (m) => { m.selected = true; });
  edit(d, SELECTED_TRAP + '-2', (m) => {
    m.id = SELECTED_TRAP + '-2';
    m.selected = true;
    m.ships.f = { state: 'deferred', stage: 3, why: 'a copy this fixture invents; corpus/gold-sets.json holds no set for it, and §12 fixes (f) at Stage 3' };
    // A COPY IS NOT A MEASUREMENT. The copy inherits the original's gate claim,
    // and §3.6's check — that a task claiming gate 3 is one gate 3 was actually
    // run over — refuses it, correctly: catalog/panel.proposed.json's
    // gate3_task_set is read off tools/gate-results and no gate was ever run
    // over a task this fixture invents. The claim is dropped here rather than
    // the check being loosened, because the check is the one that would catch a
    // real task shipping an unmeasured gate.
    delete m.gate3;
  });
}

let failures = 0;

// Counted rather than computed. The total was `cases.length + 2` and stayed at
// 36 through a run of 37, because a check added outside the loop does not move
// cases.length — a self-test miscounting itself is the same defect class as an
// instrument returning a plausible green, and it was found by the count not
// moving when a check was added rather than by anything the run said.
let ran = 0;
function check(ok, okWhy, failWhy) {
  ran++;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures++; console.log(`FAIL  ${failWhy ?? okWhy}`); }
}

job(() => {}, [], (r) => [
  r.status === 0,
  'the task layer passes as it stands',
  'the task layer does not pass\n' + r.stdout + r.stderr,
]);

// A shortfall against §4.1's sixteen tasks is a debt and not a defect: the
// checker must print it and still return zero, or the task layer can never be
// green until it is complete and nothing else it checks can be trusted in the
// meantime.
//
// IT MAKES THE SHORTFALL RATHER THAN WAITING FOR ONE. This ran over the tree as
// it stood, which worked for as long as the matrix had a hole in it — and then
// §154 filled the last one and the control started failing, because there was
// no longer a shortfall to report. What it is testing is the CHECKER's
// behaviour on a shortfall, not the tree's, so it takes a selected task out of
// the matrix and reads the answer.
//
// A positive control that depends on the tree being incomplete stops working
// the day the tree is finished, which is the day it is least welcome. §148
// records the same shape from the other end: a check that never ran because
// nothing had wired its branch up.
job((d) => { edit(d, POOL, (m) => { m.selected = false; }); }, [], (r) => [
  r.status === 0 && /cells not yet filled/.test(r.stdout),
  'a shortfall against §4.1 is reported and does not fail the run',
  'the shortfall is not reported, or it failed the run\n' + r.stdout,
]);

// And the other half of the same claim: with no shortfall, nothing is reported
// and the run is still zero. Without this the case above would pass on a
// checker that printed the line unconditionally.
job(() => {}, [], (r) => [
  r.status === 0 && !/cells not yet filled/.test(r.stdout),
  'a filled matrix reports no shortfall and passes',
  'a shortfall was reported over a filled matrix, or the run failed\n' + r.stdout,
]);

// The positive control for §4.5-d s branch: in-class keeps its count
// unconditionally, out-of-class ships none of its pairs when the class is
// declared not measurable with a ground and a consequence, and M_neq stands.
// Without this the case above proves only that something is wrong somewhere.
job((d) => {
  edit(d, NOTE, (m) => { m.ships.d = { state: 'shipped', why: 'in-class and inequivalent, out-of-class declared not measurable' }; });
  writeFileSync(join(d, NOTE, 'pairs.json'), JSON.stringify({
    equivalent_in_class: Array(8).fill(0),
    equivalent_out_of_class: [],
    out_of_class_not_measurable: { why: 'independent authors and blinded double judgment cannot be supplied here', consequence: 'D is demoted for every framework by §5.2-D s instrument branch' },
    inequivalent: Array(10).fill(0),
  }));
  // The point of this control is the not-measurable BRANCH, not whether the
  // set was measured. check-tasks now asks a shipped (d) what measuring it
  // found, so the fixture carries that too — without it this control fails on
  // a rule it is not about, which is what it did the first time the new check
  // ran. And it asks WHICH pairs the measurement was of, so the block carries
  // the digest tools/record-pair-measurement.mjs would have written — the same
  // shape of failure, one rule later, the first time THAT check ran here.
  edit(d, NOTE, (m) => {
    const pairs_sha256 = digestOfPairs(join(d, NOTE));
    m.ships.d.measured = Object.fromEntries(['react', 'vue', 'svelte', 'solid', 'angular']
      .map((fw) => [fw, { in_class_holds: true, inequivalent_holds: true, pairs_sha256 }]));
  });
}, [], (r) => [
  r.status === 0,
  '§4.5-d: a pair set under the not-measurable branch is accepted',
  'the branch was refused\n' + r.stdout,
]);

// The positive control for the pair-pool membership rule. §4.5-d puts
// Comprehension outside the pool on its own ground — "code equivalence is not
// defined on it" — and §4.5's list of exemptions names trap tasks alone, which
// is what made this task's manifest and README both record (d) as owed. The
// rule is only worth having if the exemption is actually accepted.
job(() => {}, [], (r) => {
  const row = r.stdout.split('\n').find((l) => l.includes(COMP));
  return [
    r.status === 0 && /\bd~/.test(row ?? ''),
    "§4.5-d: a Comprehension task's (d) exemption is accepted",
    "the Comprehension task's (d) exemption was refused or is not shown as exempt\n" + (row ?? r.stdout),
  ];
});

// The positive control for the T_max case below: the SAME fixture, one higher,
// which must pass. Without it the case proves only that something is wrong with
// the fixture — and its first form did exactly that. It asserted that two
// selected trap tasks pass at the registered T_max, which held while the
// repository had one; the repository then grew four of its own, the fixture
// made five, and the control failed on a premise about the tree rather than on
// the rule. A control stated as a comparison does not go stale that way.
job(selectTwoTraps, ['--t-max', '5'], (r) => [
  r.status === 0,
  'the same selection passes one above T_max',
  'the T_max fixture is broken for another reason\n' + r.stdout,
]);

for (const [why, mutate, extra = []] of cases) {
  job(mutate, extra, (r) => [
    r.status === 1,
    `caught — ${why}`,
    `not caught (status ${r.status}) — ${why}\n${r.stdout}${r.stderr}`,
  ]);
}

// ---- §2.2's register, both sides of it --------------------------------------
//
// These name the MESSAGE and not just the exit code, because a mutated register
// can be caught by some other rule and leave this one asleep — which is the
// state four registers were actually in (audit §213).
//
// And the third mutates the SET rather than the manifest. A comparison that
// reads only the register would pass it, and a comparison that reads only the
// register is a comparison of a list with itself.
const REGISTER_RULE = '§2.2 the registered core assertions name the set the task grades';
const saysRule = (r) => (r.stdout + r.stderr).includes(REGISTER_RULE);

const replaceIn = (dir, rel, from, to) => {
  const p = join(dir, rel);
  const src = readFileSync(p, 'utf8');
  if (src.split(from).length - 1 !== 1) throw new Error(`the mutation's anchor is not unique in ${rel}`);
  writeFileSync(p, src.replace(from, () => to));
};

job((d) => { edit(d, NOTE, (m) => { m.core_assertions[0] = 'a wording no assertion of this task carries'; }); }, [], (r) => [
  r.status === 1 && saysRule(r),
  'caught — a register entry reworded away from what the task grades',
  'not caught — a register entry reworded away from what the task grades\n' + r.stdout + r.stderr,
]);

job((d) => { edit(d, NOTE, (m) => { m.core_assertions.pop(); }); }, [], (r) => [
  r.status === 1 && saysRule(r),
  'caught — a register that leaves out an assertion the task grades',
  'not caught — a register that leaves out an assertion the task grades\n' + r.stdout + r.stderr,
]);

job((d) => {
  replaceIn(d, join(NOTE, 'core', 'assertions.mjs'),
    "name: 'a note follows its item across a reorder'",
    "name: 'a note follows its item across a reorder, reworded in the set alone'");
}, [], (r) => [
  r.status === 1 && saysRule(r),
  'caught — the SET reworded away from the register, which a one-sided comparison would miss',
  'not caught — the set reworded away from the register\n' + r.stdout + r.stderr,
]);

// A CORE MOUNT READS THE SUBJECT'S COMPONENT IN EITHER EXPORT FORM (audit §221).
// Two ways back to the guess hole #24 records, and the rule is held to both: the
// strict named import restored, and the read kept with its fallback to the
// default export dropped — which the first half of the rule alone would pass.
// Since audit §259 the read is the loader's component(), and the fallback lives
// there.
const MOUNT_RULE = "§4.5-c a core mount reads the subject's component in either export form";
const saysMount = (r) => (r.stdout + r.stderr).includes(MOUNT_RULE);
// One anchor per line: the mounts carry CRLF, and an anchor spanning the break
// would match nothing — which replaceIn refuses rather than mutating nothing.
job((d) => {
  replaceIn(d, join(NOTE, 'core', 'react', 'mount.ts'),
    "const LISTED = component(await load(import.meta.glob('../src/NoteList.{tsx,ts,jsx,js}')), 'NoteList');",
    "import { NoteList } from '../src/NoteList';\r\nconst LISTED = NoteList;");
}, [], (r) => [
  r.status === 1 && saysMount(r),
  'caught — a mount that imports the component by name alone again',
  'not caught — a mount that imports the component by name alone\n' + r.stdout + r.stderr,
]);

job((d) => {
  replaceIn(d, join(NOTE, 'core', 'solid', 'mount.ts'), '  const c = (name ? m?.[name] : undefined) ?? m?.default;', '  const c = name ? m?.[name] : undefined;');
}, [], (r) => [
  r.status === 1 && saysMount(r),
  'caught — a read that kept its form and dropped the fallback to the default export',
  'not caught — a read with no fallback to the default export\n' + r.stdout + r.stderr,
]);

// A CORE MOUNT READS THE PAGE FROM THE LISTED MODULE OR THE SCAFFOLD'S ROOT
// COMPONENT (audit §259). Two ways back to the guess Stage 5's sonnet half paid
// for: the root dropped, and the root kept but the listed module kept whether or
// not it shows the page — the panel t-reload-key's runs made of it.
const PAGE_RULE = "§4.5-c a core mount reads the page from the listed module or the scaffold's root component";
const saysPage = (r) => (r.stdout + r.stderr).includes(PAGE_RULE);
job((d) => {
  replaceIn(d, join(NOTE, 'core', 'react', 'mount.ts'),
    "const ROOT = component(await load(import.meta.glob('../src/App.{tsx,ts,jsx,js}')), 'App');",
    'const ROOT = null;');
}, [], (r) => [
  r.status === 1 && saysPage(r),
  'caught — a mount that reads the listed module alone again',
  'not caught — a mount that reads the listed module alone\n' + r.stdout + r.stderr,
]);

job((d) => {
  replaceIn(d, join(NOTE, 'core', 'solid', 'mount.ts'), '    if (shows(m.host)) return m;', '    return m;');
}, [], (r) => [
  r.status === 1 && saysPage(r),
  'caught — a mount that keeps the listed module without looking for the page',
  'not caught — a mount that keeps the listed module without looking for the page\n' + r.stdout + r.stderr,
]);

// A FILE A PROMPT NAMES IS IN THE TREE THE TASK HANDS OVER, AND A STARTING
// TREE A TASK SHIPS IS THE ONE ITS RUN GETS (audit §224). Three ways back to
// what p14 and p13 found — the given list dropped, a given path the reference
// does not carry, a variant naming a file nothing hands over — and one for the
// start tree the pair spec does not name, which is how the L4 trap lost its own.
const GIVEN_RULE = '§4.5-c a file the prompt names is in the tree the task hands over';
const START_RULE = '§9-4 the starting tree a task ships is the tree its run is handed';
const says = (rule) => (r) => (r.stdout + r.stderr).includes(rule);
const TALLY = 't-tally-board';
job((d) => edit(d, TALLY, (m) => { delete m.given; }), [], (r) => [
  r.status === 1 && says(GIVEN_RULE)(r),
  'caught — a Generation task whose variants name src/lib/tally.ts, handed the bare scaffold again',
  'not caught — the given list dropped\n' + r.stdout + r.stderr,
]);
job((d) => edit(d, TALLY, (m) => { m.given = [...m.given, 'src/lib/nowhere.ts']; }), [], (r) => [
  r.status === 1 && says(GIVEN_RULE)(r),
  'caught — a given path the reference edition does not carry',
  'not caught — a given path with nothing to lay\n' + r.stdout + r.stderr,
]);
job((d) => {
  const v = join(d, NOTE, 'variants', 'v1.md');
  writeFileSync(v, readFileSync(v, 'utf8') + '\n`src/lib/nowhere.ts` is already in the tree.\n');
}, [], (r) => [
  r.status === 1 && says(GIVEN_RULE)(r),
  'caught — a variant naming a file the tree the task hands over does not hold',
  'not caught — a variant naming a file nothing hands over\n' + r.stdout + r.stderr,
]);
job((d) => {
  mkdirSync(join(d, NOTE, 'start', 'react', 'files'), { recursive: true });
  writeFileSync(join(d, NOTE, 'start', 'react', 'files', 'TASK.md'), 'a starting tree no pair spec names\n');
}, [], (r) => [
  r.status === 1 && says(START_RULE)(r),
  'caught — a starting tree the task ships and the pair spec does not hand over',
  'not caught — a starting tree the run never gets\n' + r.stdout + r.stderr,
]);

// A CORE RUNNER RESOLVES THE SCAFFOLD'S ALIAS (audit §225): the vue alias and
// the svelte one, each dropped from one runner. One anchor per line, the
// configs carrying CRLF.
const ALIAS_RULE = "§4.5-c a core runner resolves the alias the framework's frozen scaffold defines";
job((d) => {
  replaceIn(d, join(NOTE, 'core', 'vue', 'vitest.config.ts'),
    "  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },", '');
}, [], (r) => [
  r.status === 1 && says(ALIAS_RULE)(r),
  "caught — a vue core runner that cannot resolve '@' again",
  "not caught — a vue core runner without '@'\n" + r.stdout + r.stderr,
]);
job((d) => {
  replaceIn(d, join(TALLY, 'core', 'svelte', 'vitest.config.ts'),
    ", alias: { $lib: fileURLToPath(new URL('../src/lib', import.meta.url)) } },", ' },');
}, [], (r) => [
  r.status === 1 && says(ALIAS_RULE)(r),
  "caught — a svelte core runner that cannot resolve '$lib' again",
  "not caught — a svelte core runner without '$lib'\n" + r.stdout + r.stderr,
]);

// THE ANGULAR CORE RUNNER AND THE RADIO SETUP (audit §332): Angular's transform taken
// out of one runner, and a prompt that comes to speak of radio buttons over core sets
// that carry no setup for them.
const JIT_RULE = '§4.5-c the angular core runner compiles the forms ng build compiles';
const RADIO_RULE = '§4.5-c a task with radio buttons is graded where :checked names the button that is checked';
job((d) => replaceIn(d, join(NOTE, 'core', 'angular', 'vitest.config.ts'), 'before: [angularJitApplicationTransform(p)]', 'before: []'), [], (r) => [
  r.status === 1 && says(JIT_RULE)(r),
  "caught — an angular core runner without Angular's JIT transform again",
  'not caught — an angular core runner that cannot compile input()\n' + r.stdout + r.stderr,
]);
job((d) => writeFileSync(join(d, NOTE, 'variants', 'v1.md'), `${readFileSync(join(d, NOTE, 'variants', 'v1.md'), 'utf8')}\nEach note is chosen by a radio button.\n`), [], (r) => [
  r.status === 1 && says(RADIO_RULE)(r),
  'caught — a task that comes to offer radio buttons with no radio setup in its core set',
  'not caught — radio buttons with no radio setup\n' + r.stdout + r.stderr,
]);

// A VALUE THE CORE SET FIXES REACHES THE SUBJECT (audit §227): t-due-dates's
// TODAY taken out of one edition's starting tree again, handed over at a day
// the core set does not fix, and — the other direction — taken out while every
// variant states the day, which the rule accepts as reaching the subject.
const FIXED_RULE = '§4.5-c a value the core set fixes, which the reference defines, reaches the subject';
const DUE = 't-due-dates';
const DUE_PLAN = (fw) => join(DUE, 'start', fw, 'files', 'src', 'lib', 'plan.ts');
job((d) => replaceIn(d, DUE_PLAN('react'), "export const TODAY = '2026-03-15';", ''), [], (r) => [
  r.status === 1 && says(FIXED_RULE)(r),
  "caught — t-due-dates's react starting tree without the day its core set fixes",
  'not caught — a starting tree without TODAY\n' + r.stdout + r.stderr,
]);
job((d) => replaceIn(d, DUE_PLAN('vue'), "export const TODAY = '2026-03-15';", "export const TODAY = '2026-06-01';"), [], (r) => [
  r.status === 1 && says(FIXED_RULE)(r),
  'caught — a starting tree that hands over a different day from the one the core set fixes',
  'not caught — TODAY handed over at the wrong day\n' + r.stdout + r.stderr,
]);
job((d) => {
  replaceIn(d, DUE_PLAN('solid'), "export const TODAY = '2026-03-15';", '');
  for (const v of ['v1.md', 'v2.md']) append(d, join(DUE, 'variants', v), '\nThe page treats 2026-03-15 as today.\n');
}, [], (r) => [
  !says(FIXED_RULE)(r),
  'accepted — the day left out of the tree but stated by every variant reaches the subject',
  'refused — a day every variant states was counted as not reaching the subject\n' + r.stdout + r.stderr,
]);

// A MARK THE PROMPT PUTS ON AN ELEMENT IS READ ON THAT ELEMENT (audit §228):
// t-due-dates's core read taken back to the descendant alone, and the other
// direction — a variant that puts a mark on the row of a task whose core reads
// it below the row only, which is t-show-detail's read with its variant's
// sentence rewritten to "carries".
const MARK_RULE = '§4.5-c a mark the prompt puts on an element is read on that element as well as below it';
job((d) => replaceIn(d, join(DUE, 'core', 'assertions.mjs'),
  "r.matches('[data-overdue]') || r.querySelector('[data-overdue]') !== null",
  "r.querySelector('[data-overdue]') !== null"), [], (r) => [
  r.status === 1 && says(MARK_RULE)(r),
  "caught — t-due-dates's core set reading the row's mark below the row alone again",
  'not caught — a mark the prompt puts on the row, read only below it\n' + r.stdout + r.stderr,
]);
job((d) => append(d, join('t-show-detail', 'variants', 'v1.md'),
  '\nA row that is open carries `[data-detail]`.\n'), [], (r) => [
  r.status === 1 && says(MARK_RULE)(r),
  'caught — a variant that puts a mark on the row, over a core set that reads it below the row only',
  'not caught — a prompt placing the mark on the row with a descendant-only read\n' + r.stdout + r.stderr,
]);

// ---- tools/build-pairs.mjs's typecheck --------------------------------------
//
// A DIFFERENT INSTRUMENT, SO A DIFFERENT DRIVER. Everything above drives
// check-tasks over a mutated tree. These drive build-pairs, which refuses to
// build a pair whose variant does not compile. The three cases are the three
// variants that were actually written, built, measured over ten minutes, and
// only then found broken — reconstructed here, so that the refusal is a
// property of the tool rather than of the afternoon it was added.
//
// Each copies ONE task rather than the whole layer: build-pairs reads one.
const BUILD = join(HERE, 'build-pairs.mjs');

const buildJobs = [];
const buildJob = (why, mutate) => { buildJobs.push({ why, mutate }); };

async function oneTask(id) {
  const dir = join(work, 'build-' + n++);
  await cp(join(TASKS, id), join(dir, id), { recursive: true, filter: skipVariants });
  return dir;
}

function runBuild(dir, id) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [BUILD, id, '--tasks', dir]);
    let stdout = '', stderr = '';
    child.stdout.on('data', (b) => { stdout += b; });
    child.stderr.on('data', (b) => { stderr += b; });
    child.on('close', (status) => resolve({ status, stdout, stderr }));
  });
}

/** Repoint one pair's edit, in whichever of the two files holds it. */
function repoint(dir, id, pairId, from, to) {
  for (const rel of ['in-class.json', 'inequivalent.json']) {
    const path = join(dir, id, 'pairs', rel);
    if (!existsSync(path)) continue;
    const o = JSON.parse(readFileSync(path, 'utf8'));
    const pair = o.pairs.find((x) => x.id === pairId);
    if (!pair) continue;
    pair.from = from;
    pair.to = to;
    writeFileSync(path, JSON.stringify(o, null, 2));
    return;
  }
  throw new Error('no pair ' + pairId);
}

// t-basket's ne-05, as first written: the edit stopped reading a parameter and
// did not say so. noUnusedParameters refuses it, so the variant that was meant
// to be inequivalent-and-buildable was only inequivalent.
buildJob('a variant that quietly stops reading a parameter', (d) => {
  repoint(d, POOL, 'ne-06',
    'return notes.filter((n) => n.id !== id);',
    'return notes.slice(1);');
});

// t-basket's ne-05, as first repaired: two STATEMENTS put where the from was an
// EXPRESSION. The object literal stopped parsing, and nothing said so until the
// build.
buildJob('a variant that puts statements in an expression position', (d) => {
  repoint(d, POOL, 'ne-01',
    'text: text.trim()',
    'text: void 0;\n  return text.trim()');
});

// t-saved-notes' p-04, as first written: an "independent statement reordering"
// that moved a TYPE GUARD. The narrowing the following line depended on was not
// there any more. Independent-statement-reordering is a claim about data flow,
// and a guard IS data flow: what it produces is a narrower type, which the next
// statement reads as surely as it would read a variable.
buildJob('an in-class reordering that moves a type guard away from its use', (d) => {
  repoint(d, POOL, 'p-04',
    '  if (!Array.isArray(held)) return null;\n  const ok = held.every(',
    '  const isList = Array.isArray(held);\n  if (!isList) return null;\n  const ok = held.every(');
});

// One lane per core, less one for the copying, and never fewer than two. The
// cases share nothing: each has its own copy of the tree and its own checker
// process, so the only thing lanes change is how long it takes.
const LANES = Math.max(2, Math.min(8, (availableParallelism?.() ?? 4) - 1));
const answers = new Array(jobs.length);
let next = 0;
await Promise.all(Array.from({ length: LANES }, async () => {
  for (;;) {
    const i = next++;
    if (i >= jobs.length) return;
    const { mutate, extra, verify } = jobs[i];
    const d = await freshAsync();
    mutate(d);
    answers[i] = verify(await runAsync(d, extra));
  }
}));

// Printed in the order they were written and not the order they finished, so
// the output of a parallel run and a serial one are the same file.
for (const [ok, okWhy, failWhy] of answers) check(ok, okWhy, failWhy);


// The build jobs, after the lane loop: each spawns tsc, which is the one thing
// in this file that is not cheap.
const buildAnswers = [];
{
  const positive = await oneTask(POOL);
  const first = await runBuild(positive, POOL);
  buildAnswers.push([
    first.status === 0 && /typecheck: \d+ distinct edited file/.test(first.stdout),
    'build-pairs typechecks what it builds, and this task s variants compile',
    'the unmutated pool task did not build clean (status ' + first.status + ')\n' + first.stdout + first.stderr,
  ]);
  for (const { why, mutate } of buildJobs) {
    const d = await oneTask(POOL);
    mutate(d);
    const out = await runBuild(d, POOL);
    buildAnswers.push([
      out.status !== 0 && /do not typecheck/.test(out.stderr + out.stdout),
      'refused — ' + why,
      'NOT refused (status ' + out.status + ') — ' + why + '\n' + out.stdout + out.stderr,
    ]);
  }
}
for (const [ok, okWhy, failWhy] of buildAnswers) check(ok, okWhy, failWhy);

if (existsSync(work)) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
