#!/usr/bin/env node
// Rebuild each framework's starting scaffold as the panel froze it, and freeze
// it in the repository.
//
//   node tools/build-scaffolds.mjs [--framework <fw>] [--check]
//
// WHY THIS EXISTS (audit §223). The panel froze one version per framework
// (catalog/panel.proposed.json), read off what §3.6's gate run resolved on
// 2026-08-23 (tools/gate-results/<fw>.json). The harness then scaffolded every
// run afresh — `npm create vite@latest`, `sv@latest`, a caret range resolved by
// `npm install` on the day — so the framework a run met was whatever was newest
// that day, and the trace stamped the panel's version regardless. By 2026-10
// react had moved to 19.3, vue's template asked for more than the frozen 3.5.41,
// and SvelteKit 3 had removed `$lib`, so the svelte references no longer built.
// §3.6 and §9-4 freeze the framework version; the instrument did not.
//
// WHAT IT DOES, PER FRAMEWORK. The scaffold command is the pair spec's, with its
// CLI pinned to the newest version published before the gate run (within the
// major the spec names, where it names one). It runs with npm's `before` set to
// that instant, and so do the install and the core install, so every package
// resolves to what was newest then — which is what the gate run resolved. Then
// it checks the reconstruction rather than trusting it:
//
//   - the framework package installed is the panel's frozen version, and
//   - the scaffold's files, with the t-note-list reference laid in, are the
//     files the gate record lists for that task.
//
// What is written: tools/scaffolds/<fw>/files/ — the scaffold as the CLI wrote
// it, plus the package.json and package-lock.json the two installs left — and
// tools/scaffolds/<fw>/scaffold.json, which records the instant, the pinned
// CLI, the resolved versions and a digest of every file. A file named
// .gitignore is stored as _gitignore, so the scaffold's own ignore rules do not
// decide what this repository tracks; tools/harness.mjs renames it back.
//
// THE CORE RUNNER'S happy-dom (audit §323, §324). The core install resolved
// happy-dom@^19.0.2 at the gate run's instant, which is 19.0.2, and in 19.0.2 the
// nextSibling of a <form> or a <select> is null: solid's and svelte's compiled
// templates walk their nodes by nextSibling, so a page with either followed by a
// sibling fails to mount and every core assertion fails, however right the code.
// At 1.0 it cost opus's solid t-two-field-form 56 of 60 first submissions. From
// 1.1 a third install puts happy-dom 20.14.6 over it, pinned exactly and resolved at
// its own publication instant: the packages it brings are the newest then, and
// nothing else the lockfile holds moves (the user's decision on the
// recommendation, audit §324). The second install is 0.9's, kept here rather than
// read off the pair spec, whose core_install now names 20.14.6 for the tools that
// install a scaffold afresh.
//
// --check rebuilds into a temporary directory and compares against what is
// committed, without writing.
//
// Exit status: 0 when every framework rebuilt and passed both checks; 1 when
// one did not; 2 on usage error.

import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { scaffoldDigest } from './lib/scaffold.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--framework'], boolean: ['--check'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'tools', 'scaffolds');
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const ONLY = flag('--framework', null);
const CHECK = args.includes('--check');
const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'];
if (ONLY && !FRAMEWORKS.includes(ONLY)) { console.error(`no framework "${ONLY}" — the panel is ${FRAMEWORKS.join(', ')}`); process.exit(2); }

// The packages whose resolved versions the record carries beside the framework
// itself: the build tool, the compiler, and the two the core install adds.
const WATCH = ['vite', 'typescript', 'vitest', 'happy-dom', '@sveltejs/kit', '@sveltejs/vite-plugin-svelte',
  '@vitejs/plugin-react', '@vitejs/plugin-vue', 'vite-plugin-solid', '@angular/cli', '@angular/build', 'vue-tsc', 'react-dom'];
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', '.angular', '.svelte-kit', '.vite']);

const sha = (buf) => createHash('sha256').update(buf).digest('hex');
/** The core install at the gate run's instant, as 0.9 froze it. */
const CORE_INSTALL_0_9 = 'npm i -D vitest@^3.2.4 happy-dom@^19.0.2';
/** The core runner installed over it from 1.1 (audit §324): one second after 20.14.6 was published. */
const RUNNER = { package: 'happy-dom', version: '20.14.6', before: '2026-10-08T23:18:03.000Z' };
function sh(cmd, cwd, env) {
  const r = spawnSync(cmd, { cwd, shell: true, encoding: 'utf8', timeout: 900000, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, ...env } });
  return { status: r.status === null ? 1 : r.status, out: `${r.stdout ?? ''}${r.stderr ?? ''}` };
}
function walk(dir, prefix = '') {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walk(join(dir, e.name), rel));
    else if (e.isFile()) out.push(rel);
  }
  return out.sort();
}
const stored = (rel) => rel.split('/').map((p) => (p === '.gitignore' ? '_gitignore' : p)).join('/');
const cmp = (a, b) => { const x = a.split('.').map(Number); const y = b.split('.').map(Number); for (let i = 0; i < 3; i += 1) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };

