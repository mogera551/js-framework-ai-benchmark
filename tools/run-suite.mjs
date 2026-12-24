#!/usr/bin/env node
// Run the repository's self-tests or its checks one after another, and name at
// the end what failed (issue #20).
//
//   node tools/run-suite.mjs test         every tools/test-*.mjs
//   node tools/run-suite.mjs check        the checks of the frozen records and texts
//   node tools/run-suite.mjs publication  1.0's published values re-derived (a few minutes)
//   [--quick]         leave out the entries marked slow (over about 20 seconds)
//   [--only <text>]   run only the entries whose name contains the text
//   [--list]          print the entries and what each needs, and run nothing
//   [--verbose]       print each entry's output, not only the failures'
//
// npm test, npm run test:quick, npm run check, npm run check:quick and
// npm run check:publication call this.
//
// HOW LONG. On the machine of audit §290 the 43 tests took 52 minutes, 32 of them
// in tools/test-harness.mjs and 12 in tools/test-tasks.mjs; the checks took 9
// minutes, 8 of them in tools/check-push.mjs. --quick leaves out what takes over
// about 20 seconds and runs in a few minutes.
//
// WHAT AN ENTRY NEEDS. Some entries read what a clone does not hold until it is
// installed or fetched: the installed examples under catalog/examples, the
// fetched documentation sites under corpus/documents, or the local traces under
// traces/runs, which are not committed. An entry names what it needs, and when it
// is missing the entry is reported as skipped with the reason instead of failing
// on a missing file — a skip is not a pass, and the summary counts it apart.
//
// NOTHING HERE WRITES. The entries are the tests and checks as they are; the
// tests write only under the system temp directory or traces/runs, except
// tools/test-corpus.mjs, which swaps corpus/gold-sets.json for a moment and puts
// it back. So an entry is never stopped part way: there is no timeout.
//
// Exit status: 0 when every entry that ran passed, 1 when any failed, 2 on usage
// error.
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { guardArgs } from './lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** What an entry can need, and how to tell it is there. */
const NEEDS = {
  examples: {
    there: () => existsSync(join(ROOT, 'catalog', 'examples', 'node_modules')),
    missing: 'catalog/examples is not installed (npm ci in catalog/examples)',
  },
  documents: {
    there: () => existsSync(join(ROOT, 'corpus', 'documents', 'repositories')) && readdirSync(join(ROOT, 'corpus', 'documents', 'repositories')).length > 0,
    missing: 'the documentation sites of the sealed corpus are not fetched (node tools/build-corpus.mjs)',
  },
  stage5: {
    there: () => ['claude-opus-5-5', 'claude-sonnet-5-5'].every((m) => existsSync(join(ROOT, 'traces', 'runs', `stage5-0.9-${m}`))),
    missing: "the first measurement's traces are not under traces/runs (they are in the publication set, aoi-1.0/traces/runs)",
  },
  withheld: {
    there: () => Boolean(process.env.AOI_WITHHELD_ROOT && existsSync(process.env.AOI_WITHHELD_ROOT)),
    missing: 'AOI_WITHHELD_ROOT names no private repository (the clone of mogera551/js-framework-ai-benchmark-withheld beside this one)',
  },
};

/**
 * What a self-test needs beyond the repository and the root install, and whether it
 * is slow. "documents" is read off tools/retrieve.mjs, which refuses a corpus whose
 * documentation sites are not fetched: on a checkout without them test-retriever
 * fails at its first load and two of test-freeze's cases fail (audit §290).
 * "examples" is a test that runs the linters, type checkers or vitest installed
 * under catalog/examples. An entry not listed needs nothing more. A clean clone was
 * not run end to end, so a need found later is added here.
 */
const TEST_NEEDS = {
  'test-core-runners': { slow: true },
  'test-freeze': { needs: ['documents'], slow: true },
  'test-harness': { needs: ['examples'], slow: true },
  'test-measure-d': { slow: true },
  'test-measure-static': { needs: ['examples'], slow: true },
  'test-push': { needs: ['documents'] },
  'test-retriever': { needs: ['documents'], slow: true },
  'test-sweeps': { slow: true },
  'test-tasks': { slow: true },
};

const tests = () => readdirSync(join(ROOT, 'tools'))
  .filter((f) => /^test-.*\.mjs$/.test(f)).sort()
  .map((f) => {
    const name = f.replace(/\.mjs$/, '');
    return { name, argv: [join('tools', f)], needs: TEST_NEEDS[name]?.needs ?? [], slow: TEST_NEEDS[name]?.slow ?? false };
  });

/**
 * The checks, as the audits run them.
 *
 * Two that were tried and are not here (audit §290): check-sweeps over 1.0's text,
 * whose editing rules carry no register of sweep expressions (0.9's do, and are
 * run over the consolidated 0.9 text below); and the schema validation of
 * tasks/t-fix-sync/injections.json, which fails — the record carries four
 * _-prefixed notes and a task named as a string where aoi-injections/0.6 has an
 * object — while tools/check-injections.mjs passes it. That is a finding about a
 * frozen record (issue #25), not a check that holds today.
 */
