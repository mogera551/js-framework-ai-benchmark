#!/usr/bin/env node
// Build the stages of a continuous-change series from its sources (§10-1, #12, audit §327).
//
//   AOI_WITHHELD_ROOT=<path> node tools/build-series.mjs --series register [--check]
//
// A series is one application changed stage by stage, each stage a task of its own
// (tasks/<prefix><k>): stage 1 starts from the bare scaffold, and stage k starts from
// stage k−1's reference. Writing five references per framework by hand lets them drift
// apart; so each framework's files are written ONCE, with marks saying from which stage
// a line or a block holds, and every stage is cut from them:
//
//   a line ending in a comment `@a+` holds from stage a on, `@a-b` at stages a to b;
//   a line holding only a comment `@a{` (or `@a-b{`) opens a block that holds there,
//   and one holding only `}@` closes it. The comment is //, /* */, {/* */} or <!-- -->.
//
// The sources: tools/series/<id>/series.json (the stages: type, level, the core
// assertions that ship), tools/series/<id>/<framework>/files/ (each framework's
// files), tools/series/<id>/lib/ (framework-free files laid into every framework's
// src/lib/), tools/series/<id>/TASK.md, tools/series/<id>/variants/s<k>/v<n>.md (the
// public wordings); and in the private repository series/<id>/core/assertions.mjs
// (the core set, marked the same way), series/<id>/core/<framework>/ (the mount and
// runner, the same at every stage) and series/<id>/variants/s<k>/v3.md (the held-out
// wording).
//
// What it writes, per stage k: tasks/<prefix><k>/reference/<fw>/files/, start/<fw>/files/
// (k ≥ 2, the reference of stage k−1), variants/v1.md and v2.md, shipped/<fw>/README.md,
// task.json, and tools/pair-specs/<fw>.<prefix><k>.json; in the private repository
// tasks/<prefix><k>/core/ and variants/v3.md. Then tools/record-withheld.mjs and
// tools/build-shipped-tests.mjs are to be run over the stages. --check writes nothing
// and fails where a written file differs from what the sources build.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';
import { withheldRoot } from './lib/withheld.mjs';
import { filesUnder } from './lib/frozen-digest.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'];
const LF = String.fromCharCode(10);

const OPEN = /^\s*(?:\/\/|\{?\/\*|<!--)\s*@(\d+)(?:-(\d+))?\{\s*(?:\*\/\}?|-->)?\s*$/;
const CLOSE = /^\s*(?:\/\/|\{?\/\*|<!--)\s*\}@\s*(?:\*\/\}?|-->)?\s*$/;
const TAG = /\s*(?:\/\/|\{\/\*|\/\*|<!--)\s*@(\d+)(?:-(\d+)|(\+))\s*(?:\*\/\}?|-->)?\s*$/;

/** A source as it holds at stage k. */
export function atStage(text, k, where = 'source') {
  const out = [];
  const open = [];
  text.split(/\r?\n/).forEach((line, i) => {
    let m = OPEN.exec(line);
    if (m) { const a = Number(m[1]); const b = m[2] ? Number(m[2]) : Infinity; open.push(k >= a && k <= b); return; }
    if (CLOSE.test(line)) { if (!open.length) throw new Error(`${where}:${i + 1}: a }@ that closes nothing`); open.pop(); return; }
    if (open.some((x) => !x)) return;
    m = TAG.exec(line);
    if (m) {
      const a = Number(m[1]);
      const b = m[3] ? Infinity : Number(m[2]);
      if (k >= a && k <= b) out.push(line.slice(0, m.index));
      return;
    }
    out.push(line);
  });
  if (open.length) throw new Error(`${where}: ${open.length} block(s) left open`);
  return out.join(LF);
}

const read = (p) => readFileSync(p, 'utf8');
const listed = (dir) => (existsSync(dir) ? filesUnder(dir) : []);

