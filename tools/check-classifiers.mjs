#!/usr/bin/env node
// The classifiers' conformance test (audit §306): each classifier is put to its
// 200 items, and admitted as a judge when Cohen's kappa between its verdicts and
// the labels the items carry by construction is at or above kappa_R = 0.7 (§6.4's
// kappa_R row, judged on the point estimate). The false-negative and
// false-positive rates are published with kappa, pooled and per framework.
//
//   node tools/check-classifiers.mjs            measure, and compare with the record
//   node tools/check-classifiers.mjs --write    measure, and write the record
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

const CLASSIFIERS = {
  't-version-mixing': {
    table: 't',
    perTask: true,
    files: ['tools/classifiers/version-mixing.mjs', 'tools/classifiers/lib/sources.mjs', 'tools/classifiers/lib/markup.mjs'],
    registry: REGISTRY_PATH,
    judge: (item) => classifyMixing({ framework: item.framework, task: item.task, files: item.files, root: ROOT }),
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
};

export function measure(name) {
  const c = CLASSIFIERS[name];
  const controls = c.controls();
  const items = buildItems(ROOT, c.table);
  const counts = checkCounts(items, { perTask: c.perTask });
  const judged = items.map((item) => {
    const r = c.judge(item);
    return { id: item.id, framework: item.framework, task: item.task, label: item.label, verdict: r.mixing, form: item.form, kind: item.kind, why: item.why, found: r.found };
  });
  const pooled = agreement(judged);
  const byFramework = Object.fromEntries(FRAMEWORKS.map((fw) => [fw, agreement(judged.filter((j) => j.framework === fw))]));
  const identity = Object.fromEntries([...c.files, c.registry, ...TABLE_FILES[c.table], 'tools/classifiers/items.mjs'].map((p) => [p, fileSha(join(ROOT, p))]));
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
  guardArgs(import.meta.url, { boolean: ['--write'] });
  const write = process.argv.includes('--write');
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
  for (const name of Object.keys(CLASSIFIERS)) {
    const m = measure(name);
    record.classifiers[name] = m;
    for (const c of m.controls.filter((x) => !x.holds)) { console.error(`FAIL  ${name}: the control at ${c.task} × ${c.framework} — start mixing ${c.start_mixing}, reference mixing ${c.reference_mixing}`); failed = true; }
    for (const p of m.counts.problems) { console.error(`FAIL  ${name}: ${p}`); failed = true; }
    const p = m.pooled;
    console.log(`${name}  kappa ${p.kappa}  (tp ${p.tp} fn ${p.fn} fp ${p.fp} tn ${p.tn}; FN rate ${p.fn_rate}, FP rate ${p.fp_rate})  ${m.admitted ? 'admitted' : 'NOT admitted'}`);
    for (const fw of FRAMEWORKS) { const f = m.by_framework[fw]; console.log(`  ${fw.padEnd(8)} kappa ${f.kappa}  fn ${f.fn} fp ${f.fp}`); }
    for (const e of m.errors) console.log(`  ${e.label ? 'missed  ' : 'flagged '} ${e.id}  ${e.why}${e.found.length ? `  [${e.found.map((x) => `${x.form} ${x.file}:${x.line}`).join('; ')}]` : ''}`);
  }
  const path = join(ROOT, ...RECORD.split('/'));
  if (write) {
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
