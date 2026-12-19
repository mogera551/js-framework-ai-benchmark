#!/usr/bin/env node
// Measure §5.2-I's static route for every scored (norm, framework) pair, the
// way catalog/classification.json says it was measured at Stage 2, and say for
// each whether the recorded reading reproduces.
//
//   node tools/measure-static.mjs [--json <out>] [--framework <fw>]
//
// WHY THIS EXISTS (audit §217). §5.2-I's catalog acceptance re-runs the two
// conformance tests at Stage 4 entry and checks that each recorded surfaced /
// silent entry reproduces. The runtime route had an instrument
// (tools/measure-runtime.mjs); the static route had none — Stage 2 ran the
// linters and type checks by hand and wrote the counts down — so the half of
// the acceptance check that reads it could not be run as written.
//
// THE ROUTE, PER FRAMEWORK, AS STAGE 2 MEASURED IT. "The submitted lint / type
// check": the lint is each framework's own error-prevention layer, from the
// config files that sit in catalog/examples beside the examples, and the type
// check is the one the classification records name. react's lint is the
// hooks-only config: the recorded rules that fired are react-hooks rules alone,
// and the Stage 2 record says the TypeScript rules were not loaded. svelte-check
// warnings count as findings, as they did then.
//
// TWO THINGS IT REFUSES, both learned the expensive way here: it will not read
// silence from a checker it cannot show was looking — every sample file must
// appear in the lint's results, the type check must list it in its program or
// finish over at least as many files, and Angular's lint must hear its canary —
// and it will not count a file the linter could not parse as a file the linter
// flagged.
//
// Exit status: 0 when every pair was measured with its coverage shown and every
// recorded verdict reproduces; 1 when coverage could not be shown, a parse
// failed, or a verdict did not reproduce; 2 on usage error.

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { attribute, readEslint, readTsc, readSvelteCheck, verdict, reproduces } from './lib/static-route.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--json', '--framework', '--classification', '--vue-parser'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EX = join(ROOT, 'catalog', 'examples');
const NM = join(EX, 'node_modules');
const SEP = String.fromCharCode(92);
const slash = (p) => String(p).split(SEP).join('/');
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const JSON_OUT = flag('--json', null);
const ONLY = flag('--framework', null);

// --classification reads a record other than the catalog's: the self-test
// hands it a copy with one verdict flipped, which the sweep must refuse.
const classification = JSON.parse(readFileSync(flag('--classification', join(ROOT, 'catalog', 'classification.json')), 'utf8'));
const N_EX = classification.n_ex;
if (!Number.isInteger(N_EX) || N_EX < 1) { console.error('catalog/classification.json carries no n_ex'); process.exit(2); }
if (!/byte-wise ascending over the violation file name/.test(classification.example_order?.rule ?? '')) {
  console.error('catalog/classification.json publishes an example order this tool does not implement; the sample cannot be taken');
  process.exit(2);
}

