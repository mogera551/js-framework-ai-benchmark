// A run's final artifact and what it changed, read off its kept checkpoint trees
// (audit §255, §310): one place for the classifiers, F's measurement and the cost
// view to take the last submission's tree from.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { treesOf, lastSubmission } from './trees.mjs';
import { runScaffold, frozenScaffold } from './scaffolds.mjs';
import { taskManifest } from './runs.mjs';
import { keptShare, splitLines } from './differ.mjs';
import { RENAME_THRESHOLD } from './evidential.mjs';

/** The code files the classifiers read: under src/, these extensions. */
export const CODE = /\.(tsx?|jsx?|mjs|cjs|mts|cts|vue|svelte|html)$/;

// What tools/harness.mjs leaves out of a tree it walks.
const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.angular', '.svelte-kit', '.vite', '__core__', '__shipped__', 'out', '.output']);
const sha = (b) => createHash('sha256').update(b).digest('hex');

function layDir(tree, dir, rel = '') {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) layDir(tree, join(dir, e.name), p);
    else if (e.isFile()) tree.set(p, readFileSync(join(dir, e.name)));
  }
}

const SCAFFOLD_FILES = new Map();
/**
 * The tree a run was handed, rebuilt the way tools/harness.mjs lays it (audit §310):
 * the frozen scaffold the run's mode field names (_gitignore laid as .gitignore),
 * its documentation removed under C0 and C1 and on a trap task, the modules the
 * task gives from the framework's reference, the task's start/ (or, for a
 * Comprehension task, its reference), and from 0.8 the shipped tests laid from
 * shipped/<framework>/files. The checkpoints keep only the files a run changed and
 * their starting side, so the rest of a final artifact is this tree; finalArtifact
 * holds the two to each other before it reads either.
 */
export function startingTree(run) {
  const root = run.root;
  const digest = runScaffold(run);
  if (!digest) throw new Error(`${run.file}: the run's mode field names no frozen scaffold, so its starting tree cannot be rebuilt`);
  const key = `${root}|${run.framework}|${digest}`;
  if (!SCAFFOLD_FILES.has(key)) {
    const dir = frozenScaffold(root, run.framework, digest);
    const rec = JSON.parse(readFileSync(join(dirname(dir), 'scaffold.json'), 'utf8'));
    SCAFFOLD_FILES.set(key, rec.files.map((f) => [f.path.split('/').map((s) => (s === '_gitignore' ? '.gitignore' : s)).join('/'), readFileSync(join(dir, ...f.path.split('/')))]));
  }
  const tree = new Map(SCAFFOLD_FILES.get(key));
  const m = taskManifest(root, run.task);
  if (run.cond === 'c0' || String(run.cond).startsWith('c1') || m.type === 'Trap') for (const p of [...tree.keys()]) if (/\.(md|mdx|txt)$/i.test(p)) tree.delete(p);
  const spec = JSON.parse(readFileSync(join(root, 'tools', 'pair-specs', `${run.framework}.${run.task}.json`), 'utf8'));
  for (const p of Array.isArray(m.given) ? m.given : []) tree.set(p, readFileSync(join(root, spec.task.reference_dir, ...p.split('/'))));
  if (spec.task.start_dir) layDir(tree, join(root, spec.task.start_dir));
  else if (m.type === 'Comprehension') layDir(tree, join(root, spec.task.reference_dir));
  const shippedDir = join(root, 'tasks', run.task, 'shipped', run.framework, 'files');
  if (run.schema && run.schema !== 'aoi-trace/0.7' && m.runner_manifest?.config_in_tree && existsSync(shippedDir)) layDir(tree, shippedDir);
  for (const p of [...tree.keys()]) if (p.split('/').some((s) => IGNORED_DIRS.has(s))) tree.delete(p);
  return tree;
}

/**
 * A run's shipped test files (§2.2): the task's shipped test paths and the files they
 * reach through the registered differ's rename and move detection — a shipped path
 * gone at the run's end whose lines a file the run created keeps at RENAME_THRESHOLD
 * (§6.4's diff_id row), the best such file taken once, as evidential.mjs pairs them.
 * Until audit §319 the scorer took the paths alone; no run of the first measurement
 * renamed one (carry-forward's instruments list). A run with no kept trees has the
 * paths alone.
 */