// The newest stable version of `pkg` published before `before`, inside `major`
// when one is given. npm's own `before` does the same for dependencies; the CLI
// is pinned by name so the record says which one ran.
function pinnedCli(pkg, major, before) {
  const r = sh(`npm view ${pkg} time --json`, ROOT);
  if (r.status !== 0) throw new Error(`npm view ${pkg} failed: ${r.out.trim().split(/\r?\n/)[0]}`);
  const times = JSON.parse(r.out);
  const ok = Object.entries(times)
    .filter(([v, t]) => /^\d+\.\d+\.\d+$/.test(v) && t < before && (major === null || v.split('.')[0] === major))
    .map(([v]) => v).sort(cmp);
  if (!ok.length) throw new Error(`no version of ${pkg} published before ${before}`);
  return ok.at(-1);
}

// The four scaffold commands the pair specs carry, and where their CLI is named.
function pinCommand(command, before) {
  const forms = [
    [/npm create vite@latest/, 'create-vite', null, (v) => `npm create vite@${v}`],
    [/npm create vue@latest/, 'create-vue', null, (v) => `npm create vue@${v}`],
    [/sv@latest/, 'sv', null, (v) => `sv@${v}`],
    [/@angular\/cli@(\d+)/, '@angular/cli', 'major', (v) => `@angular/cli@${v}`],
  ];
  for (const [re, pkg, majorFrom, to] of forms) {
    const m = command.match(re);
    if (!m) continue;
    const version = pinnedCli(pkg, majorFrom ? m[1] : null, before);
    return { package: pkg, version, command: command.replace(re, to(version)) };
  }
  throw new Error(`a scaffold command this tool does not know how to pin: ${command}`);
}