const ESLINT = join(NM, 'eslint', 'bin', 'eslint.js');
const TSC = join(NM, 'typescript', 'bin', 'tsc');
// TWO LINTS DO NOT RUN FROM THE SHARED WORKSPACE, and both are recorded rather
// than worked around in silence (audit §217).
//   angular: angular-eslint 20 supports eslint 8 and 9 and the shared workspace
//   runs eslint 10, under which its template processor crashes inside
//   eslint-scope. Stage 2 ran it from catalog/examples/_nglint, at eslint 9, and
//   so does this.
//   vue: eslint-plugin-vue 10 takes vue-eslint-parser as a PEER dependency. It
//   was in the lockfile when the vue pairs were classified (7b82635, 10.4.1)
//   and left it at 116ea30, when the Angular toolchain was installed, so the
//   frozen workspace can no longer run the lint those pairs were classified
//   with. catalog/examples/_vuelint holds that parser and nothing else, its
//   lockfile matching e80d368's entries for the parser and the shared
//   workspace's for every dependency, and its node_modules is put ahead of the
//   shared one on NODE_PATH; the lint still runs on the shared eslint and
//   eslint-plugin-vue (user's decision, 2026-10-18). Until then the parser was
//   passed in from outside the repository on every run. --vue-parser still
//   names another directory; without either the vue lint is refused.
const NGLINT = join(EX, '_nglint');
const VUELINT = join(EX, '_vuelint', 'node_modules');
const VUE_PARSER = flag('--vue-parser', existsSync(join(VUELINT, 'vue-eslint-parser', 'package.json')) ? VUELINT : null);
const ROUTES = {
  react: { lint: 'eslint.hooks-only.config.mjs', glob: 'n-*/react/**/*.tsx', type: { bin: TSC, args: ['--noEmit', '--pretty', 'false', '--listFiles', '-p', 'tsconfig.json'], read: 'tsc' } },
  vue: { lint: 'eslint.vue-only.config.mjs', glob: 'n-*/vue/**/*.vue', needsVueParser: true, type: { bin: join(NM, 'vue-tsc', 'bin', 'vue-tsc.js'), args: ['--noEmit', '--pretty', 'false', '--listFiles', '-p', 'tsconfig.vue.json'], read: 'tsc' } },
  svelte: { lint: 'eslint.svelte-only.config.mjs', glob: 'n-*/svelte/**/*.svelte', type: { bin: join(NM, 'svelte-check', 'bin', 'svelte-check'), args: ['--tsconfig', './tsconfig.svelte.json', '--output', 'machine'], read: 'svelte' } },
  solid: { lint: 'eslint.solid-only.config.mjs', glob: 'n-*/solid/**/*.tsx', type: { bin: TSC, args: ['--noEmit', '--pretty', 'false', '--listFiles', '-p', 'tsconfig.solid.json'], read: 'tsc' } },
  angular: { eslint: join(NGLINT, 'node_modules', 'eslint', 'bin', 'eslint.js'), lint: join('_nglint', 'eslint.config.mjs'), glob: 'n-*/angular/**/*.ts', extraGlobs: ['_probe/ng-lint-canary/**/*.ts'], canary: '_probe/ng-lint-canary/', type: { bin: TSC, args: ['--noEmit', '--pretty', 'false', '--listFiles', '-p', 'tsconfig.angular.json'], read: 'tsc' } },
};
if (ONLY && !ROUTES[ONLY]) { console.error(`no framework "${ONLY}" — the panel is ${Object.keys(ROUTES).join(', ')}`); process.exit(2); }
if (VUE_PARSER && !existsSync(join(VUE_PARSER, 'vue-eslint-parser', 'package.json'))) {
  console.error(`--vue-parser ${VUE_PARSER} holds no vue-eslint-parser`);
  process.exit(2);
}

const run = (bin, argv, env) => spawnSync(process.execPath, [bin, ...argv], { cwd: EX, encoding: 'utf8', maxBuffer: 1 << 28, env: env ?? process.env });
const problems = [];
const rows = [];

// The files of each pair's sample: the first N_EX violation ids, byte-wise, and
// the reference carrying each id.
function sampleOf(normId, fw) {
  const dir = join(EX, normId, fw);
  const files = existsSync(dir) ? readdirSync(dir) : [];
  const ids = files.filter((f) => /^violation-\d{2}\./.test(f)).sort().map((f) => f.slice(10, 12));
  const fileOf = (kind, id) => files.find((f) => f.startsWith(`${kind}-${id}.`));
  return { ids: ids.slice(0, N_EX), fileOf, dir };
}

