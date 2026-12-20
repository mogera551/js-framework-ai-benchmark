// Each framework's own checker, run on an artifact (audit §306, decision 3): tsc
// for react and solid, vue-tsc for vue, svelte-check for svelte, ngc with the
// scaffold's strictTemplates for angular. F's classifier reads what they report.
//
// THE INSTALL. A frozen scaffold (tools/scaffolds/<fw>, checked against its
// record) is laid once into <tmp>/aoi-f-checkers/<fw>-<digest>/ and installed
// with npm ci from its lockfile. An artifact is then laid into a fresh directory
// INSIDE that one: node's module resolution walks up to the parent's
// node_modules, so nothing is linked into the artifact's directory, and removing
// it removes only what was written there.
//
// THE ARTIFACT. The scaffold's files, then the artifact's own files over them —
// its configuration as well as its src/, since the artifact is what the run left.
import { readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const sha = (b) => createHash('sha256').update(b).digest('hex');

/** The frozen scaffold's record, every file checked against it. */
export function frozenScaffoldRecord(fw, root = ROOT) {
  const dir = join(root, 'tools', 'scaffolds', fw);
  const rec = JSON.parse(readFileSync(join(dir, 'scaffold.json'), 'utf8'));
  for (const f of rec.files) {
    const p = join(dir, 'files', ...f.path.split('/'));
    if (!existsSync(p) || sha(readFileSync(p)) !== f.sha256) throw new Error(`the frozen ${fw} scaffold does not match its record at ${f.path}`);
  }
  return { dir, rec };
}

const CACHE = () => process.env.AOI_CHECKERS_CACHE || join(tmpdir(), 'aoi-f-checkers');

/** The installed scaffold of a framework, installing it on first use. */
export function installed(fw, root = ROOT) {
  const { dir, rec } = frozenScaffoldRecord(fw, root);
  const home = join(CACHE(), `${fw}-${rec.digest}`);
  const marker = join(home, 'node_modules', '.aoi-installed');
  if (existsSync(marker)) return home;
  mkdirSync(home, { recursive: true });
  for (const f of rec.files) {
    const to = join(home, ...f.path.split('/'));
    mkdirSync(dirname(to), { recursive: true });
    cpSync(join(dir, 'files', ...f.path.split('/')), to);
  }
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const r = spawnSync(npm, ['ci', '--no-audit', '--no-fund', '--ignore-scripts'], { cwd: home, encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`npm ci failed for the ${fw} scaffold:\n${(r.stderr || r.stdout).slice(-2000)}`);
  writeFileSync(marker, `${rec.digest}\n`);
  return home;
}

const bin = (home, ...p) => join(home, 'node_modules', ...p);

/** The command lines of each framework's checker, run in the artifact's directory. */
export const CHECKERS = {
  react: (home) => [[bin(home, 'typescript', 'bin', 'tsc'), '-p', 'tsconfig.app.json', '--noEmit', '--pretty', 'false']],
  solid: (home) => [[bin(home, 'typescript', 'bin', 'tsc'), '-p', 'tsconfig.app.json', '--noEmit', '--pretty', 'false']],
  vue: (home) => [[bin(home, 'vue-tsc', 'bin', 'vue-tsc.js'), '-p', 'tsconfig.app.json', '--noEmit', '--pretty', 'false']],
  svelte: (home) => [[bin(home, '@sveltejs', 'kit', 'svelte-kit.js'), 'sync'], [bin(home, 'svelte-check', 'bin', 'svelte-check'), '--tsconfig', './tsconfig.json', '--output', 'machine-verbose', '--compiler-warnings', 'event_directive_deprecated:ignore']],
  angular: (home) => [[bin(home, '@angular', 'compiler-cli', 'bundles', 'src', 'bin', 'ngc.js'), '-p', 'tsconfig.app.json']],
};

/** A diagnostic: { file, line, column, code, message, source }. */
export function parseDiagnostics(fw, output) {
  const out = [];
  const text = String(output ?? '');
  if (fw === 'svelte') {
    for (const line of text.split(/\r?\n/)) {
      const m = /^\d+\s+(\{.*\})\s*$/.exec(line);
      if (!m) continue;
      let d;
      try { d = JSON.parse(m[1]); } catch { continue; }
      if (d.type !== 'ERROR') continue;
      // TypeScript's diagnostics come as source ts, or js for a checked .js file
      // (audit §311); both carry TypeScript's number.
      out.push({ file: String(d.filename).replace(/\\/g, '/'), line: (d.start?.line ?? 0) + 1, column: (d.start?.character ?? 0) + 1, code: (d.source === 'ts' || d.source === 'js') && Number.isInteger(d.code) ? `TS${d.code}` : String(d.code ?? ''), message: String(d.message ?? ''), source: d.source ?? '' });
    }
    return out;
  }
  // tsc and vue-tsc with --pretty false:  src/a.tsx(3,10): error TS2305: message
  // ngc:  src/app/a.ts:3:10 - error TS2305: message   (also NG codes)
  const lines = text.replace(/\u001b\[[0-9;]*m/g, '').split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const m = /^(.+?)\((\d+),(\d+)\): error (TS\d+): (.*)$/.exec(lines[i])
      ?? /^(.+?):(\d+):(\d+) - error ((?:TS|NG)-?\d+): (.*)$/.exec(lines[i]);
    if (!m) continue;
    let message = m[5];
    // A message continues on the indented lines that follow it.
    while (i + 1 < lines.length && /^\s{2,}\S/.test(lines[i + 1]) && !/^\s+\d+\s/.test(lines[i + 1])) { i += 1; message += `\n${lines[i].trim()}`; }
    out.push({ file: m[1].replace(/\\/g, '/').replace(/^\.\//, ''), line: Number(m[2]), column: Number(m[3]), code: m[4].replace('-', ''), message, source: 'ts' });
  }
  return out;
}

/** Run a framework's checker over an artifact (a Map of path to text). */
export function check(fw, files, { root = ROOT } = {}) {
  const home = installed(fw, root);
  const { rec, dir } = frozenScaffoldRecord(fw, root);
  const work = mkdtempSync(join(home, 'work-'));
  try {
    for (const f of rec.files) {
      if (f.path === 'package-lock.json') continue;
      const to = join(work, ...f.path.split('/'));
      mkdirSync(dirname(to), { recursive: true });
      cpSync(join(dir, 'files', ...f.path.split('/')), to);
    }
    for (const [p, text] of files) {
      const to = join(work, ...p.split('/'));
      mkdirSync(dirname(to), { recursive: true });
      writeFileSync(to, text);
    }
    let output = '';
    const started = Date.now();
    for (const argv of CHECKERS[fw](home)) {
      const r = spawnSync(process.execPath, argv, { cwd: work, encoding: 'utf8', maxBuffer: 1 << 26, timeout: 600000 });
      if (r.error) throw r.error;
      output += `${r.stdout ?? ''}\n${r.stderr ?? ''}\n`;
    }
    return { diagnostics: parseDiagnostics(fw, output), output, ms: Date.now() - started };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
