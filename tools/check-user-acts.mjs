#!/usr/bin/env node
// Every core set presses, types and submits as a user can: no two acts inside one task
// (audit §333, §334).
//
//   node tools/check-user-acts.mjs [--task <id>]
//
// WHY. Two presses with nothing awaited between them are no act a user can perform: a
// browser runs each in a task of its own, and a framework renders in between. React
// rendered nothing between two presses made in one task, so a page that computes the
// next value from the one its last render held kept only the last press, and failed the
// core set on code that is right for every user. Thirteen first submissions of the
// first measurement were graded so (t-basket at react). A search of the texts for the
// form missed a fourth place, a helper pressing in a loop, so this check runs the core
// sets and watches what they do.
//
// WHAT IS RUN. Every core set that mounts a page, this repository's and the private
// one's where AOI_WITHHELD_ROOT names it, on the task's react reference, on the frozen
// react scaffold installed from its lockfile. The core set is one file for the five
// frameworks, so what it presses at one it presses at all. A Comprehension task's set
// reads an answer and mounts nothing, and is left out.
//
// WHAT IS REFUSED. A user act — a click(), or a dispatched click, input, change,
// submit, key, pointer, mouse, focus or blur event — that comes in the same task as
// another before it, on another element, or a click on the same one. An await that only
// lets the microtasks run is not enough: a zoneless Angular renders in a later task.
// Several events on one field are one act: typing is an input and a change. A core set
// that is not green on its reference is refused as well, since what it would have
// pressed after the failure is not seen.
//
// THE NEGATIVE CONTROL. Three small core sets are run beside them: two press a button
// twice in a loop, with nothing awaited and with a microtask awaited, and have to be
// caught; one awaits a timer between the presses, and has to pass. Where any comes out
// otherwise the check fails whatever the rest says.
//
// Exit status: 0 when no core set is refused and the controls came out, 1 otherwise,
// 2 where the check could not run.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, symlinkSync, existsSync, realpathSync, copyFileSync, cpSync, rmSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';
import { withheldRoot } from './lib/withheld.mjs';

guardArgs(import.meta.url, { string: ['--task'] });
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ONLY = process.argv.includes('--task') ? process.argv[process.argv.indexOf('--task') + 1] : null;
const LANES = 6;
const SCAFFOLD = join(ROOT, 'tools', 'scaffolds', 'react', 'files');

const PRIVATE = withheldRoot();
const jobs = [];
for (const root of [ROOT, ...(PRIVATE ? [PRIVATE] : [])]) {
  for (const t of readdirSync(join(root, 'tasks')).sort()) {
    const core = join(root, 'tasks', t, 'core');
    if (!existsSync(join(core, 'react', 'mount.ts')) || (ONLY && t !== ONLY)) continue;
    const reference = join(ROOT, 'tasks', t, 'reference', 'react', 'files');
    if (!existsSync(reference)) { console.error(`check-user-acts: tasks/${t} has a core set and no react reference to run it on`); process.exit(2); }
    jobs.push({ name: t, core, reference });
  }
}
if (!jobs.length) { console.error(`check-user-acts: ${ONLY ? `no core set for ${ONLY}` : 'no core set found'}`); process.exit(2); }

const HOME = realpathSync.native(mkdtempSync(join(tmpdir(), 'aoi-user-acts-install-')));
for (const f of ['package.json', 'package-lock.json']) copyFileSync(join(SCAFFOLD, f), join(HOME, f));
if (spawnSync('npm ci --no-audit --no-fund --prefer-offline --ignore-scripts', { cwd: HOME, shell: true, stdio: 'ignore' }).status !== 0) { console.error('check-user-acts: the react scaffold did not install'); process.exit(2); }
const NM = join(HOME, 'node_modules');

/** Laid before each core set's own setup: notes a user act that follows another in the same task. */
const WATCH = `import { appendFileSync } from 'node:fs';
import { expect } from 'vitest';
const later = setImmediate; let last = null; let clicking = false;
const note = (el, what) => {
  if (last === null) later(() => { last = null; });
  else if (last.el !== el || what === 'click') {
    const at = (new Error().stack ?? '').split('\\n').map((l) => /assertions\\.mjs:(\\d+)/.exec(l)?.[1]).filter(Boolean).join(', called at ');
    appendFileSync('acts.txt', JSON.stringify({ in: expect.getState().currentTestName ?? '', first: last.what, then: what, line: at }) + '\\n');
  }
  last = { el, what };
};
const click = HTMLElement.prototype.click;
HTMLElement.prototype.click = function () { note(this, 'click'); clicking = true; try { return click.call(this); } finally { clicking = false; } };
const dispatch = EventTarget.prototype.dispatchEvent;
EventTarget.prototype.dispatchEvent = function (e) {
  if (!clicking && /^(click|input|change|submit|key|pointer|mouse|focus|blur)/.test(e.type)) note(this, e.type);
  return dispatch.call(this, e);
};
`;