const pairs = classification.measured.filter((m) => !ONLY || m.framework === ONLY);
for (const fw of Object.keys(ROUTES).filter((f) => !ONLY || f === ONLY)) {
  const route = ROUTES[fw];
  const mine = pairs.filter((m) => m.framework === fw);
  if (!mine.length) continue;

  // ---- the lint half
  if (route.needsVueParser && !VUE_PARSER) {
    problems.push(`${fw} lint: refused — the frozen workspace lacks vue-eslint-parser, which eslint-plugin-vue 10 takes as a peer and which left the lockfile at 116ea30; run npm ci in catalog/examples/_vuelint, or pass --vue-parser <node_modules dir> holding the 10.4.1 the pairs were classified with`);
    continue;
  }
  const env = route.needsVueParser
    ? { ...process.env, NODE_PATH: [resolve(VUE_PARSER), NM].join(process.platform === 'win32' ? ';' : ':') }
    : process.env;
  const lint = run(route.eslint ?? ESLINT, ['-c', route.lint, '--format', 'json', '--no-warn-ignored', route.glob, ...(route.extraGlobs ?? [])], env);
  if (route.needsVueParser) {
    const used = spawnSync(process.execPath, ['-e', 'process.stdout.write(require(require.resolve("vue-eslint-parser/package.json", { paths: [process.argv[1]] })).version)', join(NM, 'eslint-plugin-vue')], { encoding: 'utf8', env });
    console.log(`${fw}: vue-eslint-parser ${used.stdout || 'unresolved'} from ${resolve(VUE_PARSER) === resolve(VUELINT) ? 'catalog/examples/_vuelint' : '--vue-parser'}`);
  }
  let lintRead;
  try { lintRead = readEslint(JSON.parse(lint.stdout)); } catch {
    problems.push(`${fw} lint: no readable JSON (exit ${lint.status}): ${(lint.stderr || lint.stdout).trim().split(/\r?\n/)[0]}`);
    continue;
  }
  if (lintRead.fatal.length) problems.push(`${fw} lint: ${lintRead.fatal.length} file(s) the linter could not parse, e.g. ${lintRead.fatal[0]}`);
  if (route.canary && ![...lintRead.flagged.keys()].some((p) => p.includes(route.canary))) {
    problems.push(`${fw} lint: the canary under ${route.canary} was not heard, so a clean reading is not a reading`);
  }

  // ---- the type-check half
  const type = run(route.type.bin, route.type.args);
  const typeText = `${type.stdout ?? ''}\n${type.stderr ?? ''}`;
  const typeRead = route.type.read === 'svelte' ? readSvelteCheck(typeText) : readTsc(typeText);
  if (route.type.read === 'svelte' && !typeRead.completed) problems.push(`${fw} type check: svelte-check printed no COMPLETED line (exit ${type.status})`);
  const listed = new Set(String(type.stdout ?? '').split(/\r?\n/).map((l) => slash(l.trim())).filter(Boolean));
  if (route.type.read === 'tsc' && type.status !== 0 && typeRead.flagged.size === 0) {
    problems.push(`${fw} type check: exit ${type.status} with no diagnostic it could read: ${typeText.trim().split(/\r?\n/)[0]}`);
  }

  // Attribute every flagged path once, keyed by norm and file stem.
  const flaggedBy = (map) => {
    const out = new Map();
    for (const [path, codes] of map) {
      const a = attribute(path);
      if (!a || a.framework !== fw) continue;
      const k = `${a.norm}|${a.kind}-${a.id}`;
      out.set(k, [...new Set([...(out.get(k) ?? []), ...codes])]);
    }
    return out;
  };
  const lintFlags = flaggedBy(lintRead.flagged);
  const typeFlags = flaggedBy(typeRead.flagged);

  let svelteFiles = 0;
  for (const m of mine) {
    const s = sampleOf(m.norm_id, fw);
    if (s.ids.length !== N_EX) { problems.push(`${m.norm_id}/${fw}: ${s.ids.length} violation(s) on disk, the sample needs ${N_EX}`); continue; }
    // Coverage: every sample file was read by the lint, and listed by the type check.
    const need = s.ids.flatMap((id) => ['violation', 'reference'].map((k) => s.fileOf(k, id)));
    if (need.some((f) => !f)) { problems.push(`${m.norm_id}/${fw}: a sample example has no file of its kind`); continue; }
    const abs = need.map((f) => slash(resolve(s.dir, f)));
    const unread = abs.filter((p) => !lintRead.seen.has(p));
    if (unread.length) problems.push(`${m.norm_id}/${fw} lint: ${unread.length} sample file(s) not in the linter's results, e.g. ${unread[0]}`);
    if (route.type.read === 'tsc' && fw !== 'vue') {
      const unlisted = abs.filter((p) => !listed.has(p));
      if (unlisted.length) problems.push(`${m.norm_id}/${fw} type check: ${unlisted.length} sample file(s) not in the program, e.g. ${unlisted[0]}`);
    }
    svelteFiles += fw === 'svelte' ? abs.length : 0;

    const has = (flags) => new Set(s.ids.flatMap((id) => ['violation', 'reference'].filter((k) => flags.has(`${m.norm_id}|${k}-${id}`)).map((k) => `${k}-${id}`)));
    const measured = verdict({ sample: s.ids, lint: has(lintFlags), type: has(typeFlags) });
    const rules = [...new Set(s.ids.flatMap((id) => ['violation', 'reference'].flatMap((k) => [...(lintFlags.get(`${m.norm_id}|${k}-${id}`) ?? []), ...(typeFlags.get(`${m.norm_id}|${k}-${id}`) ?? [])])))].sort();
    const rep = reproduces(m.static, measured);
    rows.push({ norm: m.norm_id, framework: fw, recorded: m.static, measured: { ...measured, rules_that_fired: rules }, verdict_reproduces: rep.verdict, counts_moved: rep.counts_moved });
    if (!rep.verdict) problems.push(`${m.norm_id}/${fw}: recorded static passes=${m.static?.passes}, measured ${measured.passes}`);
  }
  // vue-tsc lists its virtual files rather than the .vue paths, so its coverage
  // is shown by the lint half alone; svelte-check by the count it finished over.
  if (route.type.read === 'svelte' && typeRead.completed && typeRead.completed.files < svelteFiles) {
    problems.push(`${fw} type check: svelte-check finished over ${typeRead.completed.files} file(s), fewer than the ${svelteFiles} sample files`);
  }
  console.log(`${fw}: lint read ${lintRead.seen.size} file(s), flagged ${lintRead.flagged.size}; type check exit ${type.status}, flagged ${typeRead.flagged.size}${typeRead.completed ? `, completed over ${typeRead.completed.files} file(s)` : ''}`);
}

