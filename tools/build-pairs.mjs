#!/usr/bin/env node
// Build a task's equivalence pairs from the transformations it declares.
//
//   node tools/build-pairs.mjs <task-id>
//
// §4.5-d builds the eight in-class pairs "from the meaning-preserving
// transformations the AST normalizer claims to absorb", and §0.3 defines the
// class those pairs live in as the artifacts equivalent to the reference
// implementation "under THE TASK'S DECLARED meaning-preserving transformation
// classes". So a pair here is (the reference, the reference with one declared
// transformation applied), and the transformation itself is written down in
// tasks/<task>/pairs/in-class.json rather than left to be inferred from the
// result. The edit is the claim.
//
// Each variant is a full tree, per framework, because that is what an artifact
// is. What differs from the reference is one file.
//
// This tool does not decide whether a transformation preserved meaning. That is
// tools/measure-pairs.mjs, which runs the task's core acceptance set against
// every variant — the instrument §3.6's gate 3 already runs, applied to the
// side of the pair that is not the reference.
//
// It also builds the INEQUIVALENT ten, from tasks/<task>/pairs/inequivalent.json,
// in the same way and into the same place. Those are the other side of the
// judge's sample (§4.5-d, §5.2-D): artifacts that are not in the reference's
// class. They carry no transformation class — belonging to none is what makes
// them inequivalent — and they name the core assertion they break instead, which
// measure-pairs.mjs then checks by requiring the core set to fail on them.

import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CR = String.fromCharCode(13), LF = String.fromCharCode(10);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const taskId = process.argv[2];
if (!taskId) {
  console.error('usage: node tools/build-pairs.mjs <task-id>');
  process.exit(2);
}

const taskDir = join(ROOT, 'tasks', taskId);
const declPath = join(taskDir, 'pairs', 'in-class.json');
if (!existsSync(declPath)) {
  console.error(`no ${declPath} — the transformations a pair set is built from are declared, not inferred`);
  process.exit(2);
}

const decl = JSON.parse(readFileSync(declPath, 'utf8'));

// The inequivalent side, where a task has authored it. Optional: a task may
// hold its in-class class alone while the other two are still owed, which is
// the state every task in the pool was in until one of them was not.
const neqPath = join(taskDir, 'pairs', 'inequivalent.json');
const neq = existsSync(neqPath) ? JSON.parse(readFileSync(neqPath, 'utf8')) : { pairs: [] };
const manifest = JSON.parse(readFileSync(join(taskDir, 'task.json'), 'utf8'));
const declared = new Set((manifest.transformation_classes?.classes ?? []).filter((c) => c.declared).map((c) => c.id));
const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
const frameworks = (panel.proposed ?? []).map((f) => f.framework);

if (declared.size === 0) {
  console.error(`${taskId} declares no transformation classes (§0.3), so there is nothing to build pairs from`);
  process.exit(2);
}

const read = (p) => readFileSync(p, 'utf8').split(CR + LF).join(LF);

const built = [];
const builtNeq = [];
for (const pair of [...decl.pairs, ...neq.pairs]) {
  const inClass = pair.class !== undefined;
  if (inClass && !declared.has(pair.class)) {
    console.error(`${pair.id}: class ${JSON.stringify(pair.class)} is not one this task declares`);
    process.exit(1);
  }
  for (const fw of frameworks) {
    const from = join(taskDir, 'reference', fw, 'files');
    const to = join(taskDir, 'pairs', 'variants', pair.id, fw, 'files');
    if (existsSync(to)) rmSync(to, { recursive: true, force: true });
    mkdirSync(dirname(to), { recursive: true });
    cpSync(from, to, { recursive: true });

    // A pair whose task keeps its logic framework-free states one edit and it
    // lands identically in every tree. A task whose logic is in the component
    // has to state one per framework, and may need more than one replacement
    // to make a single transformation - renaming a binding that a template
    // also mentions is one rename in two places. Both shapes are declared;
    // neither is inferred.
    const edits = pair.edits ? pair.edits[fw] : [{ file: pair.file, from: pair.from, to: pair.to }];
    if (!edits || edits.length === 0) {
      console.error(`${pair.id}: no edit declared for ${fw}`);
      process.exit(1);
    }
    for (const edit of edits) {
      const path = join(to, edit.file);
      const before = read(path);
      if (!before.includes(edit.from)) {
        console.error(`${pair.id}/${fw}: the text it transforms is not in ${edit.file}`);
        process.exit(1);
      }
      const after = before.replace(edit.from, () => edit.to);
      if (after === before) {
        console.error(`${pair.id}/${fw}: the transformation changed nothing, which is not a transformation`);
        process.exit(1);
      }
      writeFileSync(path, after);
    }
  }
  const where = pair.edits ? 'per framework' : pair.file;
  if (inClass) {
    built.push({ id: pair.id, class: pair.class, where, why: pair.why });
    console.log(`built: ${pair.id}  ${pair.class}  ${where}`);
  } else {
    builtNeq.push({ id: pair.id, breaks: pair.breaks, where, why: pair.why });
    console.log(`built: ${pair.id}  inequivalent — breaks "${pair.breaks}"`);
  }
}

