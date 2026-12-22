#!/usr/bin/env node
// Self-test of the two texts tools/core-runner-files.mjs lays in the core runners
// (audit §332), each run by the runner itself, and each with its negative control:
// the same page under the runner without the text fails.
//
//   node tools/test-core-runners.mjs
//
// THE ANGULAR CONFIGURATION: a page of the forms ng build compiles and Angular's JIT
// compiler does not without Angular's transform — signal input(), required input()
// inside @for, output(), model(), viewChild(), contentChild(), an injected constructor
// parameter — and a component with its template and style named by path.
// THE RADIO SETUP: querySelector(':checked') and matches(':checked') after a group's
// checked button changed, by a click and by the property, attached and not.
//
// It runs on the frozen angular scaffold, installed from its lockfile as a run installs
// it, so the compiler, the runner and happy-dom are the ones a submission is graded by.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, symlinkSync, existsSync, realpathSync, copyFileSync, rmSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';
import { ANGULAR_CORE_CONFIG } from './lib/angular-core-config.mjs';
import { RADIO_SETUP } from './lib/radio-setup.mjs';

guardArgs(import.meta.url, {});
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// The path as the system spells it: a drive letter in the other case loads a second
// vitest, and the runner then finds no test in the file.
const HOME = realpathSync.native(mkdtempSync(join(tmpdir(), 'aoi-core-runners-install-')));
for (const f of ['package.json', 'package-lock.json']) copyFileSync(join(ROOT, 'tools', 'scaffolds', 'angular', 'files', f), join(HOME, f));
if (spawnSync('npm ci --no-audit --no-fund --prefer-offline --ignore-scripts', { cwd: HOME, shell: true, stdio: 'ignore' }).status !== 0) { console.error('test-core-runners: the angular scaffold did not install'); process.exit(2); }
const NM = join(HOME, 'node_modules');
let passed = 0; let failed = 0;
const check = (ok, what, why = '') => { if (ok) passed += 1; else { failed += 1; console.log(`FAIL ${what}${why ? `\n     ${why}` : ''}`); } };

const SETUP = `import '@angular/compiler';
import { getTestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
`;
const PAGE = `import { Component, ElementRef, contentChild, input, model, output, viewChild } from '@angular/core';
import type { OnInit } from '@angular/core';
import { Named } from './named';

@Component({ selector: 'x-row', template: '<li>{{ label() }}:{{ size() }}<button (click)="taken.emit(label())">take</button></li>' })
export class Row { readonly label = input.required<string>(); readonly size = input(1); readonly taken = output<string>(); }

@Component({ selector: 'x-switch', template: '<button data-switch (click)="on.set(!on())">{{ on() }}</button>' })
export class Switch { readonly on = model(false); }

@Component({ selector: 'x-frame', template: '<ng-content /><i data-content>{{ held()?.nativeElement.textContent }}</i>' })
export class Frame { readonly held = contentChild<ElementRef<HTMLElement>>('held'); }

@Component({
  selector: 'x-page',
  imports: [Row, Switch, Frame, Named],
  template: \`<ul>@for (r of rows; track r) { <x-row [label]="r" [size]="r.length" (taken)="got = $event" /> }</ul>
    <x-switch [(on)]="lit" /><b data-lit>{{ lit }}</b><input #field value="kept" /><x-frame><u #held>inside</u></x-frame><x-named />\`,
})
export class Page implements OnInit {
  rows = ['ab', 'cde']; got = ''; lit = false; tag = '';
  readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  constructor(private readonly host: ElementRef<HTMLElement>) {}
  ngOnInit() { this.tag = this.host.nativeElement.tagName; }
}
`;
const NAMED = `import { Component } from '@angular/core';
@Component({ selector: 'x-named', templateUrl: './named.html', styleUrl: './named.css' })
export class Named {}
`;
const PAGE_TEST = `import { describe, it, expect } from 'vitest';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Page } from '../src/app/page';
const open = async () => {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  const f = TestBed.createComponent(Page); f.detectChanges(); await f.whenStable();
  return { f, el: f.nativeElement as HTMLElement, page: f.componentInstance };
};
const text = (el: Element, s: string) => [...el.querySelectorAll(s)].map((x) => x.textContent);
describe('forms', () => {
  it('input() and input.required() inside @for', async () => { const { el } = await open(); expect(text(el, 'li')).toEqual(['ab:2take', 'cde:3take']); });
  it('output()', async () => { const { el, page } = await open(); (el.querySelectorAll('li button')[1] as HTMLElement).click(); expect(page.got).toBe('cde'); });
  it('model()', async () => { const { f, el } = await open(); (el.querySelector('[data-switch]') as HTMLElement).click(); f.changeDetectorRef.markForCheck(); await f.whenStable(); expect(text(el, '[data-lit]')).toEqual(['true']); });
  it('viewChild()', async () => { const { page } = await open(); expect(page.field().nativeElement.value).toBe('kept'); });
  it('contentChild()', async () => { const { el } = await open(); expect(text(el, '[data-content]')).toEqual(['inside']); });
  it('an injected constructor parameter', async () => { const { page } = await open(); expect(page.tag).not.toBe(''); });
  it('a template named by path', async () => { const { el } = await open(); expect(text(el, 'x-named em')).toEqual(['by path']); });
});
`;
const RADIO_TEST = `import { describe, it, expect } from 'vitest';
const make = (attached: boolean) => {
  const h = document.createElement('div'); if (attached) document.body.append(h);
  h.innerHTML = '<input type="radio" name="d" value="A"><input type="radio" name="d" value="B"><input type="radio" name="other" value="Z" checked>';
  const r = [...h.querySelectorAll('input')] as HTMLInputElement[]; r[0].checked = true;
  return { h, r };
};
const chosen = (h: Element, name = 'd') => (h.querySelector(\`input[name=\${name}]:checked\`) as HTMLInputElement | null)?.value;
describe('radios', () => {
  it('a click', () => { const { h, r } = make(true); expect(chosen(h)).toBe('A'); r[1].click(); expect(chosen(h)).toBe('B'); r[0].click(); expect(chosen(h)).toBe('A'); });
  it('the property', () => { const { h, r } = make(true); expect(chosen(h)).toBe('A'); r[1].checked = true; expect(chosen(h)).toBe('B'); });
  it('matches()', () => { const { r } = make(true); expect(r[0].matches(':checked')).toBe(true); r[1].click(); expect(r.map((x) => x.matches(':checked'))).toEqual([false, true, true]); });
  it('not attached', () => { const { h, r } = make(false); expect(chosen(h)).toBe('A'); r[1].click(); expect(chosen(h)).toBe('B'); });
});
describe('another group', () => {
  it('keeps its own', () => { const { h, r } = make(true); expect(chosen(h, 'other')).toBe('Z'); r[1].click(); expect(chosen(h, 'other')).toBe('Z'); });
});
`;

