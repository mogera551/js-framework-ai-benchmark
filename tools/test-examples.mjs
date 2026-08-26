#!/usr/bin/env node
// Self-test for tools/check-examples.mjs.
//
//   node tools/test-examples.mjs
//
// This checker was the only one here without one, and it is the one that
// carried a wrong reading of §5.2-I from the day it was written: it treated a
// pair holding more than N_ex examples as "over" and failed the run, while
// §5.2-I says "the sample is the first N_ex valid examples in the order the
// catalog publishes them ... and the surplus is what the repair branch below
// draws on", and §12's Stage 2 row asks for that surplus by name. A tool that
// refuses what the roadmap requires is exactly the kind of thing a self-test
// exists to notice, and there was none to notice it.
//
// Every case runs the whole tool against a FIXTURE — a synthetic catalog of two
// norms and two frameworks — rather than against the repository, so a case can
// say what happens when a pair is short, when it carries a surplus, and when
// the catalog publishes no order at all. The repository is checked too, once,
// as it stands.

import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const CHECK = join(HERE, 'check-examples.mjs');
const work = mkdtempSync(join(tmpdir(), 'aoi-examples-test-'));

let failures = 0;
let ran = 0;
function check(ok, okWhy, failWhy) {
  ran++;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures++; console.log(`FAIL  ${failWhy ?? okWhy}`); }
}

const N_EX = 3;

/**
 * A synthetic catalog. `pairs` maps "norm/framework" to how many violation
 * examples that pair holds; anything else about the fixture is spelled out by
 * the case that needs it.
 */
function fixture(name, { pairs, order = 'byte-wise ascending over the violation file name', heldOut = [], extras = {} }) {
  const dir = join(work, name);
  const examples = join(dir, 'examples');
  const norms = [...new Set(Object.keys(pairs).map((k) => k.split('/')[0]))];

  for (const [key, count] of Object.entries(pairs)) {
    const [norm, fw] = key.split('/');
    const d = join(examples, norm, fw);
    mkdirSync(d, { recursive: true });
    for (let i = 1; i <= count; i++) {
      writeFileSync(join(d, `violation-${String(i).padStart(2, '0')}.ts`), '// a violation\n');
    }
    for (const [file, body] of Object.entries(extras[key] ?? {})) {
      writeFileSync(join(d, file), typeof body === 'string' ? body : JSON.stringify(body, null, 2));
    }
  }

  writeFileSync(join(dir, 'admission.json'), JSON.stringify({
    candidates: norms.map((id) => ({ id, status: 'admitted' })),
  }, null, 2));
  writeFileSync(join(dir, 'panel.json'), JSON.stringify({
    proposed: [...new Set(Object.keys(pairs).map((k) => k.split('/')[1]))].map((framework) => ({ framework })),
  }, null, 2));
  writeFileSync(join(dir, 'classification.json'), JSON.stringify({
    ...(order === null ? {} : { example_order: { rule: order } }),
    held_out: { norms: heldOut.map((norm_id) => ({ norm_id })) },
  }, null, 2));

  return [
    '--examples', examples,
    '--admission', join(dir, 'admission.json'),
    '--panel', join(dir, 'panel.json'),
    '--classification', join(dir, 'classification.json'),
    '--n-ex', String(N_EX),
  ];
}

const run = (args) => spawnSync(process.execPath, [CHECK, ...args], { encoding: 'utf8' });

// ---- the repository as it stands --------------------------------------------
{
  const r = spawnSync(process.execPath, [CHECK], { encoding: 'utf8' });
  check(r.status === 0, 'the catalog passes as it stands', 'the catalog does not pass\n' + r.stdout + r.stderr);
}

// ---- a full sample, and nothing else -----------------------------------------
{
  const r = run(fixture('full', { pairs: { 'n-one/react': 3, 'n-one/vue': 3 } }));
  check(r.status === 0 && /pairs with a full sample: 2, short: 0/.test(r.stdout),
    'a pair holding exactly N_ex is a full sample',
    'a full sample was not reported as one\n' + r.stdout + r.stderr);
}

// ---- THE CASE THIS FILE EXISTS FOR ------------------------------------------
// §5.2-I: a pair may hold more than N_ex. The first N_ex in the published order
// are the sample; the rest are the surplus §12 Stage 2 requires.
{
  const r = run(fixture('surplus', { pairs: { 'n-one/react': 5, 'n-one/vue': 3 } }));
  check(r.status === 0,
    'a pair holding more than N_ex does not fail the run',
    'a surplus was refused — the reading this file was written to catch\n' + r.stdout + r.stderr);
  check(/surplus 2/.test(r.stdout),
    'the surplus is reported as a surplus',
    'the surplus was not reported\n' + r.stdout);
  check(/would promote violation-04\.ts, violation-05\.ts/.test(r.stdout),
    'the published order decides which examples are the surplus',
    'the surplus was not named in the published order\n' + r.stdout);
}

// ---- short is still short ----------------------------------------------------
{
  const r = run(fixture('short', { pairs: { 'n-one/react': 2, 'n-one/vue': 3 } }));
  check(r.status === 1 && /short by 1/.test(r.stdout),
    'a pair short of N_ex fails the run',
    'a short pair did not fail\n' + r.stdout + r.stderr);
}

// ---- the published order is required, not guessed ---------------------------
{
  const r = run(fixture('no-order', { pairs: { 'n-one/react': 3 }, order: null }));
  check(r.status === 2 && /example_order/.test(r.stdout + r.stderr),
    '§5.2-I: a catalog that publishes no example order is refused',
    'a catalog with no published order was accepted\n' + r.stdout + r.stderr);
}
{
  const r = run(fixture('odd-order', { pairs: { 'n-one/react': 3 }, order: 'whatever seems right' }));
  check(r.status === 2,
    'an order this tool cannot run is refused rather than approximated',
    'an unknown order was accepted\n' + r.stdout + r.stderr);
}

// ---- a held-out norm is out, not short --------------------------------------
{
  const r = run(fixture('held', {
    pairs: { 'n-one/react': 1, 'n-two/react': 3 },
    heldOut: ['n-one'],
  }));
  check(r.status === 0 && /held out of the scored catalog/.test(r.stdout),
    '§5.2-I: a held-out norm is out rather than short',
    'a held-out norm was counted short\n' + r.stdout + r.stderr);
}

// ---- an exclusion has to carry evidence -------------------------------------
{
  const r = run(fixture('unbacked', {
    pairs: { 'n-one/react': 0, 'n-one/vue': 3 },
    extras: { 'n-one/react': { '_excluded.json': { classification: 'structurally_excluded', why: 'because', limit: 'this framework' } } },
  }));
  check(r.status === 1 && /EXCLUSION NOT HONOURED/.test(r.stdout),
    '§5.2-I: an exclusion citing no evidence is not honoured',
    'an unbacked exclusion was honoured\n' + r.stdout + r.stderr);
}

try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ }

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
