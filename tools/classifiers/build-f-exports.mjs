#!/usr/bin/env node
// The names each framework's packages export, read off their type declarations
// in the frozen scaffolds' installs (audit §306, §308), for F's classifier: a name
// imported from a framework's own package that the package does not export is
// BORROWED where another framework's package exports it and INVENTED where none
// does. The lists are derived, not written: the TypeScript checker reads each
// module's exports (values and types alike) as the installed declarations give them.
//
//   node tools/classifiers/build-f-exports.mjs [--out catalog/classifiers/f-exports-1.1.json]
//
// A module the scaffold does not install is listed as absent rather than guessed.
import { writeFileSync, mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { guardArgs } from '../lib/cli.mjs';
import { installed, frozenScaffoldRecord } from './lib/checkers.mjs';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** The modules read per framework: the framework's own packages and subpaths. */
export const MODULES = {
  react: ['react', 'react-dom', 'react-dom/client'],
  vue: ['vue'],
  svelte: ['svelte', 'svelte/store', 'svelte/reactivity', 'svelte/transition', 'svelte/animate', 'svelte/easing', 'svelte/motion', 'svelte/events', 'svelte/legacy', 'svelte/attachments'],
  solid: ['solid-js', 'solid-js/store', 'solid-js/web'],
  angular: ['@angular/core', '@angular/common', '@angular/forms', '@angular/router', '@angular/platform-browser'],
};

export function exportsOf(fw) {
  const home = installed(fw, ROOT);
  const work = mkdtempSync(join(home, 'exports-'));
  try {
    const probe = join(work, 'probe.ts');
    writeFileSync(probe, MODULES[fw].map((m, i) => `import * as m${i} from '${m}';\nvoid m${i};`).join('\n'));
    const program = ts.createProgram([probe], { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, types: [], skipLibCheck: true, noEmit: true, strict: true });
    const checker = program.getTypeChecker();
    const sf = program.getSourceFile(probe);
    const out = {};
    for (const st of sf.statements) {
      if (!ts.isImportDeclaration(st)) continue;
      const name = st.moduleSpecifier.text;
      const sym = checker.getSymbolAtLocation(st.moduleSpecifier);
      out[name] = sym ? checker.getExportsOfModule(sym).map((s) => s.getName()).filter((n) => n !== 'default' && n !== '__esModule').sort() : 'absent';
    }
    const versions = {};
    for (const m of MODULES[fw]) {
      const pkg = m.startsWith('@') ? m.split('/').slice(0, 2).join('/') : m.split('/')[0];
      const p = join(home, 'node_modules', ...pkg.split('/'), 'package.json');
      if (existsSync(p)) versions[pkg] = JSON.parse(readFileSync(p, 'utf8')).version;
    }
    return { scaffold: frozenScaffoldRecord(fw, ROOT).rec.digest, versions, modules: out };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

function main() {
  guardArgs(import.meta.url, { string: ['--out'] });
  const args = process.argv.slice(2);
  const i = args.indexOf('--out');
  const out = i >= 0 ? args[i + 1] : 'catalog/classifiers/f-exports-1.1.json';
  const doc = {
    _what: "The names each framework's packages export, read by the TypeScript checker off the type declarations the frozen scaffolds install (tools/classifiers/build-f-exports.mjs, audit §308). F's classifier reads them to tell a borrowed name from an invented one. Derived, not written: do not edit by hand.",
    typescript: ts.version,
    frameworks: Object.fromEntries(Object.keys(MODULES).sort().map((fw) => [fw, exportsOf(fw)])),
  };
  writeFileSync(join(ROOT, ...out.split('/')), `${JSON.stringify(doc, null, 1)}\n`);
  for (const [fw, d] of Object.entries(doc.frameworks)) console.log(fw, d.scaffold, Object.entries(d.modules).map(([m, v]) => `${m}:${Array.isArray(v) ? v.length : v}`).join(' '));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
