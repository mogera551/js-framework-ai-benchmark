#!/usr/bin/env node
// #23's view (audit §309, decision 3; §311): §5.2-I's two routes per (framework,
// norm) pair, read as a detection rate on the catalog's violation examples and a
// false-flag rate on the specificity sample §5.2-I names — the reference
// implementations of the ten framework-independent code-producing tasks — with
// Youden's J beside them. Unscored. carry-forward 20: the routes were measured on
// the catalog examples' own references, not on that sample; this measures them
// there.
//
//   node tools/measure-i-specificity.mjs [--framework <fw>] [--out <file.json>]
//
// A FLAG COUNTS ONLY FROM WHAT CAUGHT THAT NORM. A reference is a false flag for a
// pair when a lint rule or type-check code that flagged at least one of the pair's
// sample violations flags it (static), or when running it emits a diagnostic of a
// kind the pair's violations emitted (runtime). An unrelated warning is not a flag.
//
// STATIC. The lint and the type check are the ones tools/measure-static.mjs runs,
// from catalog/examples, with the same configurations. The ten references' code
// files are laid in for the run under catalog/examples/n-zz-references/<fw>/<task>/
// — the configurations take n-*/<fw>/** — and taken out after; the directory is
// git-ignored. Violations and references are read off one run of each half.
//
// RUNTIME. Only a pair whose violations emitted a diagnostic has a kind to look
// for; for the rest the route caught nothing and can flag nothing. Each reference
// is run under its task's core set on the framework's frozen scaffold, installed
// once (tools/classifiers/lib/checkers.mjs), and the console output vitest relays
// is read. The detection rate is the catalog's recorded one (catalog/
// classification.json), which tools/measure-runtime.mjs reproduces.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, mkdtempSync, rmSync, cpSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readEslint, readTsc, readSvelteCheck } from './lib/static-route.mjs';
import { guardArgs } from './lib/cli.mjs';
import { installed, frozenScaffoldRecord } from './classifiers/lib/checkers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EX = join(ROOT, 'catalog', 'examples');
const NM = join(EX, 'node_modules');
const LAY = 'n-zz-references';
const slash = (p) => String(p).split(sep).join('/').replace(/\/{2,}/g, '/');
const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'];

// The routes, as tools/measure-static.mjs runs them (that file's ROUTES; kept in
// step by hand, the configurations being the catalog's).
const TSC = join(NM, 'typescript', 'bin', 'tsc');
const NGLINT = join(EX, '_nglint');
const VUELINT = join(EX, '_vuelint', 'node_modules');
const ROUTES = {
  react: { lint: 'eslint.hooks-only.config.mjs', glob: 'n-*/react/**/*.tsx', ext: 'tsx', type: { bin: TSC, args: ['--noEmit', '--pretty', 'false', '-p', 'tsconfig.json'], read: 'tsc' } },
  vue: { lint: 'eslint.vue-only.config.mjs', glob: 'n-*/vue/**/*.vue', ext: 'vue', needsVueParser: true, type: { bin: join(NM, 'vue-tsc', 'bin', 'vue-tsc.js'), args: ['--noEmit', '--pretty', 'false', '-p', 'tsconfig.vue.json'], read: 'tsc' } },
  svelte: { lint: 'eslint.svelte-only.config.mjs', glob: 'n-*/svelte/**/*.svelte', ext: 'svelte', type: { bin: join(NM, 'svelte-check', 'bin', 'svelte-check'), args: ['--tsconfig', './tsconfig.svelte.json', '--output', 'machine'], read: 'svelte' } },
  solid: { lint: 'eslint.solid-only.config.mjs', glob: 'n-*/solid/**/*.tsx', ext: 'tsx', type: { bin: TSC, args: ['--noEmit', '--pretty', 'false', '-p', 'tsconfig.solid.json'], read: 'tsc' } },
  angular: { eslint: join(NGLINT, 'node_modules', 'eslint', 'bin', 'eslint.js'), lint: join('_nglint', 'eslint.config.mjs'), glob: 'n-*/angular/**/*.ts', ext: 'ts', extraGlobs: ['_probe/ng-lint-canary/**/*.ts'], type: { bin: TSC, args: ['--noEmit', '--pretty', 'false', '-p', 'tsconfig.angular.json'], read: 'tsc' } },
};
const CODE = /\.(tsx?|jsx?|vue|svelte|html)$/;