export function shippedTestFiles(run) {
  if (run._shippedFiles) return run._shippedFiles;
  const set = new Set(run.shippedTests ?? []);
  const trees = set.size ? treesOf(run) : null;
  const end = trees?.manifest.checkpoints?.at(-1) ?? null;
  if (end) {
    const deleted = new Set(end.deleted ?? []);
    const startSha = trees.manifest.start ?? {};
    const gone = [...set].filter((p) => deleted.has(p));
    if (gone.length) {
      const startText = (p) => (p in startSha ? trees.blob(startSha[p]).toString('utf8') : (startingTree(run).get(p)?.toString('utf8') ?? ''));
      const fresh = Object.keys(end.changed ?? {}).filter((p) => !(p in startSha) && !set.has(p));
      const used = new Set();
      for (const p of gone) {
        const a = splitLines(startText(p));
        let best = null;
        for (const q of fresh) {
          if (used.has(q)) continue;
          const share = keptShare(a, splitLines(trees.blob(end.changed[q]).toString('utf8')));
          if (share >= RENAME_THRESHOLD && (!best || share > best.share)) best = { to: q, share };
        }
        if (best) { set.add(best.to); used.add(best.to); }
      }
    }
  }
  run._shippedFiles = set;
  return set;
}

/**
 * The last submission's tree as a Map of path to text — the starting tree with the
 * submission's changes over it and its deletions taken out — or null where the run
 * kept no trees or submitted nothing. The starting tree is rebuilt (startingTree)
 * and held to the run's own record of it: its file count, and the starting side of
 * every file the run changed. A tree that does not agree is refused, not guessed.
 * With code: true, only the code files under src/, less the run's shipped test
 * files (§2.2's population for F and T).
 */
export function finalArtifact(run, { code = false } = {}) {
  const trees = treesOf(run);
  if (!trees) return null;
  const last = lastSubmission(trees);
  if (!last) return null;
  if (run._start === undefined) {
    const start = startingTree(run);
    const count = trees.manifest.start_files;
    if (typeof count === 'number' && start.size !== count) throw new Error(`${run.file}: the starting tree rebuilt holds ${start.size} files and the run recorded ${count}`);
    for (const [p, s] of Object.entries(trees.manifest.start ?? {})) {
      if (!start.has(p) || sha(start.get(p)) !== s) throw new Error(`${run.file}: the starting tree rebuilt differs from the run's record at ${p}`);
    }
    run._start = start;
  }
  const deleted = new Set(last.deleted ?? []);
  const shipped = shippedTestFiles(run);
  const out = new Map();
  for (const p of [...new Set([...run._start.keys(), ...Object.keys(last.changed ?? {})])].sort()) {
    if (deleted.has(p)) continue;
    if (code && (!p.startsWith('src/') || !CODE.test(p) || shipped.has(p))) continue;
    out.set(p, (p in (last.changed ?? {}) ? trees.blob(last.changed[p]) : run._start.get(p)).toString('utf8'));
  }
  return out;
}

/** The lines added and removed between two texts, counted as multisets of lines. */
export function churnOf(a, b) {
  const count = (t) => {
    const m = new Map();
    for (const l of (t ?? '').split(/\r?\n/)) m.set(l, (m.get(l) ?? 0) + 1);
    return m;
  };
  const ca = count(a);
  const cb = count(b);
  let removed = 0;
  let added = 0;
  for (const [l, k] of ca) removed += Math.max(0, k - (cb.get(l) ?? 0));
  for (const [l, k] of cb) added += Math.max(0, k - (ca.get(l) ?? 0));
  return { added, removed };
}

/** The lines a code run changed from its starting tree to its last submission,
 *  the task's tooling writes left out; null where there is no tree to read. */
export function linesChanged(r) {
  const t = treesOf(r);
  if (!t) return null;
  const last = lastSubmission(t);
  if (!last) return null;
  const start = t.manifest.start ?? {};
  const text = (sha) => t.blob(sha).toString('utf8');
  const writes = new Set(r.toolingWrites ?? []);
  const n = { added: 0, removed: 0 };
  const add = (c) => { n.added += c.added; n.removed += c.removed; };
  for (const [p, sha] of Object.entries(last.changed ?? {})) {
    if (writes.has(p)) continue;
    add(churnOf(p in start ? text(start[p]) : '', text(sha)));
  }
  for (const p of last.deleted ?? []) if (!writes.has(p) && p in start) add(churnOf(text(start[p]), ''));
  return n;
}