const tmp = [];
const lay = (files) => {
  const d = mkdtempSync(join(tmpdir(), 'aoi-core-runners-')); tmp.push(d);
  for (const [rel, body] of Object.entries(files)) { mkdirSync(dirname(join(d, rel)), { recursive: true }); writeFileSync(join(d, rel), body); }
  symlinkSync(NM, join(d, 'node_modules'), 'junction');
  return d;
};
const run = (d) => new Promise((done) => {
  const p = spawn(process.execPath, [join(NM, 'vitest', 'vitest.mjs'), 'run', '--root', '.', '--config', '__core__/vitest.config.ts', '--reporter=json', '--outputFile=__core__/out.json'], { cwd: d, stdio: ['ignore', 'pipe', 'pipe'] });
  let said = ''; p.stdout.on('data', (x) => { said += x; }); p.stderr.on('data', (x) => { said += x; });
  p.on('close', () => { try { const j = JSON.parse(readFileSync(join(d, '__core__', 'out.json'), 'utf8')); done({ said: said + j.testResults.map((t) => t.message ?? '').join(' '), tests: j.testResults.flatMap((t) => t.assertionResults) }); } catch { done({ said, tests: [] }); } });
});
const page = (config) => lay({
  'src/app/page.ts': PAGE, 'src/app/named.ts': NAMED, 'src/app/named.html': '<em>by path</em>', 'src/app/named.css': 'em { color: red }',
  '__core__/core.test.ts': PAGE_TEST, '__core__/setup.ts': SETUP, '__core__/vitest.config.ts': config,
});
const radios = (setup) => lay({
  '__core__/core.test.ts': RADIO_TEST, '__core__/setup.ts': setup,
  '__core__/vitest.config.ts': "import { defineConfig } from 'vitest/config';\nexport default defineConfig({ test: { environment: 'happy-dom', include: ['__core__/core.test.ts'], setupFiles: ['./__core__/setup.ts'] } });\n",
});
const withoutTransform = ANGULAR_CORE_CONFIG.replace('before: [angularJitApplicationTransform(p)]', 'before: []');
const broken = page(ANGULAR_CORE_CONFIG);
writeFileSync(join(broken, 'src/app/page.ts'), `${PAGE}\nexport const oops = (;\n`);

check(withoutTransform !== ANGULAR_CORE_CONFIG, 'the negative control takes the transform out of the configuration');
const names = (r, status) => r.tests.filter((t) => t.status === status).map((t) => t.title);
const [good, bare, bad, fixed, plain] = await Promise.all([page(ANGULAR_CORE_CONFIG), page(withoutTransform), broken, radios(RADIO_SETUP), radios('')].map(run));
check(good.tests.length === 7 && names(good, 'passed').length === 7, 'every form passes under the angular core configuration', `${names(good, 'failed').join('; ') || good.said.slice(-600)}`);
check(bare.tests.length === 7 && names(bare, 'passed').length === 0, 'without the transform the page fails', `passed: ${names(bare, 'passed').join('; ')}`);
check(bad.tests.length === 0 && /page\.ts/.test(bad.said), 'a file with a syntax error is refused and not recovered', bad.said.slice(-300));
check(fixed.tests.length === 5 && names(fixed, 'passed').length === 5, 'the radio setup keeps :checked true to the group', `${names(fixed, 'failed').join('; ') || fixed.said.slice(-600)}`);
check(plain.tests.length === 5 && names(plain, 'failed').length === 4 && names(plain, 'passed').join() === 'keeps its own', 'without the setup every changed group is misread', `failed: ${names(plain, 'failed').join('; ')}`);

// The link to the shared install goes first, on its own, so that removing the
// directory after it cannot reach through it.
for (const d of [...tmp, null]) {
  if (d === null) { if (!tmp.some((x) => existsSync(join(x, 'node_modules')))) rmSync(HOME, { recursive: true, force: true }); continue; }
  try { unlinkSync(join(d, 'node_modules')); } catch { try { rmdirSync(join(d, 'node_modules')); } catch { /* the check below keeps the directory */ } }
  if (!existsSync(join(d, 'node_modules'))) rmSync(d, { recursive: true, force: true });
}
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
