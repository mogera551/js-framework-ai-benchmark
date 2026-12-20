#!/usr/bin/env node
// Build the repository-shipped tests of the tasks 1.1 scores, from their core sets
// (carry-forward 23, issue #22, audit §294 and §303).
//
//   node tools/build-shipped-tests.mjs [--task <id>] [--check]
//
// §4.5-c has every task ship tests the agent can run (exec.test), and until 1.1 only
// the two Repair tasks did: the other twelve code tasks carried a README under
// shipped/<framework>/ saying which of the core assertions would ship. That README
// is the specification here, registered in the task's manifest as
// runner_manifest.shipped_assertions — the core assertions' names, in order.
//
// WHAT IS WRITTEN, PER TASK AND FRAMEWORK. Two parts, laid by tools/harness.mjs at
// handover:
//
//   shipped/<fw>/files/   laid into the working tree; what the agent reads and runs.
//     tests/assertions.mjs      the core set's assertions file cut down to the shipped
//                               ones: every other entry of CORE removed, then every
//                               top-level helper nothing kept refers to, then every
//                               comment, then the assertions' own unmount() calls.
//                               The core file's comments say what a trap turns on,
//                               and a core-only assertion's name says what it checks.
//     tests/shipped-<n>.test.*  one file per shipped assertion. vitest runs each file
//                               in its own environment, so nothing is torn down in
//                               view of the agent.
//     tests/vitest.config.ts    the runner manifest (§9-4), the core set's config with
//                               __core__ read as tests and its setup in __shipped__.
//   shipped/<fw>/harness/ laid beside the tree as __shipped__/, which the agent can
//     neither read nor write and the snapshot does not hold, as __core__ is: the
//     framework's mounting shim and its setup, as the core set has them. The shim
//     tears down a candidate that does not show the page, through the framework's
//     own unmount or dispose; a trap whose norm is about teardown would be pointed at
//     by that plumbing, and §4.3 holds everything the agent reads to the words the
//     prompt avoids (tools/check-tasks.mjs).
//
// The core-only assertions — a trap's or a race's point — never reach the tree, as
// audit §294 decided. Where cutting the core file down cannot keep a norm's words
// out (t-shout-box's helpers read and set what the box holds), the task carries
// shipped/assertions.mjs written by hand, and its CORE must hold exactly the names
// the manifest registers. --check rebuilds into memory and fails where a committed file
// differs.
//
// Exit status: 0 when every task built (or matched), 1 when one did not, 2 on usage
// error.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { guardArgs } from './lib/cli.mjs';
import { taskMemberPath, withheldRoot } from './lib/withheld.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'];
const printer = ts.createPrinter({ removeComments: true, newLine: ts.NewLineKind.LineFeed });

/** The names a statement declares at the top level. */
function declared(st) {
  if (ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)) return st.name ? [st.name.text] : [];
  if (ts.isVariableStatement(st)) return st.declarationList.declarations.flatMap((d) => (ts.isIdentifier(d.name) ? [d.name.text] : []));
  return [];
}

/** Every identifier a node mentions. */
function mentions(node, out = new Set()) {
  if (ts.isIdentifier(node)) out.add(node.text);
  // forEachChild stops at the first callback that returns a truthy value, so this
  // one returns nothing.
  ts.forEachChild(node, (c) => { mentions(c, out); });
  return out;
}

/**
 * The core assertions file cut down to the named assertions, unused helpers and
 * comments removed. Throws where a name is not an assertion of the file.
 */
