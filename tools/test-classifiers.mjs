#!/usr/bin/env node
// The classifiers' self-test (audit §306, §307): the markup tokenizer, the sources
// the classifiers read, each of T's patterns on a positive and a negative of its
// own, the conformance items' builder and counts, kappa by hand, and the record
// comparison of tools/check-classifiers.mjs — each with a control that must fail.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tokenize, skipBraces } from './classifiers/lib/markup.mjs';
import { sourcesOf } from './classifiers/lib/sources.mjs';
import { classifyMixing, PATTERNS, REGISTRY_PATH } from './classifiers/version-mixing.mjs';
import { applyItem, buildItems, checkCounts } from './classifiers/items.mjs';
import { kappa, agreement, measure, compareRecord, RECORD } from './check-classifiers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let ran = 0;
let failures = 0;
function check(ok, name, detail = '') {
  ran += 1;
  if (ok) console.log(`ok    ${name}`);
  else { failures += 1; console.error(`FAIL  ${name}\n      ${detail}`); }
}
const refused = (fn) => { try { fn(); return null; } catch (e) { return e.message; } };
const files = (o) => new Map(Object.entries(o));
const hits = (pattern, o) => PATTERNS[pattern](sourcesOf(files(o))).length;

// ---- the tokenizer -------------------------------------------------------------------
{
  const els = tokenize('<!-- <b on:click={x}> --><button onclick={() => a > b} on:input={f} title="on:click">x</button>', 'svelte');
  const attrs = els.flatMap((e) => e.attrs.map((a) => a.name));
  check(JSON.stringify(attrs) === JSON.stringify(['onclick', 'on:input', 'title']), 'svelte: a comment is skipped, a > inside an expression is not a tag end, a value is not a name', JSON.stringify(attrs));
  const vue = tokenize('<p>{{ a < b ? "<i v-if=x>" : "" }}</p><span v-if="ok" />', 'vue').map((e) => e.name);
  check(JSON.stringify(vue) === JSON.stringify(['p', 'span']), 'vue: an interpolation holding < is not read as a tag', JSON.stringify(vue));
  const raw = tokenize('<script>const s = "<div *ngIf=x>";</script><div *ngFor="let a of b"></div>', 'html');
  check(raw.length === 2 && raw[1].attrs[0].name === '*ngFor', 'a script\'s contents are raw text', JSON.stringify(raw.map((e) => e.attrs)));
  check(skipBraces('{ a ? `${ {b: 1}.b }` : "}" } tail', 0) === 29, 'skipBraces reads strings and template substitutions', String(skipBraces('{ a ? `${ {b: 1}.b }` : "}" } tail', 0)));
  check(tokenize('<input a="1" = b />', 'html')[0].attrs.map((a) => a.name).join() === 'a,b', 'a stray = does not stop the tokenizer');
}

// ---- the sources ----------------------------------------------------------------------
{
  const s = sourcesOf(files({
    'src/A.vue': '<script lang="ts">export default {}</script>\n<script setup lang="ts">const x = 1;</script>\n<template><p v-if="x" /></template>',
    'src/B.svelte': '<script context="module">export const m = 1;</script><script>let a = 1;</script><p on:click={a}>{a}</p><style>p { color: red }</style>',
    'src/app/c.ts': "import { Component } from '@angular/core';\n@Component({ selector: 'c', templateUrl: './c.html' })\nexport class C {}",
    'src/app/c.html': '<i *ngIf="x"></i>',
    'src/app/d.ts': "import { Component } from '@angular/core';\n@Component({ selector: 'd', template: `<b *ngFor=\"let a of b\"></b>` })\nexport class D {}",
  }));
  const containers = s.scripts.map((x) => `${x.file}:${x.container}`).sort();
  check(JSON.stringify(containers) === JSON.stringify(['src/A.vue:vue-script', 'src/A.vue:vue-setup', 'src/B.svelte:svelte-instance', 'src/B.svelte:svelte-module', 'src/app/c.ts:module', 'src/app/d.ts:module']), 'scripts are read with their containers', JSON.stringify(containers));
  const t = s.templates.map((x) => `${x.file}:${x.mode}:${x.elements.flatMap((e) => e.attrs.map((a) => a.name)).join('|')}`).sort();
  check(JSON.stringify(t) === JSON.stringify(['src/A.vue:vue:v-if', 'src/B.svelte:svelte:on:click', 'src/app/c.html:html:*ngIf', 'src/app/d.ts:html:*ngFor']), 'templates: vue, svelte with its scripts and styles blanked, angular inline and by templateUrl', JSON.stringify(t));
}