let failed = 0;
for (const fw of FRAMEWORKS.filter((f) => !ONLY || f === ONLY)) {
  const spec = JSON.parse(readFileSync(join(ROOT, 'tools', 'pair-specs', `${fw}.t-note-list.json`), 'utf8'));
  const gate = JSON.parse(readFileSync(join(ROOT, 'tools', 'gate-results', `${fw}.json`), 'utf8'));
  const gateTask = JSON.parse(readFileSync(join(ROOT, 'tools', 'gate-results', `${fw}.t-note-list.json`), 'utf8'));
  const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
  const frozen = panel.proposed.find((p) => p.framework === fw)?.version;
  const before = gate.measured_at_utc;
  const problems = [];
  const work = mkdtempSync(join(tmpdir(), `aoi-scaffold-${fw}-`));
  const proj = join(work, spec.project_dir || 'app');
  const env = { npm_config_before: before };
  try {
    const cli = pinCommand(spec.scaffold, before);
    console.log(`${fw}: before ${before}, ${cli.package}@${cli.version}`);
    let r = sh(cli.command, work, env);
    if (r.status !== 0 || !existsSync(proj)) throw new Error(`scaffold failed: ${r.out.trim().split(/\r?\n/).slice(-3).join(' | ')}`);
    const scaffoldFiles = walk(proj);
    const texts = new Map(scaffoldFiles.map((f) => [f, readFileSync(join(proj, f))]));

    const install = `${spec.install} --before=${before} --no-audit --no-fund`;
    const coreInstall = `${CORE_INSTALL_0_9} --before=${before} --no-audit --no-fund`;
    const runnerInstall = `npm i -D --save-exact ${RUNNER.package}@${RUNNER.version} --before=${RUNNER.before} --no-audit --no-fund`;
    r = sh(install, proj, env);
    if (r.status !== 0) throw new Error(`install failed: ${r.out.trim().split(/\r?\n/).slice(-3).join(' | ')}`);
    r = sh(coreInstall, proj, env);
    if (r.status !== 0) throw new Error(`core install failed: ${r.out.trim().split(/\r?\n/).slice(-3).join(' | ')}`);
    r = sh(runnerInstall, proj, { npm_config_before: RUNNER.before });
    if (r.status !== 0) throw new Error(`core runner install failed: ${r.out.trim().split(/\r?\n/).slice(-3).join(' | ')}`);
    const versionOf = (pkg) => { try { return JSON.parse(readFileSync(join(proj, 'node_modules', pkg, 'package.json'), 'utf8')).version; } catch { return null; } };
    const installed = versionOf(spec.version_from);
    if (installed !== frozen) problems.push(`${spec.version_from} resolved to ${installed}, and the panel freezes ${frozen}`);
    if (gate.version?.resolved && gate.version.resolved !== installed) problems.push(`the gate run resolved ${gate.version.resolved}`);

    // The gate record lists the scaffold with the t-note-list reference laid in.
    const reference = walk(join(ROOT, spec.task.reference_dir));
    const expected = [...new Set([...scaffoldFiles, ...reference])].sort();
    const listed = [...(gateTask.files ?? [])].sort();
    const missing = listed.filter((f) => !expected.includes(f));
    const extra = expected.filter((f) => !listed.includes(f));
    if (missing.length || extra.length) problems.push(`the files differ from the gate record — not rebuilt: ${missing.join(', ') || 'none'}; not in the record: ${extra.join(', ') || 'none'}`);

    // What is frozen: the scaffold as written, plus the manifests both installs left.
    const files = new Map(texts);
    files.set('package.json', readFileSync(join(proj, 'package.json')));
    files.set('package-lock.json', readFileSync(join(proj, 'package-lock.json')));
    const resolved = { [spec.version_from]: installed };
    for (const p of WATCH) { const v = versionOf(p); if (v) resolved[p] = v; }
    const listing = [...files.keys()].map((k) => ({ path: stored(k), sha256: sha(files.get(k)) })).sort((a, b) => (a.path < b.path ? -1 : 1));
    const record = {
      _what: `The ${fw} starting scaffold, rebuilt as the panel froze it and checked against the gate record (audit §223). tools/harness.mjs lays files/ into every run and installs it with npm ci; tools/build-scaffolds.mjs is how it was made.`,
      framework: fw,
      before,
      before_source: `tools/gate-results/${fw}.json measured_at_utc — the gate run the panel read its version from`,
      cli,
      install: [install, coreInstall, runnerInstall],
      core_runner: { ...RUNNER, why: "happy-dom 19.0.2's nextSibling is null on a <form> or <select>, and solid's and svelte's compiled templates walk by it (audit §323, §324)" },
      frozen_version: frozen,
      resolved,
      checks: {
        framework_version: installed === frozen ? 'matches the panel' : 'DIFFERS',
        gate_file_list: missing.length || extra.length ? 'DIFFERS' : `matches tools/gate-results/${fw}.t-note-list.json with the t-note-list reference laid in`,
      },
      digest: scaffoldDigest(listing),
      files: listing,
    };

    if (CHECK) {
      const committed = join(OUT, fw, 'scaffold.json');
      if (!existsSync(committed)) problems.push('nothing committed to compare against');
      else {
        const was = JSON.parse(readFileSync(committed, 'utf8'));
        if (was.digest !== record.digest) {
          const before_ = new Map(was.files.map((f) => [f.path, f.sha256]));
          const moved = record.files.filter((f) => before_.get(f.path) !== f.sha256).map((f) => f.path);
          problems.push(`the rebuild differs from what is committed: ${moved.join(', ') || 'a file was removed'}`);
        }
      }
    } else if (!problems.length) {
      const dest = join(OUT, fw, 'files');
      rmSync(join(OUT, fw), { recursive: true, force: true });
      for (const [rel, buf] of files) {
        const to = join(dest, ...stored(rel).split('/'));
        mkdirSync(dirname(to), { recursive: true });
        writeFileSync(to, buf);
      }
      writeFileSync(join(OUT, fw, 'scaffold.json'), JSON.stringify(record, null, 2) + '\n');
    }
    console.log(`  ${spec.version_from} ${installed} (panel ${frozen}); ${Object.entries(resolved).filter(([k]) => k !== spec.version_from).map(([k, v]) => `${k} ${v}`).join(', ')}`);
    console.log(`  ${record.files.length} files, digest ${record.digest}${CHECK ? '' : problems.length ? ' — NOT written' : ' — written'}`);
  } catch (e) {
    problems.push(e.message);
  } finally {
    try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ }
  }
  for (const p of problems) console.log(`  PROBLEM: ${p}`);
  if (problems.length) failed += 1;
}
process.exit(failed ? 1 : 0);