const w = Math.max(4, ...rows.map((r) => r.norm.length));
console.log(`\n  ${'norm'.padEnd(w)}  ${'fw'.padEnd(8)} lint v/r   type v/r   route    recorded  counts`);
for (const r of rows) {
  const m = r.measured;
  console.log(`  ${r.norm.padEnd(w)}  ${r.framework.padEnd(8)} ${`${m.lint.violations_flagged}/${m.lint.references_flagged}`.padStart(8)}  ${`${m.type_check.violations_flagged}/${m.type_check.references_flagged}`.padStart(8)}   ${m.passes ? 'PASSES' : 'silent'}   ${r.recorded?.passes ? 'PASSES' : 'silent'}    ${r.counts_moved.length ? r.counts_moved.join('; ') : 'as recorded'}`);
}
const reproduced = rows.filter((r) => r.verdict_reproduces).length;
const moved = rows.filter((r) => r.counts_moved.length).length;
console.log(`\npairs measured: ${rows.length} of ${pairs.length}   verdicts reproduced: ${reproduced}   pairs whose counts moved: ${moved}`);
if (problems.length) { console.log(`\nREFUSED or FAILED (${problems.length}):`); for (const p of problems) console.log(`  ${p}`); }
if (JSON_OUT) {
  writeFileSync(JSON_OUT, JSON.stringify({ n_ex: N_EX, measured_pairs: rows.length, verdicts_reproduced: reproduced, problems, pairs: rows }, null, 2) + String.fromCharCode(10));
  console.log(`written to ${JSON_OUT}`);
}
process.exit(problems.length || rows.length !== pairs.length ? 1 : 0);