/** Every file the series builds, as { absolute path: text }. */
export function buildSeries(id, { root = ROOT, withheld = withheldRoot() } = {}) {
  const src = join(root, 'tools', 'series', id);
  const series = JSON.parse(read(join(src, 'series.json')));
  if (!withheld) throw new Error('AOI_WITHHELD_ROOT names no private repository, which holds the series\' core set');
  const priv = join(withheld, 'series', id);
  const files = {};
  const put = (p, text) => { files[p] = text.endsWith(LF) ? text : text + LF; };
  const coreMaster = read(join(priv, 'core', 'assertions.mjs'));
  for (let k = 1; k <= series.stages; k++) {
    const stage = series.stage[k - 1];
    const task = `${series.task_prefix}${k}`;
    const tdir = join(root, 'tasks', task);
    const pdir = join(withheld, 'tasks', task);
    const refOf = (s, fw) => {
      const out = {};
      for (const f of listed(join(src, fw, 'files'))) out[f] = atStage(read(join(src, fw, 'files', f)), s, `${fw}/${f}`);
      const libDir = series.frameworks[fw].lib;
      for (const f of listed(join(src, 'lib'))) {
        if (s < (series.lib_from?.[f] ?? 1)) continue;
        out[`${libDir}/${f}`] = atStage(read(join(src, 'lib', f)), s, `lib/${f}`);
      }
      out['TASK.md'] = atStage(read(join(src, 'TASK.md')), s, 'TASK.md');
      return out;
    };
    for (const fw of FRAMEWORKS) {
      for (const [f, text] of Object.entries(refOf(k, fw))) if (text.trim()) put(join(tdir, 'reference', fw, 'files', f), text);
      if (k >= 2) for (const [f, text] of Object.entries(refOf(k - 1, fw))) if (text.trim()) put(join(tdir, 'start', fw, 'files', f), text);
      for (const f of listed(join(priv, 'core', fw))) put(join(pdir, 'core', fw, f), read(join(priv, 'core', fw, f)).split(`{{task}}`).join(task));
      // The pair spec: the stage's trees and core set.
      const base = JSON.parse(read(join(root, 'tools', 'pair-specs', `${fw}.${series.pair_spec_from}.json`)));
      const spec = JSON.parse(JSON.stringify(base).split(series.pair_spec_from).join(task));
      if (k >= 2) spec.task.start_dir = `tasks/${task}/start/${fw}/files`; else delete spec.task.start_dir;
      put(join(root, 'tools', 'pair-specs', `${fw}.${task}.json`), JSON.stringify(spec, null, 2));
      put(join(tdir, 'shipped', fw, 'README.md'), stage.shipped_readme);
    }
    put(join(pdir, 'core', 'assertions.mjs'), atStage(coreMaster, k, 'core/assertions.mjs'));
    for (const v of ['v1', 'v2']) put(join(tdir, 'variants', `${v}.md`), read(join(src, 'variants', `s${k}`, `${v}.md`)));
    put(join(pdir, 'variants', 'v3.md'), read(join(priv, 'variants', `s${k}`, 'v3.md')));
  }
  return { series, files };
}

/** The names of the core assertions a stage's assertions file holds, read off its CORE array. */
export async function coreNames(path) {
  const { CORE } = await import(`file:///${path.split('\\').join('/')}?t=${Date.now()}`);
  return CORE.map((a) => a.name);
}

async function main() {
  guardArgs(import.meta.url, { string: ['--series'], boolean: ['--check'] });
  const args = process.argv.slice(2);
  const id = args[args.indexOf('--series') + 1];
  if (!args.includes('--series') || !id) { console.error('--series <id> is required'); process.exit(2); }
  const check = args.includes('--check');
  const { series, files } = buildSeries(id);
  const off = [];
  for (const [p, text] of Object.entries(files)) {
    if (check) {
      if (!existsSync(p) || read(p).split('\r\n').join(LF) !== text) off.push(relative(ROOT, p));
    } else {
      mkdirSync(dirname(p), { recursive: true });
      writeFileSync(p, text);
    }
  }
  // The manifests, once the stages' assertions files are written: each names its
  // core assertions, the ones that ship, and the ones its starting tree already met
  // (the previous stage's whole set, which its reference meets).
  const withheld = withheldRoot();
  let previous = [];
  for (let k = 1; k <= series.stages; k++) {
    const stage = series.stage[k - 1];
    const task = `${series.task_prefix}${k}`;
    const names = await coreNames(join(withheld, 'tasks', task, 'core', 'assertions.mjs'));
    for (const s of stage.shipped) if (!names.includes(s)) throw new Error(`stage ${k} ships "${s}", which its core set does not hold`);
    const manifest = {
      id: task,
      type: stage.type,
      level: stage.level,
      selected: false,
      ...(stage.given ? { given: stage.given, _given_why: stage.given_why } : {}),
      series: { id: series.id, stage: k, stages: series.stages },
      _series_why: series.series_why,
      authored_for: stage.authored_for,
      ships: series.ships,
      core_assertions: names,
      transformation_classes: series.transformation_classes,
      variant_split: series.variant_split,
      runner_manifest: { ...series.runner_manifest, shipped_assertions: stage.shipped },
      handed_over_in: { ...series.handed_over_in, repository: stage.repository, scaffold: `tools/pair-specs/<framework>.${task}.json` },
      ...(k >= 2 ? {
        regressions: { _what: series.regressions_what, handed_over_tree: 'start/<framework>/files/', already_held: previous, the_feature: names.filter((n) => !previous.includes(n)) },
        start_tree: true,
        _start_tree_why: `Stage ${k} of the ${series.id} series is handed over in stage ${k - 1}'s reference (start/<framework>/files/), or, in a series run, in the tree stage ${k - 1} last submitted (tools/harness.mjs --series, --start-tree).`,
      } : {}),
    };
    const p = join(ROOT, 'tasks', task, 'task.json');
    const text = JSON.stringify(manifest, null, 2) + LF;
    if (check) { if (!existsSync(p) || read(p).split('\r\n').join(LF) !== text) off.push(relative(ROOT, p)); } else writeFileSync(p, text);
    previous = names;
  }
  if (check) {
    if (off.length) { console.log(`differs from what the sources build: ${off.join(', ')}`); process.exit(1); }
    console.log(`${series.id}: ${series.stages} stages, every file is what the sources build`);
  } else {
    console.log(`${series.id}: ${series.stages} stages written (${Object.keys(files).length} files and ${series.stages} manifests) — run tools/record-withheld.mjs and tools/build-shipped-tests.mjs over them`);
  }
}

// Run only as the entry point: the functions above are imported by its self-test.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
