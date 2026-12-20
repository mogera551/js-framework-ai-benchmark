#!/usr/bin/env node
// The self-test of tools/lib/withheld.mjs and tools/record-withheld.mjs (audit §321).
//
//   node tools/test-withheld.mjs
//
// A withheld file is read from the private repository only where this
// repository's record names it by its digest: an unrecorded file, a file whose
// digest moved, a recorded file the private repository lacks and a recorded file
// with no private repository configured are each refused, a directory being held
// file by file. record-withheld writes the record, --check finds a difference,
// and a withheld file this repository also holds is refused as published.

import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { memberPath, withheldRecord, RECORD } from './lib/withheld.mjs';
import { fileSha } from './lib/frozen-digest.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
let failures = 0;
let ran = 0;
const check = (ok, why) => { ran++; if (ok) console.log(`ok    ${why}`); else { failures++; console.log(`FAIL  ${why}`); } };
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const put = (p, s) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, s); };

const base = mkdtempSync(join(tmpdir(), 'aoi-withheld-test-'));
const root = join(base, 'index');
const priv = join(base, 'private');
put(join(root, 'tasks', 't-a', 'task.json'), '{"id":"t-a"}');
put(join(root, 'tasks', 't-a', 'variants', 'v1.md'), 'public wording');
put(join(priv, 'tasks', 't-a', 'variants', 'v3.md'), 'held-out wording\r\n');
put(join(priv, 'tasks', 't-a', 'core', 'react', 'a.test.ts'), 'one');
put(join(priv, 'tasks', 't-a', 'core', 'react', 'b.test.ts'), 'two');
const env = { AOI_WITHHELD_ROOT: priv };
const rec = (files) => put(join(root, 'tasks', 't-a', RECORD), JSON.stringify({ files }));
const shaOf = (rel) => fileSha(join(priv, 'tasks', 't-a', ...rel.split('/')));
const all = { 'variants/v3.md': shaOf('variants/v3.md'), 'core/react/a.test.ts': shaOf('core/react/a.test.ts'), 'core/react/b.test.ts': shaOf('core/react/b.test.ts') };

// No record: a path the private repository does not hold is this repository's.
check(memberPath(root, 'tasks/t-a/variants/v1.md', env) === join(root, 'tasks', 't-a', 'variants', 'v1.md'), 'a public file is read from this repository');
check(throws(() => memberPath(root, 'tasks/t-a/variants/v3.md', env), /does not list it/), 'a private file no record lists is refused');

rec(all);
check(memberPath(root, 'tasks/t-a/variants/v3.md', env) === join(priv, 'tasks', 't-a', 'variants', 'v3.md'), 'a recorded private file is read from the private repository');
check(memberPath(root, 'tasks/t-a/core/react', env) === join(priv, 'tasks', 't-a', 'core', 'react'), 'a directory every file of which is recorded is read from the private repository');
check(throws(() => memberPath(root, 'tasks/t-a/variants/v3.md', {}), /AOI_WITHHELD_ROOT names no private repository/), 'a recorded file with no private repository configured is refused, naming AOI_WITHHELD_ROOT');
check(Object.keys(withheldRecord(root, 't-a')).length === 3 && Object.keys(withheldRecord(root, 't-none')).length === 0, 'withheldRecord reads a record, and {} where a task has none');

put(join(priv, 'tasks', 't-a', 'variants', 'v3.md'), 'held-out wording, edited\n');
check(throws(() => memberPath(root, 'tasks/t-a/variants/v3.md', env), /is not the file/), 'a private file whose digest moved is refused');
put(join(priv, 'tasks', 't-a', 'variants', 'v3.md'), 'held-out wording\n');
check(memberPath(root, 'tasks/t-a/variants/v3.md', env).endsWith('v3.md'), 'CRLF and LF read as the same file, as the tasks object reads them');

put(join(priv, 'tasks', 't-a', 'core', 'react', 'c.test.ts'), 'three');
check(throws(() => memberPath(root, 'tasks/t-a/core/react', env), /c\.test\.ts is in the private repository/), 'a directory holding an unrecorded file is refused');
rmSync(join(priv, 'tasks', 't-a', 'core', 'react', 'c.test.ts'));
rmSync(join(priv, 'tasks', 't-a', 'core', 'react', 'b.test.ts'));
check(throws(() => memberPath(root, 'tasks/t-a/core/react', env), /which the private repository does not hold/), 'a directory missing a recorded file is refused');
check(throws(() => memberPath(root, 'tasks/t-a/core/react/b.test.ts', env), /does not hold it/), 'a recorded file the private repository lacks is refused');
put(join(priv, 'tasks', 't-a', 'core', 'react', 'b.test.ts'), 'two');
put(join(priv, 'catalog', 'x.json'), '{}');
check(throws(() => memberPath(root, 'catalog/x.json', env), /outside every task directory/), 'a private file outside every task directory is refused');
rmSync(join(priv, 'catalog'), { recursive: true });

// ---- record-withheld ----------------------------------------------------------------------
const tool = (args, e = env) => spawnSync(process.execPath, [join(HERE, 'record-withheld.mjs'), '--root', root, ...args], { encoding: 'utf8', env: { ...process.env, AOI_WITHHELD_ROOT: '', ...e } });
rmSync(join(root, 'tasks', 't-a', RECORD));
const none = tool([], {});
check(none.status === 2 && /AOI_WITHHELD_ROOT/.test(none.stderr), 'record-withheld refuses without a private repository');
const missing = tool(['--check']);
check(missing.status === 1 && /variants\/v3\.md held, not recorded/.test(missing.stdout), '--check reports a task the private repository holds and no record names');
const wrote = tool([]);
check(wrote.status === 0 && JSON.stringify(withheldRecord(root, 't-a')) === JSON.stringify(Object.fromEntries(Object.entries(all).sort())), 'record-withheld writes every private file with its digest');
check(tool(['--check']).status === 0, '--check passes on the record it wrote');
put(join(priv, 'tasks', 't-a', 'variants', 'v3.md'), 'moved');
const moved = tool(['--check']);
check(moved.status === 1 && /variants\/v3\.md differs/.test(moved.stdout), '--check names a file whose digest moved');
put(join(priv, 'tasks', 't-a', 'variants', 'v3.md'), 'held-out wording\n');
put(join(root, 'tasks', 't-a', 'variants', 'v3.md'), 'leaked');
const leak = tool([]);
check(leak.status === 2 && /this repository holds it too/.test(leak.stderr), 'a withheld file this repository also holds is refused as published');
rmSync(join(root, 'tasks', 't-a', 'variants', 'v3.md'));
put(join(priv, 'tasks', 't-z', 'variants', 'v3.md'), 'x');
const stray = tool([]);
check(stray.status === 2 && /no task t-z is here/.test(stray.stderr), 'a private task directory with no task here is refused');
check(tool(['--bogus']).status === 2, 'an unknown argument is refused');

try { rmSync(base, { recursive: true, force: true }); } catch { /* leave it */ }
console.log(`\n${ran - failures}/${ran} passed`);
process.exit(failures ? 1 : 0);