// ---- T's patterns, a positive and a negative each -----------------------------------
{
  const cases = [
    ['react.class-component', { 'src/a.tsx': "import { Component as C } from 'react';\nclass A extends C {}" }, { 'src/a.tsx': "import { Component } from './base';\nclass A extends Component {}" }],
    ['react.this-setState', { 'src/a.tsx': 'class A { f() { this.setState({}); } }' }, { 'src/a.tsx': 'const [s, setState] = [0, (x: number) => x];\nsetState(1);' }],
    ['react.class-lifecycle', { 'src/a.tsx': 'class A { componentWillUnmount() {} }' }, { 'src/a.tsx': 'function componentWillUnmount() {}' }],
    ['vue.options-api', { 'src/A.vue': '<script>export default { data() { return {}; } }</script>' }, { 'src/A.vue': '<script setup>const o = { data: 1, methods: [] };</script>' }],
    ['svelte.runes-false', { 'src/A.svelte': '<svelte:options runes={false} />' }, { 'src/A.svelte': '<svelte:options runes={true} />' }],
    ['svelte.reactive-statement', { 'src/A.svelte': '<script>let a = 1;\n$: b = a * 2;</script>' }, { 'src/A.svelte': '<script>outer: for (;;) break outer;</script>' }],
    ['svelte.on-directive', { 'src/A.svelte': '<p on:click={f}>x</p>' }, { 'src/A.svelte': '<p onclick={f} title="on:click">on:click</p>' }],
    ['svelte.store', { 'src/a.ts': "import { writable } from 'svelte/store';" }, { 'src/a.ts': "import { fade } from 'svelte/transition';" }],
    ['solid.class-list', { 'src/a.tsx': 'const v = <li classList={{ a: true }} />;' }, { 'src/a.tsx': "const v = { classList: ['a'] };" }],
    ['solid.map-rows', { 'src/a.tsx': 'const v = <ul>{xs.map((x) => <li>{x}</li>)}</ul>;' }, { 'src/a.tsx': "const v = <p>{xs.map((x) => x.name).join(', ')}</p>;" }],
    ['solid.effect-loads', { 'src/a.tsx': "import { createEffect } from 'solid-js';\nimport { get } from './lib/transport';\ncreateEffect(() => { void get(); });" },
      { 'src/a.tsx': "import { get } from './lib/transport';\nconst createEffect = (f: () => void) => f();\ncreateEffect(() => { void get(); });" }],
    ['angular.ng-module', { 'src/a.ts': '@NgModule({})\nexport class M {}' }, { 'src/a.ts': "// @NgModule({})\n@Injectable({ providedIn: 'root' })\nexport class S {}" }],
    ['angular.standalone-false', { 'src/a.ts': "@Pipe({ name: 'p', standalone: false })\nexport class P {}" }, { 'src/a.ts': "@Component({ selector: 'c', standalone: true })\nexport class C {}" }],
    ['angular.structural-directive', { 'src/a.ts': "@Component({ selector: 'c', template: '<i *ngIf=\"x\"></i>' })\nexport class C {}" },
      { 'src/a.ts': "@Component({ selector: 'c', template: '<!-- *ngIf --><i [ngClass]=\"c\" title=\"*ngFor\">{{ \\'*ngIf\\' }}</i>' })\nexport class C {}" }],
  ];
  for (const [p, pos, neg] of cases) {
    const a = hits(p, pos);
    const b = hits(p, neg);
    check(a > 0 && b === 0, `${p}: the positive is found and the negative is not`, `positive ${a}, negative ${b}`);
  }
  check(Object.keys(PATTERNS).length === cases.length, 'every pattern the classifier implements has a case here', `${Object.keys(PATTERNS).length} patterns, ${cases.length} cases`);
  const registered = JSON.parse(readFileSync(join(ROOT, REGISTRY_PATH), 'utf8'));
  check(JSON.stringify(Object.keys(registered.patterns).sort()) === JSON.stringify(Object.keys(PATTERNS).sort()), 'the patterns implemented are the patterns registered, no more and no fewer');
}

