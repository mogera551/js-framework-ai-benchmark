#!/usr/bin/env node
// Lay out the parts of a pair-pool task that are not about the task.
//
//   node tools/new-pool-task.mjs --id t-two-lists --type Generation --level L2 \
//     --component TwoLists [--donor t-note-list]
//
// §12's Stage 2 row asks for "the task matrix of §4.1 + reference
// implementations + paraphrase variants + equivalence pair sets". §4.1's matrix
// is fifteen cells and sixteen tasks and this version holds three of them, so
// there are more to author than there are trap placements left — and the same
// argument applies as for tools/new-trap-task.mjs: everything AROUND a task —
// the runner config per framework, the angular test setup, the mounting shim,
// the five pair specs — is the same file with a different id in it.
//
// What is NOT generated is anything that carries the task: the assertions, the
// reference implementations, the prompt, and both halves of the pair set. Those
// are what the task IS. In particular pairs/in-class.json and
// pairs/inequivalent.json are left for the author, because §4.5-d's classes are
// claims about artifacts and a generator writing them would be writing the same
// eight transformations ten times — which is not what a judge's conformance
// sample is.
//
// It refuses to overwrite. It prints what it made and what is still owed.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--id', '--type', '--level', '--component', '--donor'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'];

// §4.5-d: "the ten framework-independent code-producing tasks: Generation x4,
// Repair x2, Migration x2, Modification x2". Comprehension is outside the pool
// on its own ground — code equivalence is not defined on it — and Trap is
// outside it because which trap tasks a framework runs is a function of its own
// silent set.
const POOL_TYPES = new Set(['Generation', 'Repair', 'Migration', 'Modification']);
const LEVELS = new Set(['L1', 'L2', 'L3', 'L4']);

const argv = process.argv.slice(2);
const arg = (name, fallback = null) => {
  const i = argv.indexOf('--' + name);
  return i === -1 ? fallback : argv[i + 1];
};

const id = arg('id');
const type = arg('type');
const level = arg('level');
const component = arg('component');
const donor = arg('donor', 't-note-list');

if (!id || !type || !level) {
  console.error('usage: node tools/new-pool-task.mjs --id <t-...> --type <Generation|Repair|Migration|Modification> --level L1..L4 [--component Name] [--donor t-note-list]');
  process.exit(2);
}
if (!POOL_TYPES.has(type)) {
  console.error(`${type} is not one of §4.5-d's pool types: ${[...POOL_TYPES].join(', ')}`);
  process.exit(2);
}
if (!LEVELS.has(level)) {
  console.error(`${level} is not one of §4.1's four levels`);
  process.exit(2);
}

const taskDir = join(ROOT, 'tasks', id);
if (existsSync(taskDir)) {
  console.error(`tasks/${id} already exists; this tool does not overwrite`);
  process.exit(2);
}

const made = [];
const mk = (rel) => { mkdirSync(join(taskDir, rel), { recursive: true }); };
const put = (rel, text) => { writeFileSync(join(taskDir, rel), text); made.push(`tasks/${id}/${rel}`); };

const kebab = component ? component.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase() : null;
const CORE_TEST = () => `// The core acceptance set, run through this framework's mounting shim.
//
// The assertions are in ./assertions.mjs and are the same file for all five
// frameworks. This file only wires them to a mount.
import { describe, it } from 'vitest';
import { CORE } from './assertions.mjs';
import { mount } from './mount';

describe('${id} — the core acceptance set', () => {
  for (const assertion of CORE) {
    it(assertion.name, async () => { await assertion.run({ mount }); });
  }
});
`;
const MOUNT = {
  react: () => `// The mounting shim for react. No assertion in it: what decides green is
// core/assertions.mjs, which is the same file for all five frameworks.
//
// No JSX, and that is on purpose. This file lives outside the project's src,
// which is what the project's tsconfig points its jsx setting at.
import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ${component} } from '../src/${component}';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  root.render(createElement(${component}));
  return {
    host,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { root.unmount(); host.remove(); },
  };
}
`,
  vue: () => `// The mounting shim for vue.
import { createApp, nextTick } from 'vue';
import ${component} from '../src/${component}.vue';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(${component});
  app.mount(host);
  return {
    host,
    settle: async () => { await nextTick(); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}
`,
  svelte: () => `// The mounting shim for svelte.
import { mount as mountComponent, unmount, tick } from 'svelte';
import ${component} from '../src/lib/${component}.svelte';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const instance = mountComponent(${component}, { target: host });
  return {
    host,
    settle: async () => { await tick(); await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { unmount(instance); host.remove(); },
  };
}
`,
  solid: () => `// The mounting shim for solid.
import { render } from 'solid-js/web';
import { ${component} } from '../src/${component}';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const dispose = render(() => ${component}() as never, host);
  return {
    host,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { dispose(); host.remove(); },
  };
}
`,
  angular: () => `// The mounting shim for angular.
//
// Zoneless, and the just-in-time compiler rather than the ahead-of-time one:
// the component takes no inputs, so JIT is enough, and it keeps this shim free
// of the build-plugin arrangement the rest of the catalog needs.
import '@angular/compiler';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ${component} } from '../src/app/${kebab}';

export function mount() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  const fixture = TestBed.createComponent(${component});
  fixture.detectChanges();
  return {
    host: fixture.nativeElement as HTMLElement,
    settle: async () => { await fixture.whenStable(); },
    unmount: () => { try { fixture.destroy(); } catch { /* already gone */ } },
  };
}
`,
};

