// Record gate 3's task set in catalog/panel.proposed.json, read off the verdicts
// in tools/gate-results.
//
//   node tools/record-gate3.mjs        (from the repository root; takes no argument)
//
// It rewrites catalog/panel.proposed.json's gate3_task_set every time it runs.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, {});

// The task set is READ OFF the measurements rather than typed, so the list and
// the results cannot drift apart: a task is in it when gate 3 came back verified
// on every framework of the panel, and out of it otherwise.
const panel = JSON.parse(readFileSync('catalog/panel.proposed.json', 'utf8'));
const frameworks = (panel.proposed ?? []).map((f) => f.framework);

const byTask = new Map();
for (const f of readdirSync('tools/gate-results')) {
  const m = f.match(/^([a-z]+)\.(t-.+)\.json$/);
  if (!m || !frameworks.includes(m[1])) continue;
  const r = JSON.parse(readFileSync(`tools/gate-results/${f}`, 'utf8'));
  if (!byTask.has(m[2])) byTask.set(m[2], new Map());
  byTask.get(m[2]).set(m[1], r.verdict?.g3 ?? 'unverified');
}

const tasks = [];
const short = [];
for (const [t, rows] of [...byTask].sort()) {
  const missing = frameworks.filter((fw) => rows.get(fw) !== 'verified');
  if (missing.length) short.push(`${t}: ${missing.join(', ')}`);
  else tasks.push(t);
}

panel.gate3_task_set._note = [
  "What gate 3 was verified AGAINST. §3.6 verifies the removal over each task's core acceptance set, so",
  '"g3 verified" is a statement about a task set and not about a framework alone. A version that ships a',
  'task not in this list has not had gate 3 run over it, and tools/check-panel.mjs refuses to freeze unless',
  'the list is here and its tasks exist. THE LIST IS READ OFF tools/gate-results BY tools/record-gate3.mjs:',
  'a task is here when gate 3 came back verified on every framework of the panel and absent otherwise, so',
  'the list cannot claim a measurement that was not made.',
].join(' ');
panel.gate3_task_set.tasks = tasks;
panel.gate3_task_set.measured = {
  frameworks,
  tasks_verified: tasks.length,
  tasks_seen: byTask.size,
  results_dir: 'tools/gate-results',
};
if (short.length) panel.gate3_task_set.measured.short = short;

writeFileSync('catalog/panel.proposed.json', JSON.stringify(panel, null, 2) + '\n');
console.log(`gate3_task_set: ${tasks.length} task(s) over ${frameworks.length} framework(s)`);
if (short.length) { console.log('short:'); for (const s of short) console.log('  ' + s); }
