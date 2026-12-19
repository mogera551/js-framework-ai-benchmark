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

import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--tasks'], boolean: ['--no-typecheck'], positionals: 1 });

const CR = String.fromCharCode(13), LF = String.fromCharCode(10);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const args = process.argv.slice(2);
const flagValues = new Set(args.flatMap((a, i) => (a === '--tasks' ? [args[i + 1]] : [])));
const taskId = args.find((a) => !a.startsWith('--') && !flagValues.has(a));
if (!taskId) {
  console.error('usage: node tools/build-pairs.mjs <task-id>');
  process.exit(2);
}

// --tasks <dir> points the tool at a copy of the task layer rather than the
// one in the repository, so tools/test-tasks.mjs can drive it over a mutated
// tree the way it drives check-tasks. The panel is still read from ROOT: the
// frameworks are frozen and are not a property of the copy.
const tasksRoot = (() => {
  const i = args.indexOf('--tasks');
  return i >= 0 && args[i + 1] ? args[i + 1] : join(ROOT, 'tasks');
})();
const taskDir = join(tasksRoot, taskId);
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

// ---- and whether the variants parse and typecheck ---------------------------
//
// WHY THIS RUNS HERE AND NOT IN measure-pairs. A variant that does not compile
// is worthless in both classes: an in-class one cannot show meaning preserved,
// and an inequivalent one is inequivalent for a reason the judge never sees,
// since a judge reads artifacts rather than running them. measure-pairs already
// reports it — but it reports it after scaffolding, installing and building
// eighteen trees, which is ten minutes to learn something tsc says in three
// seconds. Three variants in this repository were written, built, measured and
// found broken in exactly that order:
//
//   t-basket ne-05    TS6133  a parameter quietly stopped being read
//   t-basket ne-05    TS1005  a repair put two STATEMENTS where the from was an
//                             EXPRESSION, and the object literal stopped parsing
//   t-saved-notes p-04 TS2339 an "independent statement reordering" moved a TYPE
//                             GUARD, and the narrowing the next line depended on
//                             was not there any more
//
// The third is the one worth keeping: independent-statement-reordering is a
// claim about data flow, and a guard is data flow — what it produces is a
// narrower type, which the following statement reads as surely as a variable.
//
// WHAT IT CHECKS AND WHAT IT CANNOT. One tsc program over every edited file,
// deduplicated by content, so a framework-free module edited identically in five
// trees is checked once. Errors that only say an import could not be resolved
// are dropped: this is a check on the edited file and not on the scaffold, whose
// packages are not installed here. So a component file that leans on its
// framework's types is checked shallowly, and a framework-free module — which is
// what the pool tasks keep their logic in — is checked as the build would.
// Passing here is not the build passing. Failing here is the build failing.
// HOW IT FINDS A COMPILER, AND WHAT IT DOES WHEN IT CANNOT. The first version
// of this check spawned npx.cmd with shell:false, which Node 22 refuses with
// EINVAL — so tsc never ran, stdout was empty, no line matched /error TS/, and
// the tool printed "18 distinct edited file(s), no errors" over ninety variants
// it had not looked at. It was green for four tasks before the self-test's
// negative controls said otherwise. THAT IS THE THIRD TIME IN THIS REPOSITORY
// THAT A GREEN MEANT NOTHING WAS LOOKED AT, so this one refuses rather than
// passes when it cannot run: no compiler is a failure of the check and not an
// absence of errors.
function findTsc() {
  const tried = [];
  const candidates = [join(ROOT, 'node_modules', 'typescript', 'lib', 'tsc.js')];
  // npx keeps its own copies, and this repository declares typescript in
  // package.json without vendoring it. Using one of those is better than
  // refusing; saying which keeps the version from being a thing nobody names.
  for (const base of [
    join(homedir(), 'AppData', 'Local', 'npm-cache', '_npx'),
    join(homedir(), '.npm', '_npx'),
  ]) {
    if (!existsSync(base)) continue;
    for (const d of readdirSync(base)) {
      candidates.push(join(base, d, 'node_modules', 'typescript', 'lib', 'tsc.js'));
    }
  }
  for (const c of candidates) {
    tried.push(c);
    if (existsSync(c)) return { path: c, tried };
  }
  return { path: null, tried };
}