// ---- the classifier refuses what it is not registered for ----------------------------
{
  check(/registers no forms for t-basket at react/.test(refused(() => classifyMixing({ framework: 'react', task: 't-basket', files: new Map() })) ?? ''), 'a task with no registered forms is refused');
  const fake = mkdtempSync(join(tmpdir(), 'aoi-classifiers-'));
  mkdirSync(join(fake, 'catalog', 'classifiers'), { recursive: true });
  const reg = JSON.parse(readFileSync(join(ROOT, REGISTRY_PATH), 'utf8'));
  reg.tasks['t-stock-list'].react.forms.push('react.no-such-pattern');
  writeFileSync(join(fake, ...REGISTRY_PATH.split('/')), JSON.stringify(reg));
  check(/names the pattern react\.no-such-pattern/.test(refused(() => classifyMixing({ framework: 'react', task: 't-stock-list', files: new Map(), root: fake })) ?? ''), 'a registered pattern the classifier does not implement is refused');
  rmSync(fake, { recursive: true, force: true });
}

// ---- the items -------------------------------------------------------------------------
{
  const base = new Map([['src/a.ts', 'one\ntwo\ntwo\n']]);
  check(/occurs 0 times/.test(refused(() => applyItem(base, { id: 'x', label: true, form: 'f', edits: [{ file: 'src/a.ts', find: 'three', replace: '3' }] })) ?? ''), 'an item whose find is absent is refused');
  check(/occurs 2 times/.test(refused(() => applyItem(base, { id: 'x', label: true, form: 'f', edits: [{ file: 'src/a.ts', find: 'two', replace: '2' }] })) ?? ''), 'an item whose find occurs twice is refused');
  check(/already exists/.test(refused(() => applyItem(base, { id: 'x', label: true, form: 'f', add: [{ file: 'src/a.ts', content: '' }] })) ?? ''), 'an item that adds a file the tree has is refused');
  check(/unchanged/.test(refused(() => applyItem(base, { id: 'x', label: false, kind: 'comment' })) ?? ''), 'a negative that changes nothing and is not marked as the reference is refused');
  const items = buildItems(ROOT, 't');
  check(items.length === 200 && checkCounts(items, { perTask: true }).length === 0, 'T\'s 200 items build, 100 and 100, 20 and 20 a framework, 10 and 10 a task');
  check(checkCounts(items.slice(1), { perTask: true }).length === 3, 'control: one item fewer breaks the pooled, the framework\'s and the task\'s counts', JSON.stringify(checkCounts(items.slice(1), { perTask: true })));
}

// ---- kappa and the record --------------------------------------------------------------
{
  check(Math.abs(kappa({ tp: 100, fn: 0, fp: 1, tn: 99 }) - 0.99) < 1e-9, 'kappa by hand: one false positive in 200 balanced items is 0.99');
  check(kappa({ tp: 50, fn: 50, fp: 50, tn: 50 }) === 0, 'kappa at chance is 0');
  check(kappa({ tp: 100, fn: 0, fp: 0, tn: 0 }) === null, 'kappa with one class only has no value');
  const a = agreement([{ label: true, verdict: true }, { label: true, verdict: false }, { label: false, verdict: false }, { label: false, verdict: true }]);
  check(a.tp === 1 && a.fn === 1 && a.fp === 1 && a.tn === 1 && a.fn_rate === 0.5 && a.fp_rate === 0.5, 'the table and the rates');
  const was = JSON.parse(readFileSync(join(ROOT, ...RECORD.split('/')), 'utf8'));
  const now = { classifiers: { 't-version-mixing': measure('t-version-mixing') } };
  check(compareRecord(was, now).length === 0, 'the measurement is the record\'s', JSON.stringify(compareRecord(was, now)));
  check(now.classifiers['t-version-mixing'].admitted && now.classifiers['t-version-mixing'].controls_hold, 'T\'s classifier is admitted and its controls hold');
  const flipped = structuredClone(now);
  const id = Object.keys(flipped.classifiers['t-version-mixing'].verdicts)[0];
  flipped.classifiers['t-version-mixing'].verdicts[id] = !flipped.classifiers['t-version-mixing'].verdicts[id];
  check(compareRecord(was, flipped).some((p) => /verdicts differ/.test(p)), 'control: one verdict moved is a difference from the record');
  const moved = structuredClone(now);
  moved.classifiers['t-version-mixing'].identity.digest = '0'.repeat(16);
  check(compareRecord(was, moved).some((p) => /moved since its record/.test(p)), 'control: a classifier whose files moved is a difference from the record');
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
