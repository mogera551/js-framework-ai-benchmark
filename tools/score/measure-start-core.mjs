#!/usr/bin/env node
// The starting tree's core verdict per (task, framework): the constant a run that
// holds no evidential checkpoint takes for gates.core (§2.2, §6.1). "Where the
// starting repository carries a core assertion that passes" it is true, and the
// run's own edits can never change it. A Generation task's scaffold carries none of
// the feature, a Comprehension task is not here (its core set grades the answer),
// and every other task's starting tree is the repository as handed over.
//
//   node tools/score/measure-start-core.mjs [--out corpus/start-core-0.9.json] [--only <task>]
//
// It runs the harness's stub-idle driver — no submission, no edit — once per
// matrix task and framework, and reads the run-end checkpoint: that tree is the
// starting tree, built and graded by the harness itself. Nothing is edited and no
// model is called.
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { guardArgs } from '../lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--out', '--only'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const VERSION = '0.9';
const out = resolve(ROOT, flag('--out', join('corpus', `start-core-${VERSION}.json`)));
const only = flag('--only', null);
const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'];
const tasksObj = JSON.parse(readFileSync(join(ROOT, 'catalog', `tasks-${VERSION}.json`), 'utf8'));
const tasks = tasksObj.matrix_tasks;
const harnessObj = JSON.parse(readFileSync(join(ROOT, 'catalog', `harness-${VERSION}.json`), 'utf8'));
const TASKS_STAMP = `tasks@${tasksObj.digest}`;
const HARNESS_STAMP = `harness@${harnessObj.digest}`;
// THE VALUES ARE THE CORE SETS' AS MUCH AS THE HARNESS'S (audit §259). A file
// measured over another tasks object is not resumed from: until §259 it recorded
// the harness alone and was resumed whatever the tasks were, so a re-measure after
// the core mounts changed skipped every pair and reported nothing run.
const before = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null;
const resumable = before?.tasks === TASKS_STAMP && before?.harness === HARNESS_STAMP;
if (before && !resumable) console.log(`not resuming ${out}: it was measured over ${before.tasks ?? 'an unrecorded tasks object'} and ${before.harness ?? '?'}, and the catalogue holds ${TASKS_STAMP} and ${HARNESS_STAMP}`);
const values = resumable ? before.values ?? {} : {};
const work = mkdtempSync(join(tmpdir(), 'aoi-start-core-'));
let ran = 0;
let failed = 0;
for (const id of tasks) {
  const task = JSON.parse(readFileSync(join(ROOT, 'tasks', id, 'task.json'), 'utf8'));
  if (task.type === 'Comprehension') continue;
  if (only && id !== only) continue;
  for (const fw of FRAMEWORKS) {
    if (values[id]?.[fw]) continue;
    const trace = join(work, `${id}.${fw}.json`);
    const r = spawnSync(process.execPath, [join(ROOT, 'tools', 'harness.mjs'), id, fw, '--driver', 'stub-idle', '--out', trace], { cwd: ROOT, encoding: 'utf8', timeout: 900000 });
    ran += 1;
    if (r.status !== 0 || !existsSync(trace)) {
      failed += 1;
      console.error(`FAIL ${id} ${fw}: ${(r.stdout + r.stderr).split('\n').slice(-3).join(' | ')}`);
      continue;
    }
    const t = JSON.parse(readFileSync(trace, 'utf8'));
    const stamped = [t.run?.components?.tasks, t.run?.components?.harness];
    if (stamped[0] !== TASKS_STAMP || stamped[1] !== HARNESS_STAMP) {
      failed += 1;
      console.error(`FAIL ${id} ${fw}: the run stamped ${stamped.join(' ')}, and the catalogue holds ${TASKS_STAMP} ${HARNESS_STAMP}`);
      continue;
    }
    const last = t.events.at(-1);
    const cp = last.checkpoints?.at(-1);
    if (cp?.kind !== 'run_end') { failed += 1; console.error(`FAIL ${id} ${fw}: no run-end checkpoint`); continue; }
    values[id] = values[id] ?? {};
    values[id][fw] = { core_passed_any: cp.core_passed_any === true, build_ok: cp.build_ok === true };
    console.log(`${id.padEnd(26)} ${fw.padEnd(8)} build ${cp.build_ok} core_passed_any ${cp.core_passed_any}`);
    writeFileSync(out, JSON.stringify({ schema: 'aoi-start-core/0.1', what: 'the starting tree\'s core verdict per task and framework, from a stub-idle run (no edit, no submission) of the frozen harness', harness: HARNESS_STAMP, tasks: TASKS_STAMP, version: VERSION, values }, null, 2) + '\n');
  }
}
rmSync(work, { recursive: true, force: true });
console.log(`\n${ran} run(s), ${failed} failure(s)`);
process.exit(failed ? 1 : 0);