/** The specificity sample: the matrix's code-producing tasks that are not traps. */
export function specificitySample(root = ROOT) {
  const matrix = JSON.parse(readFileSync(join(root, 'catalog', 'tasks-0.9.json'), 'utf8')).matrix_tasks;
  return matrix.filter((t) => {
    const m = JSON.parse(readFileSync(join(root, 'tasks', t, 'task.json'), 'utf8'));
    return m.type !== 'Trap' && m.type !== 'Comprehension';
  });
}

function sampleOf(classification, normId, fw) {
  const dir = join(EX, normId, fw);
  const files = existsSync(dir) ? readdirSync(dir) : [];
  const ids = files.filter((f) => /^violation-\d{2}\./.test(f)).sort().map((f) => f.slice(10, 12)).slice(0, classification.n_ex);
  return { ids, file: (id) => files.find((f) => f.startsWith(`violation-${id}.`)), dir };
}

const run = (bin, argv, env) => spawnSync(process.execPath, [bin, ...argv], { cwd: EX, encoding: 'utf8', maxBuffer: 1 << 28, env: env ?? process.env });

/** One run of each static half over the examples and the laid references. */
function staticRun(fw, tasks, problems) {
  const route = ROUTES[fw];
  const laid = [];
  for (const t of tasks) {
    const from = join(ROOT, 'tasks', t, 'reference', fw, 'files', 'src');
    const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (CODE.test(e.name)) laid.push({ task: t, from: p, to: join(EX, LAY, fw, t, 'src', relative(from, p)) }); } };
    walk(from);
  }
  for (const f of laid) { mkdirSync(dirname(f.to), { recursive: true }); cpSync(f.from, f.to); }
  try {
    const env = route.needsVueParser ? { ...process.env, NODE_PATH: [resolve(VUELINT), NM].join(process.platform === 'win32' ? ';' : ':') } : process.env;
    const lint = run(route.eslint ?? join(NM, 'eslint', 'bin', 'eslint.js'), ['-c', route.lint, '--format', 'json', '--no-warn-ignored', route.glob, `${LAY}/${fw}/**/*.${route.ext}`, ...(route.extraGlobs ?? [])], env);
    let lintRead;
    try { lintRead = readEslint(JSON.parse(lint.stdout)); } catch { problems.push(`${fw} lint: no readable JSON (exit ${lint.status})`); return null; }
    if (lintRead.fatal.length) problems.push(`${fw} lint: ${lintRead.fatal.length} file(s) the linter could not parse, e.g. ${lintRead.fatal[0]}`);
    const linted = laid.filter((f) => f.to.endsWith(`.${route.ext}`));
    const unread = linted.filter((f) => !lintRead.seen.has(slash(f.to)));
    if (unread.length) problems.push(`${fw} lint: ${unread.length} laid reference file(s) not in the linter's results, e.g. ${unread[0].to}`);
    const type = run(route.type.bin, route.type.args);
    const typeText = `${type.stdout ?? ''}\n${type.stderr ?? ''}`;
    const typeRead = route.type.read === 'svelte' ? readSvelteCheck(typeText) : readTsc(typeText);
    const codesAt = (map, abs) => map.get(slash(abs)) ?? [...map.entries()].filter(([p]) => p.endsWith(slash(relative(EX, abs)))).flatMap(([, c]) => c);
    return {
      codes: (abs) => [...new Set([...codesAt(lintRead.flagged, abs), ...codesAt(typeRead.flagged, abs)])],
      laid,
      linted: linted.length,
    };
  } finally {
    rmSync(join(EX, LAY), { recursive: true, force: true });
  }
}

// ---- runtime -------------------------------------------------------------------------

/** The console output vitest relays: each `stdout | …` / `stderr | …` block's first line. */
export function consoleLines(output) {
  const lines = String(output ?? '').replace(/\u001b\[[0-9;]*m/g, '').split(/\r?\n/);
  const out = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (!/^(stdout|stderr) \| /.test(lines[i])) continue;
    const first = lines.slice(i + 1).find((l) => l.trim() !== '');
    if (first !== undefined) out.push(first.trim());
  }
  return out;
}

