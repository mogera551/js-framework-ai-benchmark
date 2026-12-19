#!/usr/bin/env node
// The one pair the sample of §5.2-I's specificity side decides at 0.9 (carry-forward
// 20): vue's n-late-response-writes-to-gone-view, whose violations vue's lint flags
// every one of. Run here over the sample §5.2-I registers, vue's reference
// implementations of the ten framework-independent code-producing tasks.
//
//   node tools/measure-specificity-vue.mjs <empty work dir> [--out file.json]
//
// It registers nothing and classifies nothing. The lint is the one
// tools/measure-static.mjs submits for vue, and one violation and one reference of the
// norm are linted beside the ten as a control that it fires.
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--out'], positionals: 1 });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EX = join(ROOT, 'catalog', 'examples');
const NORM = 'n-late-response-writes-to-gone-view';
const [work, ...rest] = process.argv.slice(2);
if (!work) { console.error('usage: node tools/measure-specificity-vue.mjs <empty work dir> [--out file.json]'); process.exit(2); }

const tasks = [];
for (const t of readdirSync(join(ROOT, 'tasks'))) {
  const m = JSON.parse(readFileSync(join(ROOT, 'tasks', t, 'task.json'), 'utf8'));
  if (['Trap', 'Comprehension'].includes(m.type)) continue;
  tasks.push(t);
  mkdirSync(join(work, t), { recursive: true });
  cpSync(join(ROOT, 'tasks', t, 'reference', 'vue', 'files'), join(work, t), { recursive: true });
}
mkdirSync(join(work, 'control'), { recursive: true });
for (const f of readdirSync(join(EX, NORM, 'vue')).filter((x) => /^(violation|reference)-01\.vue$/.test(x))) cpSync(join(EX, NORM, 'vue', f), join(work, 'control', f));

const env = { ...process.env, NODE_PATH: [join(EX, '_vuelint', 'node_modules'), join(EX, 'node_modules')].join(process.platform === 'win32' ? ';' : ':') };
const r = spawnSync(process.execPath, [join(EX, 'node_modules', 'eslint', 'bin', 'eslint.js'), '-c', join(EX, 'eslint.vue-only.config.mjs'), '--format', 'json', '--no-warn-ignored', '**/*.vue'], { cwd: work, encoding: 'utf8', env, maxBuffer: 1 << 28 });
if (!r.stdout.trim().startsWith('[')) { console.error(r.stderr.slice(0, 800)); process.exit(1); }
const files = JSON.parse(r.stdout).map((f) => ({ file: f.filePath.split('\\').join('/').split(`${work.split('\\').join('/')}/`).pop(), rules: [...new Set(f.messages.map((m) => m.ruleId))] }));
if (files.some((f) => f.rules.includes(null))) { console.error('a file did not parse'); process.exit(1); }
const control = files.filter((f) => f.file.startsWith('control/'));
if (control.length !== 2 || !control.every((f) => f.rules.length)) { console.error('the control did not fire'); process.exit(1); }
const flagged = tasks.map((t) => ({ task: t, rules: [...new Set(files.filter((f) => f.file.startsWith(`${t}/`)).flatMap((f) => f.rules))] }));
const out = {
  _what: "§5.2-I's specificity side for the one (norm, framework) pair it decides at 0.9, over the sample that section registers: vue's lint on vue's ten reference implementations. 0.9 judged the side on the catalog examples' references (carry-forward 20). The pair is silent on either sample.",
  measured_by: 'tools/measure-specificity-vue.mjs',
  norm: NORM, framework: 'vue',
  control: Object.fromEntries(control.map((f) => [f.file.split('/').pop(), f.rules])),
  reference_implementations: flagged.length,
  flagged: flagged.filter((x) => x.rules.length).length,
  by_task: Object.fromEntries(flagged.map((x) => [x.task, x.rules])),
};
const json = `${JSON.stringify(out, null, 2)}\n`;
const i = rest.indexOf('--out');
if (i >= 0) writeFileSync(rest[i + 1], json); else console.log(json);
