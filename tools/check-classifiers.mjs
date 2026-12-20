#!/usr/bin/env node
// The classifiers' conformance test (audit §306): each classifier is put to its
// 200 items, and admitted as a judge when Cohen's kappa between its verdicts and
// the labels the items carry by construction is at or above kappa_R = 0.7 (§6.4's
// kappa_R row, judged on the point estimate). The false-negative and
// false-positive rates are published with kappa, pooled and per framework.
//
//   node tools/check-classifiers.mjs                 measure, and compare with the record
//   node tools/check-classifiers.mjs --write         measure, and write the record
//   … --only <name> [--only <name>]                  only these classifiers: t-version-mixing,
//                                                    f-borrowed, f-invented (F runs each
//                                                    framework's checker on every item: minutes)
//
// The record is corpus/classifier-conformance-1.1.json. Without --write the tool
// fails where the measurement differs from it — a verdict, a count, the identity
// of a classifier, its registry or its items — so that a classifier that moved is
// measured again and recorded, and not carried on an old admission.
//
// Before any item, the controls (audit §306, decision 4): every starting tree of a
// Migration task is classified as mixing and every reference as not. A control
// that fails stops the tool: a classifier that cannot tell the two trees of its
// own task apart has nothing to be measured on.
//
// Exit status: 0 when the record holds (or was written), 1 otherwise, 2 on usage.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';
import { fileSha, frozenDigest } from './lib/frozen-digest.mjs';
import { buildItems, checkCounts, treeFiles, FRAMEWORKS, TABLE_FILES } from './classifiers/items.mjs';
import { classifyMixing, registry, REGISTRY_PATH } from './classifiers/version-mixing.mjs';
import { classifyConfidentErrors, RULES_PATH } from './classifiers/f-classifier.mjs';
import { check } from './classifiers/lib/checkers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const RECORD = 'corpus/classifier-conformance-1.1.json';
export const KAPPA_R = 0.7;

/** Cohen's kappa of two binary raters over a 2×2 table. */
export function kappa({ tp, fn, fp, tn }) {
  const n = tp + fn + fp + tn;
  if (!n) return null;
  const po = (tp + tn) / n;
  const pe = ((tp + fp) * (tp + fn) + (fn + tn) * (fp + tn)) / (n * n);
  return pe === 1 ? null : (po - pe) / (1 - pe);
}

const round = (x) => (x === null ? null : Math.round(x * 10000) / 10000);

/** The table, the rates and kappa of a set of judged items. */
export function agreement(judged) {
  const t = { tp: 0, fn: 0, fp: 0, tn: 0 };
  for (const j of judged) {
    if (j.label && j.verdict) t.tp += 1;
    else if (j.label) t.fn += 1;
    else if (j.verdict) t.fp += 1;
    else t.tn += 1;
  }
  return { ...t, fn_rate: round(t.fn / ((t.tp + t.fn) || 1)), fp_rate: round(t.fp / ((t.fp + t.tn) || 1)), kappa: round(kappa(t)) };
}

// F's items run the framework's checker, once an item: the two classes share
// items, and an item's classification is kept for the second.
const F_DONE = new Map();
const fClassified = (item) => {
  if (!F_DONE.has(item.id)) {
    F_DONE.set(item.id, classifyConfidentErrors({ framework: item.framework, files: item.files, root: ROOT }));
    if (process.stdout.isTTY) process.stdout.write('.');
  }
  return F_DONE.get(item.id);
};
const F_FILES = ['tools/classifiers/f-classifier.mjs', 'tools/classifiers/lib/sources.mjs', 'tools/classifiers/lib/markup.mjs', 'tools/classifiers/lib/checkers.mjs'];
const F_INPUTS = ['catalog/classifiers/f-exports-1.1.json', ...FRAMEWORKS.map((fw) => `tools/scaffolds/${fw}/scaffold.json`)];
// F's controls: every reference the items are made from passes its framework's
// checker with no diagnostic at all — the checker is set up, and a clean tree is
// what the negatives stand on.
const fControls = () => {
  const out = [];
  for (const task of ['t-stock-list', 't-feed-page']) for (const fw of FRAMEWORKS) {
    const d = check(fw, treeFiles(join(ROOT, 'tasks', task, 'reference', fw, 'files')), { root: ROOT }).diagnostics;
    out.push({ task, framework: fw, reference_diagnostics: d.length, holds: d.length === 0 });
  }
  return out;
};
const fClass = (cls) => ({
  table: `f-${cls}`,
  perTask: true,
  files: F_FILES,
  registry: RULES_PATH,
  inputs: F_INPUTS,
  judge: (item) => { const r = fClassified(item); return { verdict: r[cls].length > 0, found: r[cls] }; },
  controls: fControls,
});