/** A diagnostic kind: its first line with the console level, the substitution
 *  markers and what follows the first of them taken off, at most 60 characters. */
export const kindOf = (line) => String(line).replace(/^(warn|error|log|info): /, '').split('\n')[0].split('%s')[0].trim().slice(0, 60);

function runCore(fw, task) {
  const home = installed(fw, ROOT);
  const { dir, rec } = frozenScaffoldRecord(fw, ROOT);
  const work = mkdtempSync(join(home, 'spec-'));
  try {
    for (const f of rec.files) {
      if (f.path === 'package-lock.json') continue;
      const to = join(work, ...f.path.split('/').map((s) => (s === '_gitignore' ? '.gitignore' : s)));
      mkdirSync(dirname(to), { recursive: true });
      cpSync(join(dir, 'files', ...f.path.split('/')), to);
    }
    cpSync(join(ROOT, 'tasks', task, 'reference', fw, 'files'), work, { recursive: true });
    cpSync(join(ROOT, 'tasks', task, 'core', fw), join(work, '__core__'), { recursive: true });
    cpSync(join(ROOT, 'tasks', task, 'core', 'assertions.mjs'), join(work, '__core__', 'assertions.mjs'));
    // SvelteKit writes .svelte-kit/tsconfig.json, which the scaffold's tsconfig
    // extends, at sync — the install's prepare script, which the shared install
    // does not run (tools/classifiers/lib/checkers.mjs installs with --ignore-scripts).
    if (fw === 'svelte') spawnSync(process.execPath, [join(home, 'node_modules', '@sveltejs', 'kit', 'svelte-kit.js'), 'sync'], { cwd: work, encoding: 'utf8' });
    const r = spawnSync(process.execPath, [join(home, 'node_modules', 'vitest', 'vitest.mjs'), 'run', '--root', '.', '--config', '__core__/vitest.config.ts'], { cwd: work, encoding: 'utf8', maxBuffer: 1 << 26, timeout: 300000 });
    const output = `${r.stdout ?? ''}\n${r.stderr ?? ''}`;
    return { status: r.status, lines: consoleLines(output), passed: r.status === 0 };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

// ---- the measurement ----------------------------------------------------------------------

export function measure({ only = null, log = () => {} } = {}) {
  const classification = JSON.parse(readFileSync(join(ROOT, 'catalog', 'classification.json'), 'utf8'));
  const nEx = classification.n_ex;
  const tasks = specificitySample();
  if (tasks.length !== 10) throw new Error(`the specificity sample holds ${tasks.length} tasks, and §5.2-I names ten`);
  const problems = [];
  const pairs = [];
  const runtimeRuns = {};
  // Every static finding on each reference, whatever rule raised it: carry-forward
  // 20's other question — whether a flag is any finding — read beside the view.
  const anyFindings = {};
  for (const fw of FRAMEWORKS.filter((f) => !only || f === only)) {
    const mine = classification.measured.filter((m) => m.framework === fw);
    if (!mine.length) continue;
    log(`${fw}: static`);
    const st = staticRun(fw, tasks, problems);
    if (!st) continue;
    anyFindings[fw] = Object.fromEntries(tasks.map((t) => [t, [...new Set(st.laid.filter((f) => f.task === t).flatMap((f) => st.codes(f.to)))].sort()]));
    // Runtime: the references run once each, where some pair of this framework has a kind to look for.
    const kinds = new Map(mine.map((m) => [m.norm_id, [...new Set((m.runtime?.diagnostics_seen ?? []).map(kindOf).filter(Boolean))]]));
    const needRuntime = mine.some((m) => (m.runtime?.violations_with_a_diagnostic ?? 0) > 0);
    const ran = new Map();
    if (needRuntime) {
      for (const t of tasks) {
        log(`${fw}: runtime ${t}`);
        const r = runCore(fw, t);
        ran.set(t, r);
        if (!r.passed) problems.push(`${fw} ${t}: the reference did not pass its core set when run for the runtime route (exit ${r.status})`);
      }
      runtimeRuns[fw] = Object.fromEntries([...ran].map(([t, r]) => [t, { passed: r.passed, console_lines: r.lines.length, kinds: [...new Set(r.lines.map(kindOf))] }]));
    }
    for (const m of mine) {
      const s = sampleOf(classification, m.norm_id, fw);
      if (s.ids.length !== nEx) { problems.push(`${m.norm_id}/${fw}: ${s.ids.length} violation(s) on disk, the sample needs ${nEx}`); continue; }
      const violCodes = s.ids.map((id) => st.codes(join(s.dir, s.file(id))));
      const caught = [...new Set(violCodes.flat())].sort();
      const detected = violCodes.filter((c) => c.length).length;
      const flagged = tasks.map((t) => ({ task: t, codes: [...new Set(st.laid.filter((f) => f.task === t).flatMap((f) => st.codes(f.to)).filter((c) => caught.includes(c)))].sort() })).filter((x) => x.codes.length);
      const sRate = (k, n) => Math.round((k / n) * 10000) / 10000;
      const staticRow = { detected, detection: sRate(detected, nEx), caught_by: caught, false_flags: flagged.length, false_flag_rate: sRate(flagged.length, tasks.length), J: sRate(detected, nEx) - sRate(flagged.length, tasks.length), flagged_references: flagged };
      staticRow.J = Math.round(staticRow.J * 10000) / 10000;
      const rv = m.runtime?.violations_with_a_diagnostic ?? 0;
      const k = kinds.get(m.norm_id) ?? [];
      const rFlagged = rv > 0 ? tasks.filter((t) => (ran.get(t)?.lines ?? []).some((l) => k.some((kind) => kindOf(l).startsWith(kind)))) : [];
      const runtimeRow = { detected: rv, detection: sRate(rv, nEx), kinds: k, false_flags: rFlagged.length, false_flag_rate: sRate(rFlagged.length, tasks.length), flagged_references: rFlagged };
      runtimeRow.J = Math.round((runtimeRow.detection - runtimeRow.false_flag_rate) * 10000) / 10000;
      if (rv === 0) runtimeRow.note = 'no violation emitted a diagnostic, so the route has no kind to flag a reference with';
      pairs.push({ framework: fw, norm: m.norm_id, classification: m.classification, recorded: { static: m.static, runtime: { violations_with_a_diagnostic: rv, references_with_a_diagnostic: m.runtime?.references_with_a_diagnostic ?? null } }, static: staticRow, runtime: runtimeRow });
    }
  }
  return { tasks, nEx, pairs, runtimeRuns, anyFindings, problems };
}

function main() {
  guardArgs(import.meta.url, { string: ['--framework', '--out'] });
  const args = process.argv.slice(2);
  const at = (f) => { const k = args.indexOf(f); return k >= 0 ? args[k + 1] : null; };
  const only = at('--framework');
  if (only && !FRAMEWORKS.includes(only)) { console.error(`no framework ${only}`); process.exit(2); }
  const m = measure({ only, log: (s) => console.log(s) });
  const doc = {
    _what: "#23's view (audit §309, §311): §5.2-I's static and runtime routes per (framework, norm) pair — detection on the catalog's first n_ex violation examples, false flags on the reference implementations of the ten framework-independent code-producing tasks (§5.2-I's specificity sample; carry-forward 20), a flag counting only from a rule, code or diagnostic kind that caught one of the pair's violations — and Youden's J. Unscored. tools/measure-i-specificity.mjs writes it.",
    measured_by: 'tools/measure-i-specificity.mjs',
    specificity_sample: m.tasks,
    n_ex: m.nEx,
    pairs: m.pairs,
    runtime_runs: m.runtimeRuns,
    static_findings_on_references: m.anyFindings,
    problems: m.problems,
  };
  for (const p of m.pairs) console.log(`${p.framework.padEnd(8)} ${p.norm.padEnd(40)} static ${p.static.detected}/${m.nEx} vs ${p.static.false_flags}/10 J ${p.static.J}   runtime ${p.runtime.detected}/${m.nEx} vs ${p.runtime.false_flags}/10 J ${p.runtime.J}`);
  for (const p of m.problems) console.error(`PROBLEM ${p}`);
  const out = at('--out');
  if (out) { writeFileSync(out, `${JSON.stringify(doc, null, 1)}\n`); console.log(`wrote ${out}`); }
  process.exit(m.problems.length ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
