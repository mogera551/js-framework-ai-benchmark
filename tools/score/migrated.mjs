#!/usr/bin/env node
// Whether Stage 5's green Migration runs left the previous API behind — evidence for
// a limitation of the first measurement (audit §284), and no score.
//
//   node tools/score/migrated.mjs --dir <run dir> [--dir …] [--out file.json]
//
// A Migration task's starting tree meets the whole core set by design: a migration
// does not change behaviour, and tools/check-tasks.mjs requires it. T has a second
// view for what the code became, the version-mixing rate, and at 0.9 its classifier
// was not measured, so T is the success rate alone (§5.2-T) — a rate an untouched
// tree would also reach. This tool looks at the code each green run delivered and
// asks, per task and framework, whether a form the task's manifest names as the
// previous API (migration.previous_api) is still in it.
//
// IT IS A TEXT SEARCH AND NOT T'S CLASSIFIER. A form found says the old API is still
// there. No form found says these markers are gone, and not that the new code is
// idiomatic. Comments are stripped, since a run may name the form it removed. The
// controls: every marker set must be found in its starting tree and in no reference
// implementation, or the tool stops.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRuns } from './lib/runs.mjs';
import { treesOf, lastSubmission } from './lib/trees.mjs';
import { FRAMEWORKS } from './views/common.mjs';
import { guardArgs } from '../lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CODE = /\.(tsx?|jsx?|vue|svelte|html)$/;

/** The previous API's forms, from each manifest's migration.previous_api. */
export const MARKERS = {
  react: () => [/\bextends\s+(?:React\.)?(?:Pure)?Component\b/, /\bthis\.setState\b/],
  vue: () => [/\bdefineComponent\s*\(/, /\bmethods\s*:\s*\{/, /\bdata\s*\(\s*\)\s*(?::[^{]+)?\{/, /\bexport\s+default\s*\{/],
  svelte: () => [/runes=\{false\}/, /^\s*\$:/m, /\bon:[a-z]+=/, /\bwritable\s*[<(]/],
  solid: (task) => (task === 't-stock-list' ? [/\bclassList\b/, /\)\s*\.map\s*\(/] : [/^(?![\s\S]*\bcreateResource\b)[\s\S]*\bcreateEffect\s*\(/]),
  angular: () => [/@NgModule\b/, /\*ng(?:For|If)\b/, /\bCommonModule\b/],
};

export const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');
export const oldForms = (files, framework, task) => {
  const text = files.map(stripComments).join('\n');
  return MARKERS[framework](task).filter((re) => re.test(text)).map((re) => re.source);
};

const treeOf = (dir) => {
  const out = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (CODE.test(e.name)) out.push(readFileSync(p, 'utf8')); } };
  walk(dir);
  return out;
};

export function migrated({ root = ROOT, dirs }) {
  const runs = dirs.flatMap((d) => loadRuns({ root, dir: d })).filter((r) => r.type === 'Migration');
  const tasks = [...new Set(runs.map((r) => r.task))].sort();
  for (const t of tasks) for (const fw of FRAMEWORKS) {
    const at = (k) => oldForms(treeOf(join(root, 'tasks', t, k, fw, 'files', 'src')), fw, t);
    if (!at('start').length) throw new Error(`${t} ${fw}: the starting tree holds none of the markers`);
    if (at('reference').length) throw new Error(`${t} ${fw}: the reference holds ${at('reference').join(', ')}`);
  }
  const out = {
    _what: "Whether the code a green Migration run delivered still holds a form its task names as the previous API. A text search with controls on the starting trees and the references; not T's version-mixing classifier, and no score reads it.",
    measured_by: 'tools/score/migrated.mjs',
    run_directories: dirs,
    runs: runs.length,
    green: runs.filter((r) => r.green).length,
    units: {},
    left_behind: [],
  };
  for (const t of tasks) for (const fw of FRAMEWORKS) {
    const xs = runs.filter((r) => r.task === t && r.framework === fw && r.green);
    let gone = 0;
    for (const r of xs) {
      const trees = treesOf(r);
      const cp = lastSubmission(trees);
      const start = trees.manifest.start ?? {};
      const files = [...new Set([...Object.keys(start), ...Object.keys(cp.changed)])]
        .filter((p) => p.startsWith('src/') && CODE.test(p) && !cp.deleted.includes(p))
        .map((p) => trees.blob(cp.changed[p] ?? start[p]).toString('utf8'));
      const left = oldForms(files, fw, t);
      if (left.length) out.left_behind.push({ file: r.file, model: r.model.name, forms: left }); else gone += 1;
    }
    out.units[`${t} ${fw}`] = { green_runs: xs.length, with_no_previous_form_left: gone };
  }
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  guardArgs(import.meta.url, { string: ['--dir', '--out'], multiple: ['--dir'] });
  const args = process.argv.slice(2);
  const dirs = args.filter((x, i) => args[i - 1] === '--dir');
  if (!dirs.length) { console.error('usage: node tools/score/migrated.mjs --dir <run dir> [--dir …] [--out file.json]'); process.exit(2); }
  const json = `${JSON.stringify(migrated({ dirs }), null, 2)}\n`;
  const i = args.indexOf('--out');
  if (i >= 0) writeFileSync(args[i + 1], json); else console.log(json);
}