const CLASSIFIERS = {
  't-version-mixing': {
    table: 't',
    perTask: true,
    files: ['tools/classifiers/version-mixing.mjs', 'tools/classifiers/lib/sources.mjs', 'tools/classifiers/lib/markup.mjs'],
    registry: REGISTRY_PATH,
    judge: (item) => { const r = classifyMixing({ framework: item.framework, task: item.task, files: item.files, root: ROOT }); return { verdict: r.mixing, found: r.found }; },
    controls() {
      const out = [];
      for (const task of Object.keys(registry(ROOT).tasks)) for (const fw of FRAMEWORKS) {
        const at = (side) => classifyMixing({ framework: fw, task, files: treeFiles(join(ROOT, 'tasks', task, side, fw, 'files')), root: ROOT });
        const start = at('start');
        const reference = at('reference');
        out.push({ task, framework: fw, start_mixing: start.mixing, start_forms: [...new Set(start.found.map((f) => f.form))], reference_mixing: reference.mixing, holds: start.mixing && !reference.mixing });
      }
      return out;
    },
  },
  'f-borrowed': fClass('borrowed'),
  'f-invented': fClass('invented'),
};
export const CLASSIFIER_NAMES = Object.keys(CLASSIFIERS);

export function measure(name) {
  const c = CLASSIFIERS[name];
  const controls = c.controls();
  const items = buildItems(ROOT, c.table);
  const counts = checkCounts(items, { perTask: c.perTask });
  const judged = items.map((item) => {
    const r = c.judge(item);
    return { id: item.id, framework: item.framework, task: item.task, label: item.label, verdict: r.verdict, form: item.form, kind: item.kind, why: item.why, found: r.found };
  });
  const pooled = agreement(judged);
  const byFramework = Object.fromEntries(FRAMEWORKS.map((fw) => [fw, agreement(judged.filter((j) => j.framework === fw))]));
  const identity = Object.fromEntries([...c.files, c.registry, ...(c.inputs ?? []), ...TABLE_FILES[c.table], 'tools/classifiers/items.mjs'].map((p) => [p, fileSha(join(ROOT, p))]));
  return {
    classifier: c.files[0],
    identity: { digest: frozenDigest(identity), files: identity },
    controls,
    controls_hold: controls.every((x) => x.holds),
    counts: { items: items.length, positive: items.filter((i) => i.label).length, negative: items.filter((i) => !i.label).length, problems: counts },
    pooled,
    by_framework: byFramework,
    admitted: counts.length === 0 && controls.every((x) => x.holds) && pooled.kappa !== null && pooled.kappa >= KAPPA_R,
    errors: judged.filter((j) => j.label !== j.verdict).map(({ id, label, verdict, form, kind, why, found }) => ({ id, label, verdict, form, kind, why, found })),
    verdicts: Object.fromEntries(judged.map((j) => [j.id, j.verdict])),
  };
}

/** Where a measurement differs from the record: one line a difference. */
export function compareRecord(was, record) {
  const problems = [];
  for (const [name, m] of Object.entries(record.classifiers)) {
    const r = was.classifiers?.[name];
    if (!r) { problems.push(`${RECORD} holds no record of ${name}`); continue; }
    if (r.identity.digest !== m.identity.digest) problems.push(`${name} moved since its record (${r.identity.digest} → ${m.identity.digest}): measure it again with --write`);
    if (JSON.stringify(r.verdicts) !== JSON.stringify(m.verdicts) || JSON.stringify(r.pooled) !== JSON.stringify(m.pooled)) problems.push(`${name}'s verdicts differ from its record`);
    if (r.admitted !== m.admitted) problems.push(`${name} is ${m.admitted ? '' : 'not '}admitted and its record says otherwise`);
  }
  return problems;
}