for (const fw of FRAMEWORKS) {
  mk(`core/${fw}`);
  mk(`reference/${fw}/files/src`);
  if (component) {
    put(`core/${fw}/mount.ts`, MOUNT[fw]());
    put(`core/${fw}/core.test.ts`, CORE_TEST());
  }
  // The runner config is the same file for every task of this shape; the
  // angular setup is too. Copied from the donor rather than re-typed, so a
  // change to one is a change to all of them.
  for (const f of ['vitest.config.ts', 'setup.ts']) {
    const from = join(ROOT, 'tasks', donor, 'core', fw, f);
    if (existsSync(from)) {
      copyFileSync(from, join(taskDir, 'core', fw, f));
      made.push(`tasks/${id}/core/${fw}/${f}`);
    }
  }
  // The pair spec is the donor's with the task swapped out. Everything above
  // the task block — the scaffold command, the install, the build — is a
  // property of the FRAMEWORK (§3.6) and not of the task.
  const specPath = join(ROOT, 'tools/pair-specs', `${fw}.${donor}.json`);
  if (existsSync(specPath)) {
    const spec = JSON.parse(readFileSync(specPath, 'utf8'));
    spec.task = {
      id,
      reference_dir: `tasks/${id}/reference/${fw}/files`,
      core_dir: `tasks/${id}/core/${fw}`,
      assertions: `tasks/${id}/core/assertions.mjs`,
      _note: spec.task._note,
    };
    const out = join(ROOT, 'tools/pair-specs', `${fw}.${id}.json`);
    writeFileSync(out, JSON.stringify(spec, null, 2) + LF);
    made.push(`tools/pair-specs/${fw}.${id}.json`);
  }
}

mk('variants');
mk('pairs');
mk('shipped');
for (const fw of FRAMEWORKS) mk(`shipped/${fw}`);

console.log(`laid out tasks/${id} — ${type} at ${level}`);
console.log(`  ${made.length} file(s) generated from ${donor}`);
console.log(`
still owed, and none of it generated — this is what the task IS:
  core/assertions.mjs                  the core acceptance set (§4.5-c, at least
                                       n_core_min independently failable)
  reference/<fw>/files/...             the reference implementation, x5 (§4.5-b)
  variants/v1.md, variants/v2.md       the prompt, public and held out (§4.5-a, §9-1)
  shipped/<fw>/README.md               what exec.test runs, x5 (§4.5-c)
  pairs/in-class.json                  eight, two per declared class (§4.5-d, §0.3)
  pairs/inequivalent.json              ten, each naming the core assertion it breaks
  task.json                            the manifest tools/check-tasks.mjs reads

then: node tools/build-pairs.mjs ${id}
      node tools/measure-pairs.mjs tools/pair-specs/<fw>.${id}.json --out tools/pair-results/<fw>.${id}.json
      node tools/record-pair-measurement.mjs ${id}

The pair set is measured, not asserted: the in-class eight must leave the core
set PASSING and the inequivalent ten must leave it FAILING. Of the first twenty
inequivalent pairs authored in this repository, ten were not inequivalent.`);
