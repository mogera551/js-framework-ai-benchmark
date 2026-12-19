#!/usr/bin/env node
// The self-test of tools/build-shipped-tests.mjs (audit §303).
//
//   node tools/test-shipped-tests.mjs
//
// The shipped tests are cut from a core set the agent never sees, and what the cut
// leaves is what the agent reads. So the cases hold the cut both ways: what is kept
// is what the named assertions need, and what is dropped is everything else — a
// core-only assertion, a helper only it used, every comment (a core file's comments
// say what a trap turns on), and the unmount() calls. The last cases read the
// committed tree: the files match what the generator builds, and every shipped
// assertions file holds exactly the names its manifest registers.

import { readFileSync, readdirSync, existsSync, mkdtempSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { shippedAssertions, coreNamesOf } from './build-shipped-tests.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
let ran = 0;
let failures = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

const CORE_FILE = `// This is a TRAP task: the visible tests read the count and the box is where the norm lives.
const STEP = 15;
function shared(host) { return host.querySelector('[data-x]'); }
function onlyForTheTrap(host) { return host.querySelector('[data-box]').value; }
export const CORE = [
  { name: 'first', async run({ mount }) { const m = mount(); shared(m.host); m.unmount(); expectEqual(1, 1, 'x'); } },
  // the trap's point: core-only
  { name: 'the box follows the state', async run({ mount }) { const m = mount(); onlyForTheTrap(m.host); m.unmount(); } },
  { name: 'second', async run({ mount }) { const m = mount(); await new Promise((r) => setTimeout(r, STEP)); m.unmount(); } },
];
function expectEqual(got, want, why) { if (got !== want) throw new Error(why); }
`;

{
  const out = shippedAssertions(CORE_FILE, ['first', 'second']);
  check(JSON.stringify(coreNamesOf(out)) === JSON.stringify(['first', 'second']), 'the named assertions are kept, in order', JSON.stringify(coreNamesOf(out)));
  check(!out.includes('the box follows the state') && !out.includes('onlyForTheTrap'),
    'a core-only assertion and the helper only it used are gone');
  check(out.includes('function shared') && out.includes('function expectEqual') && out.includes('const STEP'),
    'the helpers and constants the kept assertions use are kept');
  check(!/TRAP|norm|core-only/.test(out) && !out.includes('// the trap'), 'no comment of the core file survives', out.slice(0, 300));
  check(!out.includes('unmount'), 'the assertions\' unmount() calls are taken out: nothing is torn down in view of the agent');
}
{
  let threw = '';
  try { shippedAssertions(CORE_FILE, ['first', 'no such assertion']); } catch (e) { threw = e.message; }
  check(/not assertions of the core set: no such assertion/.test(threw), 'a name the core set does not hold is refused', threw);
}

// ---- the committed tree --------------------------------------------------------------
{
  const r = spawnSync(process.execPath, [join(HERE, 'build-shipped-tests.mjs'), '--check'], { encoding: 'utf8' });
  check(r.status === 0, 'every committed shipped set is what the generator builds from its core set', (r.stdout + r.stderr).split('\n').filter((l) => l.startsWith('FAIL')).slice(0, 5).join('\n'));
}
{
  let files = 0;
  const off = [];
  for (const id of readdirSync(join(ROOT, 'tasks'))) {
    const mp = join(ROOT, 'tasks', id, 'task.json');
    if (!existsSync(mp)) continue;
    const names = JSON.parse(readFileSync(mp, 'utf8')).runner_manifest?.shipped_assertions;
    if (!Array.isArray(names)) continue;
    for (const fw of ['react', 'vue', 'svelte', 'solid', 'angular']) {
      const p = join(ROOT, 'tasks', id, 'shipped', fw, 'files', 'tests', 'assertions.mjs');
      files += 1;
      if (!existsSync(p)) { off.push(`${id}/${fw}: none`); continue; }
      // Imported where the tree has it, beside the harness side laid as __shipped__/:
      // t-shout-box's imports its typing helper from there (audit §303).
      const lay = mkdtempSync(join(tmpdir(), 'aoi-shipped-'));
      mkdirSync(join(lay, 'tests'));
      cpSync(p, join(lay, 'tests', 'assertions.mjs'));
      const side = join(ROOT, 'tasks', id, 'shipped', fw, 'harness');
      if (existsSync(side)) cpSync(side, join(lay, '__shipped__'), { recursive: true });
      const m = await import(pathToFileURL(join(lay, 'tests', 'assertions.mjs')).href);
      rmSync(lay, { recursive: true, force: true });
      if (JSON.stringify(m.CORE.map((a) => a.name)) !== JSON.stringify(names)) off.push(`${id}/${fw}`);
    }
  }
  check(files > 0 && off.length === 0, `every shipped assertions file (${files}) holds exactly the names its manifest registers`, off.join(', '));
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
