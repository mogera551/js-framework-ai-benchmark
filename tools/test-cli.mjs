#!/usr/bin/env node
// The self-test of tools/lib/cli.mjs, the argument check every tool runs before
// it reads or writes anything (issue #19).
//
//   node tools/test-cli.mjs
//
// The cases run the check both ways — what a tool declares passes, the nearest
// thing it does not declare fails — and the last block runs real tools as a
// reader would: with --help, which has to print the usage and touch nothing, and
// with an argument the tool does not know, which has to end with status 2 and
// touch nothing. The second is the failure the module exists for: a tool that
// ignored --help ran with its defaults and overwrote a committed record
// (audit §286-8).

import { readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { checkArgs, usageOf } from './lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let ran = 0;
let failures = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};
const fits = (argv, spec) => checkArgs(argv, spec).ok === true;
const error = (argv, spec) => checkArgs(argv, spec).error ?? '';

// ---- what a tool declares ----------------------------------------------------------
const SPEC = { string: ['--out', '--dir'], boolean: ['--json'], multiple: ['--dir'], positionals: [0, 1] };
check(fits([], SPEC), 'no arguments fit a tool whose arguments are all optional');
check(fits(['--out', 'x.json', '--json', 'in.json'], SPEC), 'a declared value flag, a declared switch and one positional fit');
check(fits(['--dir', 'a', '--dir', 'b'], SPEC), 'a flag declared in multiple may be given twice');
check(fits(['--out', '-'], SPEC), 'a value may be a single dash');
check(fits(['-3'], { positionals: 1 }), 'a negative number is a positional, not a flag');

// ---- what it does not ----------------------------------------------------------------
check(/unknown argument --verbose/.test(error(['--verbose'], SPEC)), 'an undeclared flag is refused and named');
check(/unknown argument -x/.test(error(['-x'], SPEC)), 'an undeclared short flag is refused');
check(/given more than once/.test(error(['--out', 'a', '--out', 'b'], SPEC)), 'a flag the tool reads once may not be given twice');
check(/needs a value/.test(error(['--out'], SPEC)), 'a value flag at the end needs its value');
check(/needs a value/.test(error(['--out', '--json'], SPEC)), 'a value flag followed by another flag needs its value');
check(/separate argument/.test(error(['--out=x.json'], SPEC)), '--name=value is refused, since no tool reads that form');
check(/2 arguments .* 0 to 1/.test(error(['a', 'b'], SPEC)), 'one positional too many is refused, with the range');
check(/at least 1/.test(error([], { positionals: [1, Infinity] })), 'a tool that needs a positional says so');
check(/where the tool takes 0/.test(error(['stray'], {})), 'a tool that declares nothing takes no positional');

// ---- help ---------------------------------------------------------------------------
check(checkArgs(['--out', 'x', '--help'], SPEC).help === true, '--help anywhere asks for help');
check(checkArgs(['-h'], {}).help === true, '-h asks for help');
check(checkArgs(['--nonsense', '--help'], {}).error !== undefined, 'an unknown argument before --help is still refused');
{
  const u = usageOf(pathToFileURL(join(ROOT, 'tools', 'test-cli.mjs')).href);
  check(u.startsWith('The self-test of tools/lib/cli.mjs') && !u.includes('#!') && !u.includes('//'),
    'the usage is the leading comment without the shebang or the comment markers', JSON.stringify(u.slice(0, 80)));
}

// ---- declarations ----------------------------------------------------------------------
{
  let threw = false;
  try { checkArgs([], { string: ['out'] }); } catch { threw = true; }
  check(threw, 'a declaration that is not --name is a mistake in the tool, not in the arguments');
}

// ---- real tools, run as a reader would --------------------------------------------------
// select-traps.mjs and measure-knobs.mjs are the two tools that overwrote a record
// when given --help (audit §286-8). Each is run with --help and with an unknown
// argument, and the record it writes by default must not change.
for (const [tool, record] of [
  ['select-traps.mjs', 'catalog/trap-selection-1.1.json'],
  ['measure-knobs.mjs', 'corpus/knob-calibration.json'],
]) {
  const recordPath = join(ROOT, ...record.split('/'));
  const before = [readFileSync(recordPath), statSync(recordPath).mtimeMs];
  const help = spawnSync(process.execPath, [join(ROOT, 'tools', tool), '--help'], { encoding: 'utf8' });
  const unknown = spawnSync(process.execPath, [join(ROOT, 'tools', tool), '--no-such-flag'], { encoding: 'utf8' });
  const after = [readFileSync(recordPath), statSync(recordPath).mtimeMs];
  check(help.status === 0 && help.stdout.includes(tool), `${tool} --help prints its usage and ends with 0`, `status ${help.status}, stdout ${JSON.stringify(help.stdout.slice(0, 120))}`);
  check(unknown.status === 2 && /unknown argument --no-such-flag/.test(unknown.stderr), `${tool} with an unknown argument ends with 2 and names it`, `status ${unknown.status}, stderr ${JSON.stringify(unknown.stderr.slice(0, 200))}`);
  check(before[0].equals(after[0]) && before[1] === after[1], `${record} is not touched by either`);
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
