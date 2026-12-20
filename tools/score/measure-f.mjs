#!/usr/bin/env node
// F's measurement (§6.2; audit §308–§311): the borrowed / invented classifier run on
// the final artifact of every submitted run of the code-producing types, under C2
// (scored) and C3 (published as a diagnostic), less the run's shipped test files —
// and, beside each, the references its scripts make to the framework's API, the
// micro rate's denominator (audit §309, decision 1).
//
//   node tools/score/measure-f.mjs --dir <run dir> [--dir …] --out <file.json>
//
// The classifier runs the framework's own checker on each artifact, a second or
// three each, so this is a measurement step and not part of scoring: the scorer
// reads the record it writes (tools/score/axes/f.mjs), and refuses one taken by a
// classifier other than the one the version admitted.
import { writeFileSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRuns } from './lib/runs.mjs';
import { finalArtifact, shippedTestFiles } from './lib/artifact.mjs';
import { loadClassifiers } from './lib/classifiers.mjs';
import { classifyConfidentErrors } from '../classifiers/f-classifier.mjs';
import { apiReferences } from '../classifiers/api-references.mjs';
import { guardArgs } from '../lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const F_TYPES = ['Generation', 'Repair', 'Migration', 'Modification', 'Trap'];
export const F_CONDS = ['c2', 'c3'];

/** The runs F reads: submitted, of a code-producing type, under C2 or C3. */
export const inPopulation = (r) => F_TYPES.includes(r.type) && F_CONDS.includes(r.cond) && r.submitted;

export function measureF({ root = ROOT, dirs, version = '1.1', log = () => {} }) {
  const classifiers = loadClassifiers(root, version);
  const b = classifiers['f-borrowed'];
  const i = classifiers['f-invented'];
  if (!b || !i) throw new Error(`corpus/classifier-conformance-${version}.json records no F classifier`);
  const out = {
    _what: "F's classifier on the final artifacts of the submitted code-producing runs under C2 and C3, less their shipped test files, with the references each artifact's scripts make to the framework's API (tools/score/measure-f.mjs, audit §311). The scorer reads it and refuses a record whose classifier is not the one the version admitted.",
    version,
    classifier: { digest: b.digest, borrowed_admitted: b.admitted, invented_admitted: i.admitted },
    run_directories: dirs,
    runs: {},
  };
  for (const dir of dirs) {
    for (const r of loadRuns({ root, dir }).filter(inPopulation)) {
      const files = finalArtifact(r);
      if (!files) throw new Error(`${r.file}: a submitted run with no kept trees, whose artifact F cannot read`);
      const excluded = shippedTestFiles(r);
      const c = classifyConfidentErrors({ framework: r.framework, files, excluded, root });
      out.runs[`${basename(dir)}/${r.file}`] = {
        framework: r.framework, model: r.model?.name, task: r.task, cell: `${r.type} ${r.level}`, cond: r.cond,
        borrowed: c.borrowed, invented: c.invented,
        api_references: apiReferences({ framework: r.framework, files, excluded, root }),
        diagnostics: c.diagnostics.length,
      };
      log(`${r.file} borrowed ${c.borrowed.length} invented ${c.invented.length}`);
    }
  }
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  guardArgs(import.meta.url, { string: ['--dir', '--out', '--version'], multiple: ['--dir'] });
  const args = process.argv.slice(2);
  const dirs = args.filter((x, k) => args[k - 1] === '--dir');
  const at = (f) => { const k = args.indexOf(f); return k >= 0 ? args[k + 1] : null; };
  if (!dirs.length || !at('--out')) { console.error('usage: node tools/score/measure-f.mjs --dir <run dir> [--dir …] --out <file.json> [--version 1.1]'); process.exit(2); }
  const rec = measureF({ dirs, version: at('--version') ?? '1.1', log: (s) => console.log(s) });
  writeFileSync(at('--out'), `${JSON.stringify(rec, null, 1)}\n`);
  console.log(`wrote ${at('--out')}: ${Object.keys(rec.runs).length} artifacts`);
}
