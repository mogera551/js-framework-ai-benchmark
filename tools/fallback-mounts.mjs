#!/usr/bin/env node
// The rewrite of audit §259: a core mount reads the page from whichever of two
// modules holds it, and angular's core config reads external templates.
//
//   node tools/fallback-mounts.mjs [--check]
//
// WHY. §4.5-c (0.9) requires that "the module the core set imports must be one the
// prompt, a shipped test or the starting repository names; and where these leave
// open the form of that module's export or the place in the page where the core
// set looks for what it checks, the core set must accept every reading they leave
// open rather than choose one". For a task whose starting repository does not hold
// the page's module, the prompt names that module only in the tree listing
// tools/push-bundle.mjs appends, and the scaffold's own root component is where a
// page also goes. Stage 5's sonnet half (audit §258) took the second reading on
// every first submission of react's and solid's t-saved-notes and on 182 of
// angular's 498 first submissions, and the core set, reading only the first,
// failed every assertion at once.
//
// WHAT CHANGES, PER MOUNT. The listed module and the root component are loaded at
// the top level and a failure to load either is caught, so a tree without the
// listed module no longer fails to load the core suite. The old mount body becomes
// mountWith(<the component>), unchanged apart from what the root needs (react
// renders through flushSync so the page can be looked for at once; vue installs the
// app's router for the root; angular provides the app's routes). mount() mounts the
// listed module and keeps it where it shows the page's root as the prompt names it
// ([data-app]); where it does not, the root component where that shows it; and
// where neither does, the listed module as before, its failures the assertions'.
//
// WHICH MOUNTS. Those of the tasks whose starting repository does not hold the
// module the mount imports — thirty-one tasks, every framework — less t-stamp-page,
// whose mount hydrates server output rendered from the listed module, which no
// other component can hydrate (registered in the 0.9 carry-forward).
//
// ANGULAR'S CONFIG. A component with templateUrl / styleUrl / styleUrls fails in
// the core suite ("Component is not resolved"), and that is Angular's own default
// form: the scaffold's root component has both. The config gains a pre-transform
// that reads them in at load, as the Angular CLI's build does — the template as
// text, a .css file as text, any other stylesheet as nothing.
//
// --check reports what would change and changes nothing; a second run changes
// nothing, every rewrite being recognised by its marker.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGE_ROOTS as ROOTS, PAGE_ROOT_EXCLUDED, PAGE_ROOT_MARK as MARK, PAGE_SELECTOR } from './lib/page-roots.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { boolean: ['--check'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const FRAMEWORKS = ['react', 'solid', 'vue', 'svelte', 'angular'];
const EXCLUDED = new Set(PAGE_ROOT_EXCLUDED.keys());
const LF = '\n';

const mountFile = (task, fw) => ['mount.ts', 'mount.tsx'].map((n) => join(ROOT, 'tasks', task, 'core', fw, n)).find(existsSync) ?? null;

/** The module a mount imports the page from, with the binding the body uses. */
function subjectOf(text, fw) {
  if (fw === 'vue' || fw === 'svelte') {
    const m = text.match(/^import (\w+) from '(\.\.\/src\/[^']+\.(?:vue|svelte))';\r?$/m);
    return m ? { name: m[1], path: m[2], lines: [m[0]] } : null;
  }
  const imp = text.match(/^import \* as subject from '(\.\.\/src\/[^']+)';\r?$/m);
  const pick = text.match(/^const (\w+) = \(\(subject as any\)\.(\w+) \?\? \(subject as any\)\.default\) as any;\r?$/m);
  if (!imp || !pick || pick[1] !== pick[2]) return null;
  return { name: pick[1], path: imp[1], lines: [imp[0], pick[0]] };
}