const tmp = [];
function lay({ core, reference, files }) {
  const d = realpathSync.native(mkdtempSync(join(tmpdir(), 'aoi-user-acts-'))); tmp.push(d);
  for (const f of readdirSync(SCAFFOLD).filter((x) => /\.(json|ts|html)$/.test(x) && x !== 'package-lock.json')) copyFileSync(join(SCAFFOLD, f), join(d, f));
  if (reference) cpSync(reference, d, { recursive: true });
  if (core) { cpSync(join(core, 'react'), join(d, '__core__'), { recursive: true }); copyFileSync(join(core, 'assertions.mjs'), join(d, '__core__', 'assertions.mjs')); }
  for (const [rel, body] of Object.entries(files ?? {})) { mkdirSync(dirname(join(d, rel)), { recursive: true }); writeFileSync(join(d, rel), body); }
  writeFileSync(join(d, 'acts.txt'), '');
  writeFileSync(join(d, '__core__', 'watch-user-acts.ts'), WATCH);
  const config = join(d, '__core__', 'vitest.config.ts');
  const text = readFileSync(config, 'utf8');
  const watched = /setupFiles:\s*\[/.test(text)
    ? text.replace(/setupFiles:\s*\[/, "setupFiles: ['./__core__/watch-user-acts.ts', ")
    : text.replace(/test:\s*\{/, "test: { setupFiles: ['./__core__/watch-user-acts.ts'],");
  if (watched === text) throw new Error(`${config} has no test section to watch from`);
  writeFileSync(config, watched);
  symlinkSync(NM, join(d, 'node_modules'), 'junction');
  return d;
}
const vitest = (d, config, more = []) => new Promise((done) => {
  spawn(process.execPath, [join(NM, 'vitest', 'vitest.mjs'), 'run', '--root', '.', '--config', `__core__/${config}`, ...more], { cwd: d, stdio: 'ignore' }).on('close', done);
});
async function run(d) {
  // A task whose page is rendered ahead of time has its html made first, as the harness does.
  if (existsSync(join(d, '__core__', 'vitest.ssr.config.ts'))) await vitest(d, 'vitest.ssr.config.ts');
  await vitest(d, 'vitest.config.ts', ['--reporter=json', '--outputFile=__core__/out.json']);
  let tests = [];
  try { tests = JSON.parse(readFileSync(join(d, '__core__', 'out.json'), 'utf8')).testResults.flatMap((t) => t.assertionResults); } catch { /* no report: no test ran */ }
  const acts = readFileSync(join(d, 'acts.txt'), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const places = new Map(acts.map((a) => [`${a.first} then ${a.then}, assertions.mjs:${a.line} — ${a.in}`, a]));
  return { passed: tests.filter((t) => t.status === 'passed').length, total: tests.length, acts: [...places.keys()] };
}

const control = (between) => ({
  files: {
    '__core__/vitest.config.ts': readFileSync(join(ROOT, 'tasks', 't-basket', 'core', 'react', 'vitest.config.ts'), 'utf8'),
    '__core__/core.test.ts': "import { it } from 'vitest';\nimport { CORE } from './assertions.mjs';\nfor (const a of CORE) it(a.name, () => a.run());\n",
    '__core__/assertions.mjs': `export const CORE = [{ name: 'counts two presses', async run() {
  const b = document.createElement('button'); let n = 0; b.addEventListener('click', () => { n += 1; }); document.body.append(b);
  for (let i = 0; i < 2; i++) { b.click(); ${between} }
  if (n !== 2) throw new Error('not two');
} }];\n`,
  },
});
const all = [
  { name: 'control: twice in one task', control: 'caught', ...control('') },
  { name: 'control: twice with a microtask between', control: 'caught', ...control('await null;') },
  { name: 'control: one at a time', control: 'passes', ...control('await new Promise((r) => setTimeout(r, 5));') },
  ...jobs,
];
const results = new Array(all.length);
let next = 0;
await Promise.all(Array.from({ length: LANES }, async () => { while (next < all.length) { const i = next++; results[i] = await run(lay(all[i])); } }));

let failed = 0;
all.forEach((job, i) => {
  const r = results[i];
  const green = r.total > 0 && r.passed === r.total;
  if (job.control) {
    const ok = green && (job.control === 'caught' ? r.acts.length > 0 : r.acts.length === 0);
    if (!ok) { failed += 1; console.log(`FAIL ${job.name}: ${r.passed}/${r.total}, ${r.acts.length} place(s) found`); }
    return;
  }
  if (!green) { failed += 1; console.log(`FAIL ${job.name}: ${r.passed}/${r.total} on its react reference, so not all it presses was seen`); }
  if (r.acts.length) { failed += 1; console.log(`FAIL ${job.name}: two user acts inside one task`); for (const a of r.acts) console.log(`     ${a}`); }
});

// The link to the shared install goes first, on its own, so that removing the directory
// after it cannot reach through it.
for (const d of tmp) {
  try { unlinkSync(join(d, 'node_modules')); } catch { try { rmdirSync(join(d, 'node_modules')); } catch { /* the check below keeps the directory */ } }
  if (!existsSync(join(d, 'node_modules'))) rmSync(d, { recursive: true, force: true });
}
if (!tmp.some((d) => existsSync(join(d, 'node_modules')))) rmSync(HOME, { recursive: true, force: true });
console.log(`${jobs.length} core set(s) watched${PRIVATE ? '' : ', the private repository\'s left out (AOI_WITHHELD_ROOT is not set)'}, ${failed} failure(s)`);
process.exit(failed ? 1 : 0);