if (!args.includes('--no-typecheck')) {
  // Deduplicated by CONTENT: a framework-free module edited identically in five
  // trees is one file to check and not five. A task whose logic lives in the
  // component states an edit per framework, and those are five distinct files.
  const seen = new Map();
  for (const pair of [...decl.pairs, ...neq.pairs]) {
    for (const fw of frameworks) {
      const edits = pair.edits ? pair.edits[fw] : [{ file: pair.file }];
      for (const edit of edits ?? []) {
        const path = join(taskDir, 'pairs', 'variants', pair.id, fw, 'files', edit.file);
        if (!existsSync(path) || !/\.(ts|tsx)$/.test(path)) continue;
        const key = readFileSync(path, 'utf8');
        if (!seen.has(key)) seen.set(key, { path, pairs: new Set() });
        seen.get(key).pairs.add(pair.id);
      }
    }
  }
  const files = [...seen.values()];
  if (files.length) {
    const tsc = findTsc();
    if (!tsc.path) {
      console.error(LF + 'no typescript to check the variants with. Looked in:');
      for (const t of tsc.tried.slice(0, 4)) console.error('  ' + t);
      console.error('Run npm install at the repository root, or pass --no-typecheck');
      console.error('and accept that the variants are unchecked until they are built.');
      process.exit(1);
    }
    const { spawnSync } = await import('node:child_process');
    const run = spawnSync(process.execPath, [
      tsc.path, '--noEmit', '--skipLibCheck', '--strict',
      '--noUnusedLocals', '--noUnusedParameters', '--target', 'es2022',
      '--module', 'esnext', '--moduleResolution', 'bundler', '--jsx', 'react-jsx',
      ...files.map((f) => f.path),
    ], { encoding: 'utf8', cwd: ROOT, maxBuffer: 32 * 1024 * 1024 });

    // Errors that only say an import could not be resolved are dropped: this
    // checks the edited file and not the scaffold, whose packages are not
    // installed here. So a component file leaning on its framework's types is
    // checked shallowly, and a framework-free module as the build would.
    const noise = /Cannot find module|Could not find a declaration file|JSX element implicitly has type/;
    const all = String(run.stdout ?? '').concat(String(run.stderr ?? '')).split(/\r?\n/);
    const lines = all.filter((l) => /error TS/.test(l) && !noise.test(l));

    // The check malfunctioning and the check passing look the same from outside
    // unless this is here. tsc exits 0 clean, 1 with diagnostics, and 2 when it
    // did not understand its own arguments.
    if (run.error || (run.status !== 0 && lines.length === 0)) {
      const said = run.error ? run.error.code : 'exit ' + run.status;
      console.error(LF + 'the typecheck did not run (' + said + ')');
      console.error(all.filter(Boolean).slice(0, 6).map((l) => '  ' + l).join(LF));
      process.exit(1);
    }

    // tsc reports paths relative to its cwd, so both ends are resolved before
    // they are compared. Matching on the raw string left every error unblamed.
    // AND ON WINDOWS THE COMPARISON IGNORES CASE (audit §243): ROOT carries the
    // drive letter of the cwd the process was started in, which can be `c:`,
    // while a path under os.tmpdir() carries `C:`, so the two resolutions of
    // one file differed and every error went unblamed again — test-tasks'
    // three build refusals failed on a lower-case cwd and on nothing else.
    const keyOf = (p) => (process.platform === 'win32' ? p.toLowerCase() : p);
    const byPath = new Map(files.map((f) => [keyOf(resolve(f.path)), f]));
    const blamed = new Set();
    for (const line of lines) {
      const where = /^(.*?)\((\d+),(\d+)\): error TS/.exec(line);
      const hit = where ? byPath.get(keyOf(resolve(ROOT, where[1]))) : undefined;
      for (const id of hit?.pairs ?? []) blamed.add(id);
      console.error('  ' + line.trim());
    }
    if (lines.length && !blamed.size) {
      console.error(LF + 'the typecheck found errors it could not attribute to a pair.');
      process.exit(1);
    }
    if (blamed.size) {
      console.error(LF + blamed.size + ' pair(s) do not typecheck: ' + [...blamed].sort().join(', '));
      console.error('Fix them before measuring. A variant that does not compile measures nothing.');
      process.exit(1);
    }
    const which = tsc.path.includes('_npx') ? 'npx-cached' : 'local';
    console.log('typecheck: ' + files.length + ' distinct edited file(s), no errors (' + which + ' tsc)');
  }
}
