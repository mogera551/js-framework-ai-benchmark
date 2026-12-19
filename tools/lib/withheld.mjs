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
import { existsSync } from 'node:fs';
import { join } from 'node:path';

/** The private repository's root, or null where none is configured. */
export function withheldRoot(env = process.env) {
  const r = env.AOI_WITHHELD_ROOT;
  return typeof r === 'string' && r.trim() ? r : null;
}

/**
 * The file or directory a repository-relative path names: under the private
 * repository where it holds the path, under `root` otherwise.
 */
export function memberPath(root, rel, env = process.env) {
  const w = withheldRoot(env);
  if (w) {
    const there = join(w, ...String(rel).split('/'));
    if (existsSync(there)) return there;
  }
  return join(root, ...String(rel).split('/'));
}

/** Whether the private repository holds a repository-relative path. */
export function isWithheld(rel, env = process.env) {
  const w = withheldRoot(env);
  return Boolean(w) && existsSync(join(w, ...String(rel).split('/')));
}
