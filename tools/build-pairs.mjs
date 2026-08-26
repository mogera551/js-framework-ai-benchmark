#!/usr/bin/env node
// Build a task's in-class equivalence pairs from the transformations it declares.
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
for (const pair of decl.pairs) {
  if (!declared.has(pair.class)) {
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
  built.push({ id: pair.id, class: pair.class, where, why: pair.why });
  console.log(`built: ${pair.id}  ${pair.class}  ${where}`);
}

const byClass = {};
for (const b of built) byClass[b.class] = (byClass[b.class] ?? 0) + 1;

writeFileSync(join(taskDir, 'pairs', 'built.json'), JSON.stringify({
  _what: 'What tools/build-pairs.mjs produced from pairs/in-class.json. One variant tree per pair per framework; the second member of each pair is the reference implementation itself.',
  task: taskId,
  frameworks,
  pairs: built,
  per_class: byClass,
  variants: built.length * frameworks.length,
}, null, 2) + LF);

console.log(`\n${built.length} pairs x ${frameworks.length} frameworks = ${built.length * frameworks.length} variant trees`);
for (const [k, v] of Object.entries(byClass)) console.log(`  ${k}: ${v}`);
