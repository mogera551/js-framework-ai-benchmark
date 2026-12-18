// The arguments a tool accepts, checked before the tool reads or writes anything
// (issue #19).
//
//   import { guardArgs } from './lib/cli.mjs';
//   guardArgs(import.meta.url, { string: ['--out'], boolean: ['--json'], positionals: [0, 1] });
//
// The tools here used to ignore an argument they did not know and run with their
// defaults. Two readers who asked a tool for --help had it overwrite a committed
// record that way (audit §286-8). So:
//
//   - an argument the tool does not declare ends the process with status 2, before
//     the tool has read or written anything;
//   - --help or -h prints the tool's leading comment, which is where every tool
//     here writes its usage, and ends with status 0;
//   - a flag the tool reads once may not be given twice (the tools read the first
//     occurrence and would drop the second without a word), unless it is declared
//     in `multiple`;
//   - `--name=value` is refused: no tool here reads that form, so it would be an
//     unknown argument that looks like a known one.
//
// It checks and does not parse. Each tool keeps reading its arguments as it did,
// so declaring them here changes nothing a tool does with arguments it knows.
//
// Call it only where the module runs as the entry point: a module another tool
// imports would otherwise check the importer's arguments against its own list.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Read argv against a declaration.
 *
 * spec.string      flags that take a value, e.g. ['--out']
 * spec.boolean     flags that take none, e.g. ['--json']
 * spec.multiple    flags of either kind that may be given more than once
 * spec.positionals how many arguments that are not flags: a number, [min, max]
 *                  (max may be Infinity), or 0 when omitted
 *
 * Returns { help: true }, { error: '…' } or { ok: true }.
 */
export function checkArgs(argv, spec = {}) {
  const strings = new Set(spec.string ?? []);
  const booleans = new Set(spec.boolean ?? []);
  const multiple = new Set(spec.multiple ?? []);
  const [min, max] = positionalRange(spec.positionals);
  for (const f of [...strings, ...booleans]) {
    if (!/^--[a-z0-9][a-z0-9-]*$/i.test(f)) throw new Error(`cli: a declared flag must look like --name, not ${JSON.stringify(f)}`);
  }
  const seen = new Set();
  let positionals = 0;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') return { help: true };
    if (a.startsWith('--')) {
      if (a.includes('=')) return { error: `${a}: write the value as a separate argument (${a.slice(0, a.indexOf('='))} <value>)` };
      if (!strings.has(a) && !booleans.has(a)) return { error: `unknown argument ${a}` };
      if (seen.has(a) && !multiple.has(a)) return { error: `${a} is given more than once` };
      seen.add(a);
      if (strings.has(a)) {
        const v = argv[i + 1];
        if (v === undefined || v.startsWith('--')) return { error: `${a} needs a value` };
        i++;
      }
      continue;
    }
    if (a.startsWith('-') && a.length > 1 && !/^-\d/.test(a)) return { error: `unknown argument ${a}` };
    positionals++;
  }
  if (positionals < min || positionals > max) {
    const want = min === max ? `${min}` : max === Infinity ? `at least ${min}` : `${min} to ${max}`;
    return { error: `${positionals} argument${positionals === 1 ? '' : 's'} that ${positionals === 1 ? 'is' : 'are'} not a flag, where the tool takes ${want}` };
  }
  return { ok: true };
}

function positionalRange(p) {
  if (p === undefined) return [0, 0];
  if (typeof p === 'number') return [p, p];
  if (Array.isArray(p) && p.length === 2) return [p[0], p[1]];
  throw new Error(`cli: positionals must be a number or [min, max], not ${JSON.stringify(p)}`);
}

/** The leading comment of the file at a module URL, without its comment markers. */
export function usageOf(url) {
  const lines = readFileSync(fileURLToPath(url), 'utf8').split(/\r?\n/);
  let i = lines[0]?.startsWith('#!') ? 1 : 0;
  const out = [];
  for (; i < lines.length && lines[i].startsWith('//'); i++) out.push(lines[i].replace(/^\/\/ ?/, ''));
  return out.join('\n').trim();
}

/**
 * Check this process's arguments for the tool at `url`, and end the process when
 * they ask for help or do not fit. Returns only when the tool may go on.
 */
export function guardArgs(url, spec = {}, argv = process.argv.slice(2)) {
  const r = checkArgs(argv, spec);
  if (r.ok) return;
  if (r.help) {
    process.stdout.write(`${usageOf(url)}\n`);
    process.exit(0);
  }
  const name = basename(fileURLToPath(url));
  process.stderr.write(`${name}: ${r.error}. Nothing was read or written; --help prints the usage.\n`);
  process.exit(2);
}