const CHECKS = [
  { name: 'build-1.0 --check', argv: ['tools/consolidate/build-1.0.mjs', '--check'], needs: [] },
  { name: 'build-1.1 --check', argv: ['tools/consolidate/build-1.1.mjs', '--check'], needs: [] },
  { name: 'check-consolidation', argv: ['tools/check-consolidation.mjs'], needs: [] },
  { name: 'check-sweeps 0.9', argv: ['tools/check-sweeps.mjs', 'docs/AOI-spec-0.9-consolidated.md', '--register', 'docs/AOI-spec-0.9-editing.md'], needs: [] },
  { name: 'check-catalog', argv: ['tools/check-catalog.mjs', 'catalog/core-norms.json'], needs: [] },
  { name: 'validate catalog', argv: ['tools/validate-trace.mjs', '--schema', 'schema/aoi-catalog-0.6.schema.json', 'catalog/core-norms.json'], needs: [] },
  { name: 'check-injections t-fix-sync', argv: ['tools/check-injections.mjs', 'tasks/t-fix-sync/injections.json'], needs: [] },
  { name: 'check-injections t-repair-todo', argv: ['tools/check-injections.mjs', 'tasks/t-repair-todo/injections.json'], needs: [] },
  { name: 'validate injections t-repair-todo', argv: ['tools/validate-trace.mjs', '--schema', 'schema/aoi-injections-0.6.schema.json', 'tasks/t-repair-todo/injections.json'], needs: [] },
  { name: 'check-panel', argv: ['tools/check-panel.mjs', 'catalog/panel.proposed.json'], needs: [] },
  { name: 'check-tasks', argv: ['tools/check-tasks.mjs'], needs: [], slow: true },
  { name: 'core-runner-files --check', argv: ['tools/core-runner-files.mjs', '--check'], needs: ['withheld'] },
  { name: 'build-shipped-tests --check', argv: ['tools/build-shipped-tests.mjs', '--check'], needs: [] },
  { name: 'check-user-acts', argv: ['tools/check-user-acts.mjs'], needs: [], slow: true },
  { name: 'check-examples', argv: ['tools/check-examples.mjs'], needs: [] },
  { name: 'check-ladder', argv: ['tools/check-ladder.mjs'], needs: [] },
  { name: 'check-corpus', argv: ['tools/check-corpus.mjs'], needs: [] },
  { name: 'check-adversarial', argv: ['tools/check-adversarial.mjs'], needs: [] },
  { name: 'check-c-mix', argv: ['tools/check-c-mix.mjs'], needs: [] },
  { name: 'check-retriever', argv: ['tools/check-retriever.mjs'], needs: ['documents'], slow: true },
  { name: 'check-push', argv: ['tools/check-push.mjs'], needs: ['documents'], slow: true },
  { name: 'check-attribution', argv: ['tools/check-attribution.mjs'], needs: [] },
  { name: 'check-judge', argv: ['tools/check-judge.mjs'], needs: [] },
  { name: 'check-classifiers', argv: ['tools/check-classifiers.mjs'], needs: [], slow: true },
  { name: 'publish-effort --check', argv: ['tools/publish-effort.mjs', '--check'], needs: [] },
  { name: 'check-freeze', argv: ['tools/check-freeze.mjs'], needs: [] },
  { name: 'record-withheld --check', argv: ['tools/record-withheld.mjs', '--check'], needs: ['withheld'] },
  { name: 'build-series --check register', argv: ['tools/build-series.mjs', '--series', 'register', '--check'], needs: ['withheld'] },
];

/** 1.0's published values, re-derived from the local traces (audit §285, §288). */
const PUBLICATION = [
  { name: 'check-publication', argv: ['tools/check-publication.mjs'], needs: ['stage5'], slow: true },
];

const SUITES = { test: tests, check: () => CHECKS, publication: () => PUBLICATION };

guardArgs(import.meta.url, { string: ['--only'], boolean: ['--list', '--verbose', '--quick'], positionals: 1 });
const args = process.argv.slice(2);
const suiteName = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--only');
if (!SUITES[suiteName]) {
  process.stderr.write(`run-suite.mjs: the suite is one of ${Object.keys(SUITES).join(', ')}, not ${JSON.stringify(suiteName)}\n`);
  process.exit(2);
}
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const quick = args.includes('--quick');
const entries = SUITES[suiteName]().filter((e) => (!only || e.name.includes(only)) && !(quick && e.slow));
const unmet = (e) => e.needs.filter((n) => !NEEDS[n].there());

if (args.includes('--list')) {
  for (const e of entries) {
    const u = unmet(e);
    console.log(`${e.name.padEnd(36)} needs: ${e.needs.join(', ') || '-'}${e.slow ? '  (slow)' : ''}${u.length ? `  (missing: ${u.join(', ')})` : ''}`);
  }
  process.exit(0);
}

const verbose = args.includes('--verbose');
const failed = [];
const skipped = [];
let passed = 0;
const t0 = Date.now();
for (const e of entries) {
  const u = unmet(e);
  if (u.length) {
    skipped.push(`${e.name}: ${u.map((n) => NEEDS[n].missing).join('; ')}`);
    console.log(`skip  ${e.name}`);
    continue;
  }
  const s = Date.now();
  const r = spawnSync(process.execPath, e.argv, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
  const secs = ((Date.now() - s) / 1000).toFixed(1);
  const out = `${r.stdout ?? ''}${r.stderr ?? ''}`;
  if (r.status === 0) {
    passed++;
    console.log(`ok    ${e.name}  (${secs}s)`);
    if (verbose) console.log(indent(out));
  } else {
    failed.push(e.name);
    console.log(`FAIL  ${e.name}  (${secs}s, status ${r.status ?? r.signal})`);
    console.log(indent(out.split(/\r?\n/).slice(-40).join('\n')));
  }
}

console.log(`\n${suiteName}: ${passed} passed, ${failed.length} failed, ${skipped.length} skipped (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
for (const f of failed) console.log(`  failed   ${f}`);
for (const s of skipped) console.log(`  skipped  ${s}`);
process.exit(failed.length ? 1 : 0);

function indent(text) {
  return text.trimEnd().split(/\r?\n/).map((l) => `      ${l}`).join('\n');
}