/** Whether the starting repository the task hands over holds the module. */
function startHolds(task, fw, path) {
  const base = join(ROOT, 'tasks', task, 'start', fw, 'files');
  if (!existsSync(base)) return false;
  const rel = path.replace(/^\.\.\//, '');
  return ['', '.ts', '.tsx', '.js', '.jsx'].some((x) => existsSync(join(base, rel + x)));
}

function globOf(path, fw) {
  if (fw === 'vue' || fw === 'svelte' || fw === 'angular') return fw === 'angular' ? `${path}.ts` : path;
  return `${path}.{tsx,ts,jsx,js}`;
}

function loaderBlock(fw, subject) {
  const root = ROOTS[fw];
  const named = (glob, name) => (name ? `component(await load(import.meta.glob('${glob}')), '${name}')` : `component(await load(import.meta.glob('${glob}')), null)`);
  const out = [
    `// ${MARK} (§4.5-c, 0.9; audit §259).`,
    '// The prompt names the listed module only in its tree listing, and the scaffold\'s',
    '// root component is where a page also goes; a run took the second reading on every',
    '// first submission of react\'s and solid\'s t-saved-notes at Stage 5. Both are',
    '// loaded here, a failure to load either caught, and mount() below keeps the one',
    '// whose mount shows the page\'s root as the prompt names it.',
    'const load = async (loaders: Record<string, () => Promise<unknown>>) => {',
    '  for (const key of Object.keys(loaders)) {',
    '    try { return (await loaders[key]()) as Record<string, unknown>; } catch { return null; }',
    '  }',
    '  return null;',
    '};',
    'const component = (m: Record<string, unknown> | null, name: string | null) => {',
    '  const c = (name ? m?.[name] : undefined) ?? m?.default;',
    "  return typeof c === 'function' || (typeof c === 'object' && c !== null) ? (c as any) : null;",
    '};',
    `const LISTED = ${named(globOf(subject.path, fw), fw === 'vue' || fw === 'svelte' ? null : subject.name)};`,
    `const ROOT = ${named(root.glob, root.name)};`,
  ];
  if (fw === 'vue') {
    out.push(
      '// The root component reaches a routed page through the app\'s own router.',
      "const ROUTER = ((await load(import.meta.glob('../src/router/index.{ts,js}')))?.default ?? null) as any;",
      'if (ROUTER) { try { await ROUTER.push(\'/\'); await ROUTER.isReady(); } catch { /* no route to it */ } }',
    );
  }
  if (fw === 'angular') {
    out.push("const ROUTES = ((await load(import.meta.glob('../src/app/app.routes.ts')))?.routes ?? []) as any[];");
  }
  return out;
}

function mountTail() {
  return [
    '',
    '/** The page\'s root as the prompt names it. */',
    `const PAGE = '${PAGE_SELECTOR}';`,
    `const shows = (host: Element) => Boolean(host.matches?.(PAGE) || host.querySelector(PAGE));`,
    '',
    'export function mount() {',
    '  let failed: unknown = null;',
    '  for (const Page of [LISTED, ROOT]) {',
    '    if (!Page) continue;',
    '    let m: ReturnType<typeof mountWith>;',
    '    try { m = mountWith(Page); } catch (e) { failed ??= e; continue; }',
    '    if (shows(m.host)) return m;',
    '    m.unmount();',
    '  }',
    '  // Neither shows the page: the listed module, as before; its failures are the',
    '  // assertions\' to report.',
    '  if (LISTED || !failed) return mountWith(LISTED ?? ROOT);',
    '  throw failed;',
    '}',
  ];
}

function rewriteMount(text, fw, subject) {
  if (text.includes(MARK)) return { text, changed: false, why: 'already rewritten' };
  let out = text;
  // The loader block where the subject import was.
  const block = loaderBlock(fw, subject).join(LF);
  out = out.replace(subject.lines[0], block);
  for (const l of subject.lines.slice(1)) out = out.replace(l + LF, '').replace(l + '\r\n', '').replace(l, '');
  // The body becomes mountWith(<the component>).
  const head = /^export function mount\(\) \{\r?$/m;
  if (!head.test(out)) return { text, changed: false, why: 'no export function mount() line' };
  out = out.replace(head, `function mountWith(${subject.name}: any) {`);
  // What the root needs, per framework.
  if (fw === 'react') {
    const r = new RegExp(`root\\.render\\(createElement\\(${subject.name}\\)\\);`);
    if (!r.test(out)) return { text, changed: false, why: 'react: no root.render(createElement(..)) line' };
    out = out.replace(r, `flushSync(() => root.render(createElement(${subject.name})));`);
    out = out.replace(/^(import \{ createRoot[^\n]*\n)/m, `$1import { flushSync } from 'react-dom';${LF}`);
    if (!out.includes("import { flushSync } from 'react-dom';")) return { text, changed: false, why: 'react: no createRoot import to follow' };
  }
  if (fw === 'vue') {
    const r = new RegExp(`(const app = createApp\\(${subject.name}\\);)`);
    if (!r.test(out)) return { text, changed: false, why: 'vue: no createApp line' };
    out = out.replace(r, `$1${LF}  if (${subject.name} === ROOT && ROUTER) app.use(ROUTER);`);
  }
  if (fw === 'angular') {
    const r = /providers: \[provideZonelessChangeDetection\(\)\]/;
    if (!r.test(out)) return { text, changed: false, why: 'angular: no providers line' };
    out = out.replace(r, 'providers: [provideZonelessChangeDetection(), provideRouter(ROUTES)]');
    out = out.replace(/^(import \{ TestBed \} from '@angular\/core\/testing';\r?\n)/m, `$1import { provideRouter } from '@angular/router';${LF}`);
    if (!out.includes("import { provideRouter } from '@angular/router';")) return { text, changed: false, why: 'angular: no TestBed import to follow' };
  }
  out = out.replace(/\s*$/, '') + LF + mountTail().join(LF) + LF;
  return { text: out, changed: true };
}

const INLINE = [
  "import { readFileSync, existsSync } from 'node:fs';",
  "import { dirname, resolve } from 'node:path';",
  '',
  '// EXTERNAL TEMPLATES AND STYLES ARE READ IN AT LOAD (audit §259), as the Angular',
  "// CLI's build does: templateUrl / styleUrl / styleUrls are Angular's default form —",
  "// the scaffold's root component has both — and the core suite, compiling in JIT",
  '// with no resource loader, failed every assertion on a component that used them',
  '// ("Component is not resolved"). A template is read as text, a .css file as text,',
  '// any other stylesheet as nothing; a file that is not there is left as it was.',
  'const inlineResources = {',
  "  name: 'aoi-inline-angular-resources',",
  "  enforce: 'pre' as const,",
  '  transform(code: string, id: string) {',
  "    const file = id.split('?')[0];",
  "    if (!file.endsWith('.ts') || file.includes('/node_modules/') || !/templateUrl|styleUrls?/.test(code)) return null;",
  '    const dir = dirname(file);',
  "    const text = (rel: string) => { const p = resolve(dir, rel); return existsSync(p) ? readFileSync(p, 'utf8') : null; };",
  '    const style = (rel: string) => { const t = rel.endsWith(\'.css\') ? text(rel) : \'\'; return t === null ? null : JSON.stringify(t); };',
  '    let out = code.replace(/templateUrl\\s*:\\s*([\'"`])([^\'"`]+)\\1/g, (whole, _q, rel) => {',
  '      const t = text(rel);',
  '      return t === null ? whole : `template: ${JSON.stringify(t)}`;',
  '    });',
  '    out = out.replace(/styleUrl\\s*:\\s*([\'"`])([^\'"`]+)\\1/g, (whole, _q, rel) => {',
  '      const s = style(rel);',
  '      return s === null ? whole : `styles: [${s}]`;',
  '    });',
  '    out = out.replace(/styleUrls\\s*:\\s*\\[([^\\]]*)\\]/g, (whole, list) => {',
  '      const rels = [...list.matchAll(/([\'"`])([^\'"`]+)\\1/g)].map((m) => m[2]);',
  '      const ss = rels.map(style);',
  "      return ss.some((s) => s === null) ? whole : `styles: [${ss.join(', ')}]`;",
  '    });',
  '    return out === code ? null : { code: out, map: null };',
  '  },',
  '};',
  '',
];

function rewriteAngularConfig(text) {
  if (text.includes('aoi-inline-angular-resources')) return { text, changed: false, why: 'already rewritten' };
  const imp = /^import \{ defineConfig \} from 'vitest\/config';\r?\n/m;
  if (!imp.test(text)) return { text, changed: false, why: 'no defineConfig import' };
  let out = text.replace(imp, (m) => m + INLINE.join(LF));
  const open = /export default defineConfig\(\{\r?\n/;
  if (!open.test(out)) return { text, changed: false, why: 'no defineConfig({ line' };
  out = out.replace(open, (m) => `${m}  plugins: [inlineResources],${LF}`);
  return { text: out, changed: true };
}

const tasks = readdirSync(join(ROOT, 'tasks'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
const report = { mounts: [], skipped: [], configs: [] };
for (const task of tasks) {
  for (const fw of FRAMEWORKS) {
    const f = mountFile(task, fw);
    if (!f) continue;
    const text = readFileSync(f, 'utf8');
    const subject = subjectOf(text, fw);
    if (!subject) { if (!text.includes(MARK)) report.skipped.push(`${task}/${fw}: no subject import of the expected form`); continue; }
    if (startHolds(task, fw, subject.path)) continue;
    if (EXCLUDED.has(task)) { report.skipped.push(`${task}/${fw}: excluded (hydrates output rendered from the listed module)`); continue; }
    const r = rewriteMount(text, fw, subject);
    if (!r.changed) { if (r.why !== 'already rewritten') report.skipped.push(`${task}/${fw}: ${r.why}`); continue; }
    report.mounts.push(`${task}/${fw}`);
    if (!CHECK) writeFileSync(f, r.text);
  }
  const cfg = join(ROOT, 'tasks', task, 'core', 'angular', 'vitest.config.ts');
  if (existsSync(cfg)) {
    const r = rewriteAngularConfig(readFileSync(cfg, 'utf8'));
    if (r.changed) { report.configs.push(task); if (!CHECK) writeFileSync(cfg, r.text); }
    else if (r.why !== 'already rewritten') report.skipped.push(`${task}/angular config: ${r.why}`);
  }
}
console.log(`${CHECK ? 'would rewrite' : 'rewrote'} ${report.mounts.length} mount(s) and ${report.configs.length} angular config(s)`);
for (const s of report.skipped) console.log(`  skipped ${s}`);
