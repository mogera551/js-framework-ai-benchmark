#!/usr/bin/env node
// Grade kept submissions of a measurement again, under the core set with a defect of
// the core runner gone: happy-dom at another version (audit §323, §324), or Angular's
// JIT transform in the angular configuration (audit §331, §332), or a task's own
// assertions repaired (audit §333, §334).
//
//   node tools/regrade-core.mjs --task t-two-field-form --framework solid
//        [--happy-dom 20.14.6] [--control 19.0.2] [--control-sample 3]
//        [--dir stage5-0.9-claude-opus-5-5]... [--out corpus/regrade-happy-dom-1.0.json]
//   node tools/regrade-core.mjs --angular-jit --core-at 60ecd618 [--task <id>]
//        [--dir …]... [--out corpus/regrade-angular-jit-1.0.json]
//   node tools/regrade-core.mjs --repaired-core --core-at 60ecd618 --task t-basket --framework react
//        [--dir …]... [--out corpus/regrade-basket-presses-1.0.json]
//
// --repaired-core reads every kept submission of the task at the framework and grades it
// twice in one install: under the core set as --core-at's commit holds it, which is the
// control, and under the one this tree holds. Submissions whose package.json and
// lockfile are the same share one install, and four are graded at a time.
//
// --angular-jit reads every task's submissions at angular, or --task's, whose kept
// tree makes a field by input(), output(), model(), viewChild(), viewChildren(),
// contentChild() or contentChildren(), or takes a constructor parameter, in a source
// file that imports from @angular/core; it grades each twice in one install, under the
// core set as --core-at's commit holds it and under the same set with
// tools/lib/angular-core-config.mjs as its configuration. The first is the control,
// taken on every submission. The rest of this text is of the happy-dom form.
//
// WHY. happy-dom 19.0.2, the core runner every frozen scaffold of 0.9 carried,
// returns null for the nextSibling of a <form> or a <select>, and solid's and
// svelte's compiled templates walk their nodes by nextSibling: a page with either
// followed by a sibling fails to mount, and every core assertion fails however
// right the code. This reads what the first measurement's grading would have said
// of such submissions with the defect gone.
//
// WHICH SUBMISSIONS. Every submission of the named task at the named framework,
// in the named run directories (both of 1.0's Stage 5 halves by default), whose
// kept tree holds `<form` or `<select` in a source file under src/. The tree is
// the one the harness kept (--keep-submissions), as it was submitted.
//
// HOW EACH IS GRADED. A fresh temporary directory holds the kept tree — its own
// package.json and package-lock.json, which are the frozen scaffold's unless the
// run changed them — installed with npm ci; happy-dom is then installed at the
// version asked, exactly, resolved at 20.14.6's publication instant as
// tools/build-scaffolds.mjs installs it; the task's core set is laid in as
// __core__ and run, and each assertion's verdict read off vitest's JSON report.
// Nothing in the repository is written but --out.
//
// THE CONTROL. --control grades --control-sample of the same submissions under
// the version the measurement ran (19.0.2) by the same procedure, so that a
// difference is the version's and not the procedure's: the control has to
// reproduce the verdicts the traces recorded.
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdtempSync, mkdirSync, cpSync, copyFileSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';
import { ANGULAR_CORE_CONFIG } from './lib/angular-core-config.mjs';

guardArgs(import.meta.url, { string: ['--task', '--framework', '--happy-dom', '--control', '--control-sample', '--dir', '--out', '--core-at'], boolean: ['--angular-jit', '--repaired-core'], multiple: ['--dir'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name, fallback) => { const i = args.indexOf(name); return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback; };
const refuse = (why) => { console.error(`regrade-core: ${why}`); process.exit(2); };
const TASK = flag('--task', null);
const JIT = args.includes('--angular-jit');
const REPAIRED = args.includes('--repaired-core');
const CORE_AT = flag('--core-at', null);
const FW = JIT ? 'angular' : flag('--framework', null);
if (!JIT && (!TASK || !FW)) refuse('--task and --framework are required');
if (JIT && REPAIRED) refuse('--angular-jit and --repaired-core are two passes');
if ((JIT || REPAIRED) && !CORE_AT) refuse(`${JIT ? '--angular-jit' : '--repaired-core'} needs --core-at, the commit whose core sets graded the runs`);
const VERSION = flag('--happy-dom', '20.14.6');
const CONTROL = flag('--control', null);
const SAMPLE = Number(flag('--control-sample', '3'));
const DIRS = args.filter((a, i) => i > 0 && args[i - 1] === '--dir');
const dirs = DIRS.length ? DIRS : ['stage5-0.9-claude-opus-5-5', 'stage5-0.9-claude-sonnet-5-5'];
const OUT = flag('--out', null);
const BEFORE = '2026-10-08T23:18:03.000Z';
const ELEMENT = /<(form|select)[\s>]/;
const JIT_FORM = /=\s*(input|output|model|viewChild|viewChildren|contentChild|contentChildren)(\.required)?\s*[<(]|constructor\s*\(\s*[^)\s]/;
/** Whether a kept tree reaches the defect this pass grades without. */
const reached = (tree) => {
  const files = walk(join(tree, 'src')).filter((p) => /\.(tsx|jsx|ts|js|svelte|vue)$/.test(p) && !(JIT && /\.spec\.ts$/.test(p))).map((p) => readFileSync(p, 'utf8'));
  return JIT ? files.some((t) => t.includes('@angular/core') && JIT_FORM.test(t)) : ELEMENT.test(files.join('\n'));
};

const sh = (cmd, cwd) => spawnSync(cmd, { cwd, shell: true, encoding: 'utf8', timeout: 900000, maxBuffer: 1 << 26 });
const walk = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'node_modules' ? [] : walk(join(d, e.name))) : [join(d, e.name)])) : []);