function main() {
  guardArgs(import.meta.url, { boolean: ['--write'], string: ['--only'], multiple: ['--only'] });
  const args = process.argv.slice(2);
  const write = args.includes('--write');
  const only = args.filter((x, i) => args[i - 1] === '--only');
  for (const o of only) if (!CLASSIFIERS[o]) { console.error(`check-classifiers.mjs: no classifier named ${o} (${Object.keys(CLASSIFIERS).join(', ')})`); process.exit(2); }
  const names = only.length ? only : Object.keys(CLASSIFIERS);
  const record = {
    _what: "The classifiers' conformance test of 1.1 (audit §306): each classifier's verdicts on its 200 items against the labels the items carry by construction. tools/check-classifiers.mjs measures it and writes this file with --write; without it, the tool fails where a measurement differs from this record. Do not edit by hand.",
    criterion: {
      rule: 'admitted when Cohen\'s kappa between the verdicts and the labels known by construction is at or above kappa_R, judged on the point estimate, and the counts and the controls hold',
      kappa_R: KAPPA_R,
      items: '200 a classifier: 100 positive and 100 negative, 20 and 20 a framework',
      source: "1.1's pre-registration (docs/AOI-spec-1.1-draft.md, 'The classifiers' conformance test'); §6.4's kappa_R row registers N_kappa = 200 and kappa_R = 0.7 for these classifiers",
    },
    classifiers: {},
  };
  let failed = false;
  for (const name of names) {
    const m = measure(name);
    if (process.stdout.isTTY) process.stdout.write('\n');
    record.classifiers[name] = m;
    for (const c of m.controls.filter((x) => !x.holds)) { console.error(`FAIL  ${name}: the control at ${c.task} × ${c.framework} does not hold: ${JSON.stringify(c)}`); failed = true; }
    for (const p of m.counts.problems) { console.error(`FAIL  ${name}: ${p}`); failed = true; }
    const p = m.pooled;
    console.log(`${name}  kappa ${p.kappa}  (tp ${p.tp} fn ${p.fn} fp ${p.fp} tn ${p.tn}; FN rate ${p.fn_rate}, FP rate ${p.fp_rate})  ${m.admitted ? 'admitted' : 'NOT admitted'}`);
    for (const fw of FRAMEWORKS) { const f = m.by_framework[fw]; console.log(`  ${fw.padEnd(8)} kappa ${f.kappa}  fn ${f.fn} fp ${f.fp}`); }
    for (const e of m.errors) console.log(`  ${e.label ? 'missed  ' : 'flagged '} ${e.id}  ${e.why}${e.found.length ? `  [${e.found.map((x) => `${x.form ?? x.rule} ${x.file}:${x.line}${x.detail ? ` ${x.detail}` : ''}`).join('; ')}]` : ''}`);
  }
  const path = join(ROOT, ...RECORD.split('/'));
  if (write) {
    // A run of some classifiers keeps the others' records as they were.
    const was = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
    record.classifiers = Object.fromEntries(Object.keys(CLASSIFIERS).filter((n) => record.classifiers[n] || was?.classifiers?.[n]).map((n) => [n, record.classifiers[n] ?? was.classifiers[n]]));
    writeFileSync(path, `${JSON.stringify(record, null, 2)}\n`);
    console.log(`wrote ${RECORD}`);
  } else if (!existsSync(path)) {
    console.error(`FAIL  ${RECORD} is not written: run with --write`);
    failed = true;
  } else {
    const problems = compareRecord(JSON.parse(readFileSync(path, 'utf8')), record);
    for (const p of problems) { console.error(`FAIL  ${p}`); failed = true; }
    if (!failed) console.log(`ok    ${RECORD} holds`);
  }
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
