#!/usr/bin/env node
// Record, in this repository, the digest of every withheld file the private
// repository holds (§9-4, carry-forward 24, audit §321).
//
//   AOI_WITHHELD_ROOT=<path> node tools/record-withheld.mjs [--task <id>]... [--check]
//
// The private repository (mogera551/js-framework-ai-benchmark-withheld, cloned
// beside this one) keeps the members §9-4 withholds under this repository's
// layout: tasks/<task>/variants/<v>.md, tasks/<task>/answer/<v>/..., and the core
// sets of the tasks authored from 1.1 on. This repository names each of them by
// its digest in tasks/<task>/withheld.json, which tools/lib/withheld.mjs holds
// every read of a withheld member to, and which the task's digest in tasks@v
// covers.
//
// Without --check it writes each task's record from what the private repository
// holds (every task it holds a directory for, or those --task names), and removes
// nothing: a task the private repository no longer holds keeps its record, which
// --check then reports. With --check it writes nothing and exits 1 on any
// difference between the records and the private repository.
//
// Refused either way, exit 2: no AOI_WITHHELD_ROOT; a private task directory with
// no task here; and a withheld file this repository ALSO holds at the same path,
// which is a withheld member published — the case §9-4 keeps the private
// repository for.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guardArgs } from './lib/cli.mjs';
import { withheldRoot, RECORD } from './lib/withheld.mjs';
import { fileSha, filesUnder } from './lib/frozen-digest.mjs';

guardArgs(import.meta.url, { string: ['--task', '--root'], boolean: ['--check'], multiple: ['--task'] });

const args = process.argv.slice(2);
const ROOT = (() => { const i = args.indexOf('--root'); return i >= 0 ? args[i + 1] : join(dirname(fileURLToPath(import.meta.url)), '..'); })();
const only = args.filter((a, i) => i > 0 && args[i - 1] === '--task');
const checkOnly = args.includes('--check');
const refuse = (why) => { console.error(`record-withheld: ${why}`); process.exit(2); };

const w = withheldRoot();
if (!w) refuse('AOI_WITHHELD_ROOT names no private repository');
const privTasks = join(w, 'tasks');
const held = existsSync(privTasks) ? readdirSync(privTasks, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : [];
const recorded = readdirSync(join(ROOT, 'tasks')).filter((id) => existsSync(join(ROOT, 'tasks', id, RECORD))).sort();
const ids = only.length ? only : [...new Set([...held, ...recorded])].sort();

const LF = String.fromCharCode(10);
const drift = [];
let written = 0;
for (const id of ids) {
  if (!existsSync(join(ROOT, 'tasks', id, 'task.json'))) refuse(`the private repository holds tasks/${id}/, and no task ${id} is here`);
  const dir = join(privTasks, id);
  const files = existsSync(dir) ? filesUnder(dir) : [];
  const leaked = files.filter((f) => existsSync(join(ROOT, 'tasks', id, ...f.split('/'))));
  if (leaked.length) refuse(`tasks/${id}/${leaked[0]} is withheld and this repository holds it too${leaked.length > 1 ? ` (and ${leaked.length - 1} more)` : ''} — a withheld member is kept out of the public tree`);
  const want = Object.fromEntries(files.map((f) => [f, fileSha(join(dir, ...f.split('/')))]));
  const recPath = join(ROOT, 'tasks', id, RECORD);
  const have = existsSync(recPath) ? JSON.parse(readFileSync(recPath, 'utf8')).files ?? {} : null;
  const same = have && JSON.stringify(have) === JSON.stringify(want);
  if (same) continue;
  if (checkOnly) {
    const keys = [...new Set([...Object.keys(want), ...Object.keys(have ?? {})])].sort();
    const diff = keys.filter((k) => want[k] !== (have ?? {})[k]).map((k) => (!(k in want) ? `${k} recorded, not held` : !(k in (have ?? {})) ? `${k} held, not recorded` : `${k} differs`));
    drift.push(`tasks/${id}: ${diff.join('; ') || 'no record'}`);
    continue;
  }
  if (!files.length) { drift.push(`tasks/${id}: recorded, and the private repository holds nothing for it — left as it is`); continue; }
  const record = {
    _what: `§9-4: the files of ${id} kept in the private repository (AOI_WITHHELD_ROOT), by path under tasks/${id}/, each with its sha256 read as UTF-8 with CRLF taken as LF. This record is in the task's directory, so the task's digest in tasks@v names the withheld files through it, and tools/lib/withheld.mjs refuses a withheld file whose digest is not the one here. Written by tools/record-withheld.mjs.`,
    files: want,
  };
  writeFileSync(recPath, JSON.stringify(record, null, 2) + LF);
  written++;
  console.log(`  tasks/${id}/${RECORD}: ${files.length} file(s)`);
}
if (checkOnly) {
  if (drift.length) { console.log(`the records and the private repository differ —${LF}  ${drift.join(`${LF}  `)}`); process.exit(1); }
  console.log(`${ids.length} task(s): every record names what the private repository holds`);
} else {
  for (const d of drift) console.log(`  ${d}`);
  console.log(`${written} record(s) written, ${ids.length - written} unchanged`);
}