// ---- the submissions ----------------------------------------------------------------
const subs = [];
for (const dir of dirs) {
  const tdir = join(ROOT, 'traces', 'runs', dir);
  if (!existsSync(tdir)) refuse(`no traces/runs/${dir}`);
  const model = dir.replace(/^stage5-[^-]+-/, '');
  const adirRoot = join(ROOT, 'traces', 'runs', dir.replace(/-claude-.*$/, '-artifacts'), model);
  for (const f of readdirSync(tdir).filter((x) => (TASK ? x.startsWith(`${TASK}.${FW}.`) : x.split('.')[1] === FW) && x.endsWith('.json')).sort()) {
    const run = f.replace(/\.json$/, '');
    const trace = JSON.parse(readFileSync(join(tdir, f), 'utf8'));
    const adir = join(adirRoot, run);
    const runDir = existsSync(adir) ? readdirSync(adir).find((x) => x.startsWith('aoi-run-')) : null;
    if (!runDir) refuse(`${dir}/${f}: no kept submissions at ${adir}`);
    for (const a of trace.events.filter((e) => e.type === 'exec.accept')) {
      const tree = join(adir, runDir, 'submissions', String(a.submission_index));
      if (!REPAIRED && !reached(tree)) continue;
      subs.push({ task: f.split('.')[0], dir, model, run, submission: a.submission_index, tree, was: { passed: (a.core ?? []).filter((c) => c.passed).length, total: (a.core ?? []).length, green: a.green === true } });
    }
  }
}
console.log(REPAIRED ? `${subs.length} submission(s) of ${TASK} at ${FW}` : JIT ? `${subs.length} submission(s) at angular use a form the JIT compiler needs Angular's transform for` : `${subs.length} submission(s) of ${TASK} at ${FW} hold a <form> or <select>`);

// ---- grading ----------------------------------------------------------------------------
function grade(tree, version) {
  const d = mkdtempSync(join(tmpdir(), 'aoi-regrade-'));
  cpSync(tree, d, { recursive: true });
  if (sh('npm ci --no-audit --no-fund --prefer-offline', d).status !== 0) return { error: 'npm ci failed' };
  if (version !== '19.0.2' && sh(`npm i -D --save-exact happy-dom@${version} --before=${BEFORE} --no-audit --no-fund --prefer-offline`, d).status !== 0) return { error: `happy-dom@${version} did not install` };
  mkdirSync(join(d, '__core__'));
  cpSync(join(ROOT, 'tasks', TASK, 'core', FW), join(d, '__core__'), { recursive: true });
  copyFileSync(join(ROOT, 'tasks', TASK, 'core', 'assertions.mjs'), join(d, '__core__', 'assertions.mjs'));
  sh('npx vitest run --root . --config __core__/vitest.config.ts --reporter=json --outputFile=__core__/result.json', d);
  const installed = JSON.parse(readFileSync(join(d, 'node_modules', 'happy-dom', 'package.json'), 'utf8')).version;
  try {
    const j = JSON.parse(readFileSync(join(d, '__core__', 'result.json'), 'utf8'));
    const tests = j.testResults.flatMap((t) => t.assertionResults.map((x) => ({ test_id: x.title, passed: x.status === 'passed' })));
    return { happy_dom: installed, passed: tests.filter((t) => t.passed).length, total: tests.length, core: tests };
  } catch { return { happy_dom: installed, error: 'no report' }; }
}