const byClass = {};
for (const b of built) byClass[b.class] = (byClass[b.class] ?? 0) + 1;

writeFileSync(join(taskDir, 'pairs', 'built.json'), JSON.stringify({
  _what: 'What tools/build-pairs.mjs produced from pairs/in-class.json and pairs/inequivalent.json. One variant tree per pair per framework; the second member of each pair is the reference implementation itself.',
  task: taskId,
  frameworks,
  pairs: built,
  per_class: byClass,
  inequivalent: builtNeq,
  variants: (built.length + builtNeq.length) * frameworks.length,
}, null, 2) + LF);

// ---- and the pair set itself, which is what §4.5-d's (d) deliverable is ------
//
// pairs.json is NOT authored. It is the three classes put together from the two
// files that are authored — pairs/in-class.json and pairs/inequivalent.json —
// plus the out-of-class class's not-measurable declaration, whose ground is the
// same for every task in the pool and is stated once here rather than copied
// into each. A hand-written pairs.json would be a third place the counts live,
// and the first attempt at this repository's was exactly that: it duplicated
// eight pairs that already existed, under different ids, with the file paths
// resolved against the wrong root.
if (neq.pairs.length) {
  writeFileSync(join(taskDir, 'pairs.json'), JSON.stringify({
    _what: "§4.5-d's equivalence pair set for this task: the sample the D judge's conformance verdict is taken on (§5.2-D). §0.3 defines the class as the artifacts equivalent to the reference under THE TASK'S DECLARED transformation classes, which task.json declares; the judge is a measurement instrument for that class rather than its definition.",
    _built_not_written: 'tools/build-pairs.mjs assembles this from pairs/in-class.json and pairs/inequivalent.json. Editing it by hand puts the counts in a third place; edit those two and run the tool.',
    _measured_by: 'tools/measure-pairs.mjs, per framework, from tools/pair-specs/. It requires the core acceptance set to PASS on every in-class variant and to FAIL on every inequivalent one.',
    task: taskId,
    equivalent_in_class: decl.pairs,
    equivalent_out_of_class: [],
    out_of_class_not_measurable: {
      why: "§4.5-d's out-of-class pairs are \"idiomatic alternative solutions produced by independent authors and adjudicated equivalent under blinded double judgment\". Neither half can be supplied here: the alternatives would come from the hand that wrote the reference, and the adjudication would be that hand judging its own reading. Authoring them anyway would produce pairs shaped like the deliverable that measure nothing.",
      consequence: "The class is declared not measurable for the version. θ_D is judged on the in-class class alone and D is demoted for every framework by §5.2-D's instrument branch. §4.5-d registers this branch rather than leaving it to collide with the exact-count rule, and the demotion follows from the class being unvalidated rather than from the pool being short.",
    },
    inequivalent: neq.pairs,
  }, null, 2) + LF);
  console.log('wrote pairs.json: the three classes, assembled from the two that are authored');
}

const total = built.length + builtNeq.length;
console.log(`\n${total} pairs x ${frameworks.length} frameworks = ${total * frameworks.length} variant trees`);
for (const [k, v] of Object.entries(byClass)) console.log(`  ${k}: ${v}`);
if (builtNeq.length) console.log(`  inequivalent: ${builtNeq.length}`);
