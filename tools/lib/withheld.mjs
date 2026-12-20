// Where a task's withheld members are read from (carry-forward 24, audit §295,
// §301).
//
// From 1.1 the members §9-4 withholds — a task's core set, its held-out wording,
// that wording's answer key and schema — live in a private repository cloned
// beside this one (mogera551/js-framework-ai-benchmark-withheld), with this
// repository's layout: tasks/<task>/core/..., tasks/<task>/variants/<v>.md,
// tasks/<task>/answer/<v>/.... The environment variable AOI_WITHHELD_ROOT names
// its root. A path the private repository holds is read from there; any other is
// read from this repository, which is where the first measurement's tasks keep
// all of theirs (carry-forward 24 records that they are public).
//
// It decides what a run is handed, so tools/lib/stamps.mjs lists it among the
// harness's modules and harness@v covers it.
//
// THIS REPOSITORY NAMES EVERY WITHHELD FILE BY ITS DIGEST (§9-4, audit §321).
// A task's withheld files are listed in tasks/<task>/withheld.json, here, with
// each one's sha256 (read as UTF-8 with CRLF taken as LF, as the tasks object
// reads a file). The record sits in the task's directory, so the task's digest in
// tasks@v covers the withheld members through it, and a run stamping tasks@v
// names them. A path is resolved only where the record and the private
// repository agree: a file the private repository holds that the record does not
// list, a listed file whose digest differs, and a listed file no configured
// private repository holds are each refused — the last naming AOI_WITHHELD_ROOT.
// A directory is resolved where every file under it agrees. tools/record-withheld.mjs
// writes the record from the private repository.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileSha, filesUnder } from './frozen-digest.mjs';

/** The record's name inside a task directory. */
export const RECORD = 'withheld.json';

/** The record in a task directory, { "<path under the task directory>": sha256 }, or {} where it has none. */
export function recordIn(taskDir) {
  const p = join(taskDir, RECORD);
  if (!existsSync(p)) return {};
  const files = JSON.parse(readFileSync(p, 'utf8')).files;
  if (!files || typeof files !== 'object') throw new Error(`${p} lists no files`);
  return files;
}

/** A task's record of its withheld files, { "<path under tasks/<task>>": sha256 }, or {} where it has none. */
export const withheldRecord = (root, taskId) => recordIn(join(root, 'tasks', taskId));

/** "tasks/<task>/<rest>" → [task, rest]; null for a path outside a task directory. */
const taskPath = (rel) => {
  const parts = String(rel).split('/').filter(Boolean);
  return parts[0] === 'tasks' && parts.length >= 3 ? [parts[1], parts.slice(2).join('/')] : null;
};

/** The private repository's root, or null where none is configured. */
export function withheldRoot(env = process.env) {
  const r = env.AOI_WITHHELD_ROOT;
  return typeof r === 'string' && r.trim() ? r : null;
}

/**
 * The file or directory a repository-relative path names: under the private
 * repository where it holds the path, under `root` otherwise — held to the
 * task's record of its withheld files (above), and refused where the two do not
 * agree.
 */
export function memberPath(root, rel, env = process.env) {
  const tp = taskPath(rel);
  if (tp) return taskMemberPath(join(root, 'tasks', tp[0]), tp[0], tp[1], env);
  const w = withheldRoot(env);
  const there = w ? join(w, ...String(rel).split('/')) : null;
  if (there && existsSync(there)) throw new Error(`${rel} is in the private repository and outside every task directory, where no record can name it`);
  return join(root, ...String(rel).split('/'));
}

/**
 * memberPath for a path inside one task: `taskDir` is the task's directory in the
 * tree being read (a copy of the tree included, as tools/check-tasks.mjs's
 * --tasks reads one), its record read there, and `rest` the path under it.
 */
export function taskMemberPath(taskDir, taskId, rest, env = process.env) {
  const w = withheldRoot(env);
  const tp = [taskId, rest];
  const rel = `tasks/${taskId}${rest ? `/${rest}` : ''}`;
  const record = recordIn(taskDir);
  const under = tp ? Object.keys(record).filter((f) => f === tp[1] || f.startsWith(`${tp[1]}/`)) : [];
  const there = w ? join(w, ...String(rel).split('/')) : null;
  if (there && existsSync(there)) {
    const held = statSync(there).isDirectory() ? filesUnder(there).map((f) => (tp[1] ? `${tp[1]}/${f}` : f)) : [tp[1]];
    for (const f of held) {
      if (!(f in record)) throw new Error(`tasks/${tp[0]}/${f} is in the private repository and tasks/${tp[0]}/${RECORD} does not list it — a withheld file this repository does not name by its digest is not one a run reads`);
      const sha = fileSha(join(w, 'tasks', tp[0], ...f.split('/')));
      if (sha !== record[f]) throw new Error(`tasks/${tp[0]}/${f} in the private repository is not the file tasks/${tp[0]}/${RECORD} names (${sha.slice(0, 16)} against ${String(record[f]).slice(0, 16)})`);
    }
    const missing = under.filter((f) => !held.includes(f));
    if (missing.length) throw new Error(`tasks/${tp[0]}/${RECORD} lists ${missing.map((f) => `tasks/${tp[0]}/${f}`).join(', ')}, which the private repository does not hold`);
    return there;
  }
  if (under.length) throw new Error(`tasks/${tp[0]}/${under[0]} is withheld (tasks/${tp[0]}/${RECORD}) and ${w ? `the private repository at ${w} does not hold it` : 'AOI_WITHHELD_ROOT names no private repository to read it from'}`);
  return rest ? join(taskDir, ...rest.split('/')) : taskDir;
}

/** Whether the private repository holds a repository-relative path. */
export function isWithheld(rel, env = process.env) {
  const w = withheldRoot(env);
  return Boolean(w) && existsSync(join(w, ...String(rel).split('/')));
}
