#!/usr/bin/env node
// Grade kept submissions of a measurement again, under the core set with the core
// runner's happy-dom at another version (audit §323, §324).
//
//   node tools/regrade-core.mjs --task t-two-field-form --framework solid
//        [--happy-dom 20.14.6] [--control 19.0.2] [--control-sample 3]
//        [--dir stage5-0.9-claude-opus-5-5]... [--out corpus/regrade-happy-dom-1.0.json]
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
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdtempSync, mkdirSync, cpSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--task', '--framework', '--happy-dom', '--control', '--control-sample', '--dir', '--out'], multiple: ['--dir'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name, fallback) => { const i = args.indexOf(name); return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback; };
const refuse = (why) => { console.error(`regrade-core: ${why}`); process.exit(2); };
const TASK = flag('--task', null);
const FW = flag('--framework', null);
if (!TASK || !FW) refuse('--task and --framework are required');
const VERSION = flag('--happy-dom', '20.14.6');
const CONTROL = flag('--control', null);
const SAMPLE = Number(flag('--control-sample', '3'));
const DIRS = args.filter((a, i) => i > 0 && args[i - 1] === '--dir');
const dirs = DIRS.length ? DIRS : ['stage5-0.9-claude-opus-5-5', 'stage5-0.9-claude-sonnet-5-5'];
const OUT = flag('--out', null);
const BEFORE = '2026-10-08T23:18:03.000Z';
const ELEMENT = /<(form|select)[\s>]/;

const sh = (cmd, cwd) => spawnSync(cmd, { cwd, shell: true, encoding: 'utf8', timeout: 900000, maxBuffer: 1 << 26 });
const walk = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'node_modules' ? [] : walk(join(d, e.name))) : [join(d, e.name)])) : []);

// ---- the submissions ----------------------------------------------------------------
const subs = [];
for (const dir of dirs) {
  const tdir = join(ROOT, 'traces', 'runs', dir);
  if (!existsSync(tdir)) refuse(`no traces/runs/${dir}`);
  const model = dir.replace(/^stage5-[^-]+-/, '');
  const adirRoot = join(ROOT, 'traces', 'runs', dir.replace(/-claude-.*$/, '-artifacts'), model);
  for (const f of readdirSync(tdir).filter((x) => x.startsWith(`${TASK}.${FW}.`) && x.endsWith('.json')).sort()) {
    const run = f.replace(/\.json$/, '');
    const trace = JSON.parse(readFileSync(join(tdir, f), 'utf8'));
    const adir = join(adirRoot, run);
    const runDir = existsSync(adir) ? readdirSync(adir).find((x) => x.startsWith('aoi-run-')) : null;
    if (!runDir) refuse(`${dir}/${f}: no kept submissions at ${adir}`);
    for (const a of trace.events.filter((e) => e.type === 'exec.accept')) {
      const tree = join(adir, runDir, 'submissions', String(a.submission_index));
      const text = walk(join(tree, 'src')).filter((p) => /\.(tsx|jsx|ts|js|svelte|vue)$/.test(p)).map((p) => readFileSync(p, 'utf8')).join('\n');
      if (!ELEMENT.test(text)) continue;
      subs.push({ dir, model, run, submission: a.submission_index, tree, was: { passed: (a.core ?? []).filter((c) => c.passed).length, total: (a.core ?? []).length, green: a.green === true } });
    }
  }
}
console.log(`${subs.length} submission(s) of ${TASK} at ${FW} hold a <form> or <select>`);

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

const out = [];
const record = () => ({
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
for (const s of subs) {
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