/** One install, graded under the core set as it was and under it with Angular's transform: [now, control]. */
function gradeJit(s) {
  const d = mkdtempSync(join(tmpdir(), 'aoi-regrade-'));
  cpSync(s.tree, d, { recursive: true });
  if (sh('npm ci --no-audit --no-fund --prefer-offline', d).status !== 0) return [{ error: 'npm ci failed' }, null];
  mkdirSync(join(d, '__core__'));
  const at = (rel) => { const r = spawnSync('git', ['show', `${CORE_AT}:tasks/${s.task}/core/${rel}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status !== 0) refuse(`${CORE_AT} holds no tasks/${s.task}/core/${rel}`); return r.stdout; };
  for (const f of ['core.test.ts', 'mount.ts', 'setup.ts', 'vitest.config.ts']) writeFileSync(join(d, '__core__', f), at(`angular/${f}`));
  writeFileSync(join(d, '__core__', 'assertions.mjs'), at('assertions.mjs'));
  writeFileSync(join(d, '__core__', 'jit.config.ts'), ANGULAR_CORE_CONFIG);
  return ['jit.config.ts', 'vitest.config.ts'].map((config) => {
    sh(`npx vitest run --root . --config __core__/${config} --reporter=json --outputFile=__core__/${config}.json`, d);
    try {
      const tests = JSON.parse(readFileSync(join(d, '__core__', `${config}.json`), 'utf8')).testResults.flatMap((t) => t.assertionResults.map((x) => ({ test_id: x.title, passed: x.status === 'passed' })));
      return { config: config === 'jit.config.ts' ? 'with angularJitApplicationTransform' : 'as measured', passed: tests.filter((t) => t.passed).length, total: tests.length, core: tests };
    } catch { return { error: 'no report' }; }
  });
}

/** The core set's files as --core-at's commit holds them, or as this tree does: { "<name under __core__>": text }. */
function coreSet(at) {
  const names = readdirSync(join(ROOT, 'tasks', TASK, 'core', FW));
  const read = (rel) => {
    if (!at) return readFileSync(join(ROOT, 'tasks', TASK, 'core', ...rel.split('/')), 'utf8');
    const r = spawnSync('git', ['show', `${at}:tasks/${TASK}/core/${rel}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
    if (r.status !== 0) refuse(`${at} holds no tasks/${TASK}/core/${rel}`);
    return r.stdout;
  };
  return Object.fromEntries([...names.map((n) => [n, read(`${FW}/${n}`)]), ['assertions.mjs', read('assertions.mjs')]]);
}
const installs = new Map();
/** node_modules for a tree's package.json and lockfile, installed once for every tree that has the same two. */
function installFor(tree) {
  const texts = ['package.json', 'package-lock.json'].map((f) => readFileSync(join(tree, f), 'utf8'));
  const key = createHash('sha256').update(texts.join('\0')).digest('hex');
  if (!installs.has(key)) {
    const h = mkdtempSync(join(tmpdir(), 'aoi-regrade-install-'));
    ['package.json', 'package-lock.json'].forEach((f, i) => writeFileSync(join(h, f), texts[i]));
    installs.set(key, sh('npm ci --no-audit --no-fund --prefer-offline', h).status === 0 ? join(h, 'node_modules') : null);
  }
  return installs.get(key);
}
/** One submission under this tree's core set and under --core-at's: [now, control]. */
async function gradeRepaired(s, sets) {
  const nm = installFor(s.tree);
  if (!nm) return [{ error: 'npm ci failed' }, null];
  const graded = [];
  for (const files of sets) {
    const d = mkdtempSync(join(tmpdir(), 'aoi-regrade-'));
    cpSync(s.tree, d, { recursive: true });
    symlinkSync(nm, join(d, 'node_modules'), 'junction');
    mkdirSync(join(d, '__core__'));
    for (const [n, text] of Object.entries(files)) writeFileSync(join(d, '__core__', n), text);
    await new Promise((done) => { spawn('npx vitest run --root . --config __core__/vitest.config.ts --reporter=json --outputFile=__core__/result.json', { cwd: d, shell: true, stdio: 'ignore' }).on('close', done); });
    try {
      const tests = JSON.parse(readFileSync(join(d, '__core__', 'result.json'), 'utf8')).testResults.flatMap((t) => t.assertionResults.map((x) => ({ test_id: x.title, passed: x.status === 'passed' })));
      graded.push({ passed: tests.filter((t) => t.passed).length, total: tests.length, core: tests });
    } catch { graded.push({ error: 'no report' }); }
  }
  return graded;
}

const out = [];
const summary = () => ({
  submissions: out.length,
  changed: out.filter((s) => s.now?.total > 0 && s.now.passed !== s.was.passed).length,
  pass_every_assertion_now: out.filter((s) => s.now?.total > 0 && s.now.passed === s.now.total).length,
  control_reproduces: out.every((s) => s.control?.passed === s.was.passed && s.control?.total === s.was.total),
});
const record = () => (REPAIRED ? {
  _what: `1.0's kept submissions of ${TASK} at ${FW}, graded again under the core set as this tree holds it and as ${CORE_AT} held it (tools/regrade-core.mjs --repaired-core, audit §334). Until §334 the set pressed one button two and three times inside one task, which no user can do and between which react renders nothing.`,
  task: TASK,
  framework: FW,
  dirs,
  remedy: 'one press at a time, the page at rest after each',
  audit: '§334',
  core_sets_at: CORE_AT,
  control: { sample: 'every submission', why: 'the same install under the core set the measurement ran, which has to reproduce the verdicts the traces recorded' },
  submissions: out,
  summary: summary(),
} : JIT ? {
  _what: "1.0's kept submissions at angular that use a form the JIT compiler needs Angular's transform for, graded again under the core set with the transform in its configuration (tools/regrade-core.mjs --angular-jit, audit §332). Until §332 the angular core runner compiled just in time without it, and a component that builds with a signal input(), a query or an injected constructor parameter could fail.",
  task: TASK ?? 'every task',
  framework: FW,
  dirs,
  remedy: 'angularJitApplicationTransform, as tools/lib/angular-core-config.mjs runs it',
  core_sets_at: CORE_AT,
  control: { sample: 'every submission', why: 'the same install under the configuration the measurement ran, which has to reproduce the verdicts the traces recorded' },
  submissions: out,
  summary: summary(),
} : {
  _what: `1.0's kept submissions of ${TASK} at ${FW} that hold a <form> or <select>, graded again under the core set with the core runner's happy-dom at ${VERSION} (tools/regrade-core.mjs, audit §324). happy-dom 19.0.2, which the first measurement ran, returns null for the nextSibling of either element, and solid's and svelte's compiled templates walk their nodes by it.`,
  task: TASK,
  framework: FW,
  dirs,
  happy_dom: VERSION,
  installed_at: `exactly, resolved at ${BEFORE}, as tools/build-scaffolds.mjs installs it`,
  control: CONTROL ? { happy_dom: CONTROL, sample: SAMPLE, why: 'the same procedure under the version the measurement ran, which has to reproduce the verdicts the traces recorded' } : null,
  submissions: out,
  summary: {
    submissions: out.length,
    failed_every_assertion_then: out.filter((s) => s.was.total > 0 && s.was.passed === 0).length,
    pass_every_assertion_now: out.filter((s) => s.now?.total > 0 && s.now.passed === s.now.total).length,
    control_reproduces: CONTROL ? out.filter((s) => s.control).every((s) => s.control.passed === s.was.passed) : null,
  },
});
let n = 0;
if (REPAIRED) {
  const sets = [coreSet(null), coreSet(CORE_AT)];
  const rows = new Array(subs.length);
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (n < subs.length) {
      const i = n++; const s = subs[i];
      const [now, control] = await gradeRepaired(s, sets);
      rows[i] = { model: s.model, run: s.run, submission: s.submission, was: s.was, now, control };
    }
  }));
  out.push(...rows);
  for (const r of out.filter((x) => x.now?.passed !== x.was.passed || x.control?.passed !== x.was.passed)) console.log(`${r.model} ${r.run} submission ${r.submission}: was ${r.was.passed}/${r.was.total}, repaired ${r.now.passed ?? r.now.error}/${r.now.total ?? ''}, control ${r.control?.passed ?? r.control?.error}/${r.control?.total ?? ''}`);
}
for (const s of REPAIRED ? [] : subs) {
  if (JIT) {
    const [now, control] = gradeJit(s);
    out.push({ model: s.model, run: s.run, submission: s.submission, was: s.was, now, control });
    console.log(`${s.model} ${s.run} submission ${s.submission}: was ${s.was.passed}/${s.was.total}, with the transform ${now.passed ?? now.error}/${now.total ?? ''}, control ${control?.passed ?? control?.error}/${control?.total ?? ''}`);
    continue;
  }
  const now = grade(s.tree, VERSION);
  const control = CONTROL && n < SAMPLE ? grade(s.tree, CONTROL) : null;
  n += 1;
  out.push({ model: s.model, run: s.run, submission: s.submission, was: s.was, now, ...(control ? { control } : {}) });
  console.log(`${s.model} ${s.run} submission ${s.submission}: was ${s.was.passed}/${s.was.total}, @${now.happy_dom ?? '?'} ${now.passed ?? now.error}/${now.total ?? ''}${control ? `, control @${control.happy_dom} ${control.passed ?? control.error}/${control.total ?? ''}` : ''}`);
  if (OUT) writeFileSync(join(ROOT, OUT), JSON.stringify(record(), null, 2) + '\n');
}
const r = record();
if (OUT) writeFileSync(join(ROOT, OUT), JSON.stringify(r, null, 2) + '\n');
console.log(JSON.stringify(r.summary));