export function shippedAssertions(src, names) {
  const sf = ts.createSourceFile('assertions.mjs', src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const coreStatement = sf.statements.find((st) => declared(st).includes('CORE'));
  const decl = coreStatement?.declarationList?.declarations?.find((d) => d.name.text === 'CORE');
  if (!decl || !ts.isArrayLiteralExpression(decl.initializer)) throw new Error('no array CORE in the assertions file');
  const nameOf = (el) => {
    if (!ts.isObjectLiteralExpression(el)) return null;
    const p = el.properties.find((x) => x.name && x.name.text === 'name');
    return p && ts.isStringLiteralLike(p.initializer) ? p.initializer.text : null;
  };
  const all = decl.initializer.elements.map(nameOf);
  const missing = names.filter((n) => !all.includes(n));
  if (missing.length) throw new Error(`not assertions of the core set: ${missing.join('; ')}`);
  const keep = new Set(names);
  // Keep what the kept assertions reach, statement by statement, to a fixed point.
  const kept = new Set([coreStatement]);
  const byName = new Map();
  for (const st of sf.statements) for (const n of declared(st)) byName.set(n, st);
  const keptElements = decl.initializer.elements.filter((el) => keep.has(nameOf(el)));
  let frontier = keptElements.flatMap((el) => [...mentions(el)]);
  while (frontier.length) {
    const next = [];
    for (const id of frontier) {
      const st = byName.get(id);
      if (st && !kept.has(st)) { kept.add(st); next.push(...mentions(st)); }
    }
    frontier = next;
  }
  const statements = sf.statements
    .filter((st) => ts.isImportDeclaration(st) || kept.has(st))
    .map((st) => (st !== coreStatement ? st : ts.factory.updateVariableStatement(st, st.modifiers, ts.factory.updateVariableDeclarationList(st.declarationList, [
      ts.factory.updateVariableDeclaration(decl, decl.name, decl.exclamationToken, decl.type, ts.factory.updateArrayLiteralExpression(decl.initializer, keptElements)),
    ]))));
  const out = printer.printFile(withoutUnmountCalls(ts.factory.updateSourceFile(sf, statements)));
  return `${HEADER}${out}`;
}

const HEADER = '// The tests that ship with this repository. Passing them is not the same as being\n// finished: the task statement is the specification.\n';

/** A source file with every statement of the form x.unmount() taken out. */
function withoutUnmountCalls(sf) {
  const t = (ctx) => (root) => {
    const visit = (n) => {
      if (ts.isExpressionStatement(n) && ts.isCallExpression(n.expression) && ts.isPropertyAccessExpression(n.expression.expression) && n.expression.expression.name.text === 'unmount') return undefined;
      return ts.visitEachChild(n, visit, ctx);
    };
    return ts.visitNode(root, visit);
  };
  return ts.transform(sf, [t]).transformed[0];
}


/**
 * A trap task's shipped assertions without the words its prompt avoids, where the
 * words are only names (audit §303). An identifier the file declares — a parameter,
 * a variable, a function — whose name is an avoided word is renamed; a property name
 * or a global is left alone. And where "event" is avoided, new Event(...) becomes
 * new InputEvent(...), which dispatches the same input and change. Neither changes
 * what an assertion checks; both keep test plumbing from naming what the trap
 * turns on (§4.3, tools/check-tasks.mjs).
 */
export function withoutAvoidedNames(src, avoid) {
  const words = new Set((avoid ?? []).map((w) => String(w).toLowerCase()));
  if (!words.size) return src;
  const sf = ts.createSourceFile('assertions.mjs', src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const declaredHere = new Set();
  const collect = (n) => {
    if ((ts.isParameter(n) || ts.isVariableDeclaration(n) || ts.isFunctionDeclaration(n)) && n.name && ts.isIdentifier(n.name)) declaredHere.add(n.name.text);
    ts.forEachChild(n, (c) => { collect(c); });
  };
  collect(sf);
  const renamed = new Map();
  let k = 0;
  for (const name of declaredHere) if (words.has(name.toLowerCase())) renamed.set(name, `v${++k}`);
  const swapEvent = words.has('event') || words.has('events');
  if (!renamed.size && !swapEvent) return src;
  const t = (ctx) => (root) => {
    const visit = (n) => {
      if (swapEvent && ts.isNewExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'Event') {
        return ts.factory.updateNewExpression(n, ts.factory.createIdentifier('InputEvent'), n.typeArguments, n.arguments?.map((a) => ts.visitNode(a, visit)));
      }
      if (ts.isIdentifier(n) && renamed.has(n.text)) {
        const parent = n.parent;
        const isPropertyName = parent && ((ts.isPropertyAccessExpression(parent) && parent.name === n) || (ts.isPropertyAssignment(parent) && parent.name === n));
        if (!isPropertyName) return ts.factory.createIdentifier(renamed.get(n.text));
      }
      return ts.visitEachChild(n, visit, ctx);
    };
    return ts.visitNode(root, visit);
  };
  return printer.printFile(ts.transform(sf, [t]).transformed[0]);
}

/** The names of an assertions file's CORE entries, in order. */
export function coreNamesOf(src) {
  const sf = ts.createSourceFile('assertions.mjs', src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const st = sf.statements.find((x) => declared(x).includes('CORE'));
  const d = st?.declarationList?.declarations?.find((x) => x.name.text === 'CORE');
  if (!d || !ts.isArrayLiteralExpression(d.initializer)) throw new Error('no array CORE in the assertions file');
  return d.initializer.elements.map((el) => {
    const p = ts.isObjectLiteralExpression(el) ? el.properties.find((x) => x.name && x.name.text === 'name') : null;
    return p && ts.isStringLiteralLike(p.initializer) ? p.initializer.text : null;
  });
}

/** A TypeScript or JavaScript file with its comments removed. */
function stripped(src, file) {
  const kind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : file.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS;
  return printer.printFile(ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, kind));
}

/** Every file the shipped set of one task and framework holds, as { path: text }. */
export function shippedFiles(root, taskId, fw, names) {
  const avoid = JSON.parse(readFileSync(join(root, 'tasks', taskId, 'task.json'), 'utf8')).prompt_avoids ?? [];
  // A task authored from 1.1 keeps its core set in the private repository, named
  // here by digest (tools/lib/withheld.mjs, audit §323); 1.0's tasks keep theirs here.
  const core = taskMemberPath(join(root, 'tasks', taskId), taskId, 'core');
  const fwDir = join(core, fw);
  const files = {};
  const override = join(root, 'tasks', taskId, 'shipped', 'assertions.mjs');
  if (existsSync(override)) {
    const src = readFileSync(override, 'utf8');
    const got = coreNamesOf(src);
    if (JSON.stringify(got) !== JSON.stringify(names)) throw new Error(`shipped/assertions.mjs holds ${JSON.stringify(got)}, and the manifest registers ${JSON.stringify(names)}`);
    files['files/tests/assertions.mjs'] = `${HEADER}${printer.printFile(withoutUnmountCalls(ts.createSourceFile('assertions.mjs', src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS)))}`;
  } else {
    files['files/tests/assertions.mjs'] = shippedAssertions(readFileSync(join(core, 'assertions.mjs'), 'utf8'), names);
  }
  {
    const text = files['files/tests/assertions.mjs'];
    const body = withoutAvoidedNames(text.slice(HEADER.length), avoid);
    files['files/tests/assertions.mjs'] = `${HEADER}${body}`;
  }
  const mount = readdirSync(fwDir).find((f) => /^mount\.tsx?$/.test(f));
  if (!mount) throw new Error(`${taskId}/${fw}: no mount shim`);
  // Verbatim, with line ends as LF so the output does not depend on the checkout.
  const lf = (path) => readFileSync(path, 'utf8').split('\r\n').join('\n');
  files[`harness/${mount}`] = lf(join(fwDir, mount));
  if (existsSync(join(fwDir, 'setup.ts'))) files['harness/setup.ts'] = lf(join(fwDir, 'setup.ts'));
  // A hand-written task's own plumbing, laid beside the mount for every framework
  // (tasks/<task>/shipped/harness/). t-shout-box types through the input's
  // prototype setter, as its core set does, because React tracks the property and
  // misses a write through it; the word the setter is named by is one the task's
  // prompt avoids, so the helper sits where the agent cannot read it (audit §303).
  const own = join(root, 'tasks', taskId, 'shipped', 'harness');
  if (existsSync(own)) {
    for (const f of readdirSync(own).sort()) files[`harness/${f}`] = lf(join(own, f));
  }
  const testFile = readdirSync(fwDir).find((f) => /^core\.test\.tsx?$/.test(f));
  if (!testFile) throw new Error(`${taskId}/${fw}: no core test file`);
  const ext = testFile.endsWith('.tsx') ? 'tsx' : 'ts';
  names.forEach((name, i) => {
    files[`files/tests/shipped-${i + 1}.test.${ext}`] = [
      "import { describe, it } from 'vitest';",
      "import { CORE } from './assertions.mjs';",
      "import { mount } from '../__shipped__/mount';",
      '',
      `describe('${taskId} — the shipped tests', () => {`,
      `  it(CORE[${i}].name, async () => { await CORE[${i}].run({ mount }); });`,
      '});',
      '',
    ].join('\n');
  });
  const config = readFileSync(join(fwDir, 'vitest.config.ts'), 'utf8')
    .split(`__core__/${testFile}`).join(`tests/shipped-*.test.${ext}`)
    .split('./__core__/setup.ts').join('./__shipped__/setup.ts')
    .split('__core__').join('tests');
  files['files/tests/vitest.config.ts'] = stripped(config, 'vitest.config.ts');
  return files;
}

// Run only as the entry point: tools/test-shipped-tests.mjs imports the functions
// above, and the loop below rewrites the shipped sets and exits.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();

function main() {
guardArgs(import.meta.url, { string: ['--task'], boolean: ['--check'] });
const args = process.argv.slice(2);
const ONLY = args.includes('--task') ? args[args.indexOf('--task') + 1] : null;
const CHECK = args.includes('--check');
let failed = 0;
const unread = [];
const tasks = readdirSync(join(ROOT, 'tasks')).filter((id) => existsSync(join(ROOT, 'tasks', id, 'task.json'))).sort();
for (const id of tasks) {
  if (ONLY && id !== ONLY) continue;
  const m = JSON.parse(readFileSync(join(ROOT, 'tasks', id, 'task.json'), 'utf8'));
  const names = m.runner_manifest?.shipped_assertions;
  if (!Array.isArray(names) || !names.length) continue;
  for (const fw of FRAMEWORKS) {
    try {
      const files = shippedFiles(ROOT, id, fw, names);
      const dest = join(ROOT, 'tasks', id, 'shipped', fw);
      if (CHECK) {
        const off = Object.entries(files).filter(([p, text]) => !existsSync(join(dest, ...p.split('/'))) || readFileSync(join(dest, ...p.split('/')), 'utf8').split('\r\n').join('\n') !== text).map(([p]) => p);
        if (off.length) { failed++; console.log(`FAIL  ${id}/${fw}: ${off.join(', ')} differ from what the core set builds`); } else console.log(`ok    ${id}/${fw}`);
      } else {
        for (const part of ['files', 'harness']) rmSync(join(dest, part), { recursive: true, force: true });
        for (const [p, text] of Object.entries(files)) {
          const to = join(dest, ...p.split('/'));
          mkdirSync(dirname(to), { recursive: true });
          writeFileSync(to, text);
        }
        console.log(`wrote ${id}/${fw}: ${Object.keys(files).length} files, ${names.length} assertion(s)`);
      }
    } catch (e) {
      // A withheld core set with no private repository to read it from is not built
      // or checked, and is listed as such — which is not a pass.
      if (!withheldRoot() && /AOI_WITHHELD_ROOT/.test(e.message)) { unread.push(`${id}/${fw}`); continue; }
      failed++;
      console.log(`FAIL  ${id}/${fw}: ${e.message}`);
    }
  }
}
if (unread.length) console.log(`not ${CHECK ? 'checked' : 'built'}, the core set withheld and AOI_WITHHELD_ROOT naming no private repository: ${unread.join(', ')}`);
process.exit(failed ? 1 : 0);
}
