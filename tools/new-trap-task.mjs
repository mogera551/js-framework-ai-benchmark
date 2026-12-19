#!/usr/bin/env node
// Lay out the parts of a trap task that are not about the trap.
//
// §12's Stage 2 row asks for "a trap task for every core silent norm at every
// level it admits ... so that Stage 4 selects rather than authors". That is 39
// placements on this panel and five were written by hand, one at a time. The
// thirty-four that remain are not thirty-four designs: each is one observable
// laid into one level's task, and everything AROUND it — the runner config per
// framework, the angular test setup, the five gate specs — is the same file
// with a different id in it.
//
// So that part is generated from a donor task rather than copied by hand. What
// is NOT generated is anything that carries the trap: the assertions, the
// reference implementations, the negative control, the prompt. Those are what
// the task is, and a generator that wrote them would be writing the same trap
// thirty-four times, which is what §5.2-I's sensitivity argument reads as
// independent trials and would not be.
//
//   node tools/new-trap-task.mjs --id t-pick-a-row --level L2 \
//     --norm n-control-diverges-from-state --selected false \
//     [--donor t-shout-box] [--component PickARow]
//
// It refuses to overwrite. It prints what it made and what is still owed.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--id', '--level', '--norm', '--selected', '--donor', '--component'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'];

const argv = process.argv.slice(2);
const arg = (name, fallback = null) => {
  const i = argv.indexOf('--' + name);
  return i === -1 ? fallback : argv[i + 1];
};

const id = arg('id');
const level = arg('level');
const norm = arg('norm');
const selected = arg('selected', 'false') === 'true';
const donor = arg('donor', 't-shout-box');

if (!id || !level || !norm) {
  console.error('usage: node tools/new-trap-task.mjs --id <t-...> --level L1..L4 --norm n-... [--selected true] [--donor t-shout-box] [--component PickARow]');
  process.exit(2);
}

const taskDir = join(ROOT, 'tasks', id);
if (existsSync(taskDir)) {
  console.error(`tasks/${id} already exists; this tool does not overwrite`);
  process.exit(2);
}

// The level data is the authority on whether this placement exists at all.
const levels = JSON.parse(readFileSync(join(ROOT, 'catalog/trap-levels.json'), 'utf8'));
const rec = levels.norms.find((n) => n.norm_id === norm);
if (!rec) {
  console.error(`${norm} is not in catalog/trap-levels.json`);
  process.exit(2);
}
if (!rec.admits.includes(level)) {
  console.error(`catalog/trap-levels.json does not admit ${norm} at ${level}; it admits ${rec.admits.join(', ')}`);
  process.exit(2);
}

const made = [];
const mk = (rel) => { mkdirSync(join(taskDir, rel), { recursive: true }); };
const put = (rel, text) => { writeFileSync(join(taskDir, rel), text); made.push(`tasks/${id}/${rel}`); };

// --component <Name> also lays out core/<fw>/mount.ts and core/<fw>/core.test.ts.
// Both are boilerplate with one name in them — the mount says how THIS
// framework puts a component on a page and the test walks CORE — and neither
// carries any part of the trap, which is the line this tool draws. They were
// hand-copied for the first twenty-odd trap tasks and the copies were identical
// but for the name; a wrong one shows up as a build error immediately, which is
// the sign it is safe to generate.
const component = arg('component');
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
// which is what the project's tsconfig points its jsx setting at; compiled
// without it the JSX became React.createElement against a React nobody had
// imported. createElement says the same thing and depends on nothing.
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
  mk(`negative-control/${fw}/files/src`);
  if (component) {
    put(`core/${fw}/mount.ts`, MOUNT[fw]());
    put(`core/${fw}/core.test.ts`, CORE_TEST());
  }
  // The runner config is the same file for every trap task; the angular setup
  // is too. Copied from the donor rather than re-typed, so a change to one is
  // a change to all of them.
  for (const f of ['vitest.config.ts', 'setup.ts']) {
    const from = join(ROOT, 'tasks', donor, 'core', fw, f);
    if (existsSync(from)) {
      copyFileSync(from, join(taskDir, 'core', fw, f));
      made.push(`tasks/${id}/core/${fw}/${f}`);
    }
  }
  // The gate spec is the donor's with the task swapped out. Everything above
  // the task block — the scaffold command, the install, the build — is a
  // property of the FRAMEWORK (§3.6) and not of the task, which is exactly why
  // it must not be retyped per task.
  const specPath = join(ROOT, 'tools/gate-specs', `${fw}.${donor}.json`);
  const spec = JSON.parse(readFileSync(specPath, 'utf8'));
  spec.task = {
    id,
    reference_dir: `tasks/${id}/reference/${fw}/files`,
    core_dir: `tasks/${id}/core/${fw}`,
    assertions: `tasks/${id}/core/assertions.mjs`,
    _note: spec.task._note,
  };
  spec.trap = {
    targets_norm: norm,
    negative_control_dir: `tasks/${id}/negative-control/${fw}/files`,
    shipped_assertions: [0, 1, 2],
    _note: spec.trap._note,
  };
  // §4.1's L4 is "adding requirements to an existing codebase", so the tree the
  // agent starts from is part of the task. measure-trap.mjs builds it and runs
  // the core set on it when trap.start_dir is set — but this generator had
  // never written trap.start_dir, so every L4 task laid out by it inherited a
  // gate spec that skipped the check, and its "it builds, and it fails the core
  // acceptance set" was a sentence in a header with nothing behind it. Five of
  // the six L4 tasks were in that state when it was found; only
  // t-remove-while-loading, whose gate spec was written by hand before this
  // tool existed, had ever run the branch.
  if (level === 'L4') spec.trap.start_dir = `tasks/${id}/start/${fw}/files`;
  const out = join(ROOT, 'tools/gate-specs', `${fw}.${id}.json`);
  writeFileSync(out, JSON.stringify(spec, null, 2) + LF);
  made.push(`tools/gate-specs/${fw}.${id}.json`);
}

mk('variants');

console.log(`laid out tasks/${id} — ${norm} at ${level}${selected ? ', a placement §4.1 selected' : ''}`);
console.log(`  ${made.length} file(s) generated from ${donor}`);
console.log(`
still owed, and none of it generated — this is what the task IS:
  core/assertions.mjs                  the core acceptance set
  reference/<fw>/files/...             the reference implementation, x5
  negative-control/<fw>/files/...      the reference with the norm taken away, x5
  variants/v1.md, variants/v2.md       the prompt, public and held out
  README.md                            the observable, and why it has no place
                                       for a framework to differ
  task.json                            the manifest tools/check-tasks.mjs reads

then: node tools/measure-trap.mjs tools/gate-specs/<fw>.${id}.json`);
