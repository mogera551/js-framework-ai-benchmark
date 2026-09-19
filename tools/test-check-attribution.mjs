#!/usr/bin/env node
// The self-test of tools/check-attribution.mjs — the instrument that takes
// §5.2-R's attribution criterion, which until 0.7's Stage 3 had no control of
// its own: tools/test-attribution.mjs tests the attributor, and nothing tested
// the counting the criterion is taken by.
//
//   node tools/test-check-attribution.mjs
//
// What the counting is held to, read off the committed 0.7 sample and off
// samples this file builds and tampers with in a directory of its own:
//   - the kinds add up: every scored trace is exactly one of the kinds the
//     read-out names, and the pooled rate is the two halves added;
//   - the key's expected answers follow the shared rule, and a key edited to
//     expect what the attributor happens to return is REFUSED rather than
//     measured — a control that passes on the old code, which never read the
//     key's expected field, is not a control, so this one fails there;
//   - a sample under a floor gets no verdict (exit 2), and the 0.6 sample,
//     which sits exactly on the floors, still gets one.

import { readFileSync, writeFileSync, mkdtempSync, rmSync, cpSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expectedAttribution } from './a-uniq-sample.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const CHECK = join(HERE, 'check-attribution.mjs');
const BUILD = join(HERE, 'build-traces.mjs');
const work = mkdtempSync(join(tmpdir(), 'aoi-check-attribution-test-'));

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};
const run = (...extra) => {
  const r = spawnSync(process.execPath, [CHECK, '--json', ...extra], { encoding: 'utf8' });
  const at = r.stdout.indexOf('\n{');
  return { status: r.status, stdout: r.stdout, stderr: r.stderr, json: at >= 0 ? JSON.parse(r.stdout.slice(at)) : null };
};

// ---- the committed 0.7 sample: the kinds add up ------------------------------------
{
  const r = run('--version', '0.7');
  const j = r.json;
  check(j && (r.status === 0 || r.status === 1), 'the 0.7 sample gets a verdict', `exit ${r.status}\n${r.stderr}`);
  const k = j?.by_kind ?? {};
  const attributable = k.correct_stage + k.wrong_stage + k.ambiguous_on_attributable;
  const ambiguous = k.correct_ambiguous + k.stage_on_ambiguous;
  check(j && attributable + ambiguous + k.called_survived === j.sample.scored,
    `every scored trace is exactly one kind: ${attributable} + ${ambiguous} + ${k.called_survived} survived-calls = ${j?.sample.scored}`,
    `kinds ${JSON.stringify(k)} do not add up to ${j?.sample.scored}`);
  check(j && k.correct_stage + k.correct_ambiguous === j.agreement.count,
    'the pooled agreement is the two halves added', `${k.correct_stage} + ${k.correct_ambiguous} ≠ ${j?.agreement.count}`);
  check(j && j.misses.length === j.sample.scored - j.agreement.count,
    'the misses listed are exactly the scored traces not in agreement', `${j?.misses.length} misses against ${j?.sample.scored - j?.agreement.count}`);
  check(j && j.sample_floors.shortfalls.length === 0 && j.sample_floors.draw === 1,
    'the sample meets the floors and is draw 1', JSON.stringify(j?.sample_floors));
  const key = JSON.parse(readFileSync(join(ROOT, 'traces', 'key-0.7.json'), 'utf8'));
  check(key.traces.every((t) => t.expected === expectedAttribution(t.planted, t.confounders).expected),
    'every expected answer in the committed 0.7 key follows the shared rule',
    'a key entry expects an answer the rule does not give');
}

// ---- a key that expects what the attributor returns is refused ----------------------
{
  // Build a fresh 0.7 sample in a directory of its own, then edit ONE key entry
  // so that it expects "ambiguous" for a trace the rule says is attributable.
  const dir = join(work, 's'), keyPath = join(work, 'key.json');
  const b = spawnSync(process.execPath, [BUILD, '--version', '0.7', '--out', dir, '--key', keyPath], { encoding: 'utf8' });
  check(b.status === 0, 'a 0.7 sample builds for the tampering control', `exit ${b.status}\n${b.stderr}`);
  const key = JSON.parse(readFileSync(keyPath, 'utf8'));
  const victim = key.traces.find((t) => t.expected !== 'ambiguous' && t.planted !== 'survived');
  victim.expected = 'ambiguous';
  writeFileSync(keyPath, JSON.stringify(key));
  const r = run('--key', keyPath, '--dir', dir);
  check(r.status === 2 && /REFUSED/.test(r.stderr) && r.stderr.includes(victim.id),
    'a key whose expected answer departs from the rule is refused with the entry named, and no verdict is taken',
    `exit ${r.status}; stderr: ${r.stderr.split('\n').slice(0, 3).join(' | ')}`);
  check(r.json === null, 'and no read-out is written for it', 'a read-out was written despite the refusal');
}

// ---- a sample under a floor gets no verdict; one on the floors does ------------------
{
  // The floors are recounted from the key, so a key claiming fewer confounders
  // than the sample has is a sample under a floor as far as the check can see.
  const dir = join(work, 'f'), keyPath = join(work, 'fkey.json');
  spawnSync(process.execPath, [BUILD, '--version', '0.7', '--out', dir, '--key', keyPath], { encoding: 'utf8' });
  const key = JSON.parse(readFileSync(keyPath, 'utf8'));
  let cleared = 0;
  for (const t of key.traces) if (t.confounders.regressed_and_failed && cleared < 10) { t.confounders.regressed_and_failed = false; t.expected = expectedAttribution(t.planted, t.confounders).expected; cleared++; }
  writeFileSync(keyPath, JSON.stringify(key));
  const r = run('--key', keyPath, '--dir', dir);
  check(r.status === 2 && r.json?.sample_floors.shortfalls.some((s) => /regressed_and_failed/.test(s)),
    'a sample the key shows under a floor gets exit 2 and names the floor', `exit ${r.status}; ${JSON.stringify(r.json?.sample_floors)}`);
  const six = run('--version', '0.6');
  check(six.status === 0 || six.status === 1, 'the 0.6 sample, exactly on the floors, still gets a verdict', `exit ${six.status}`);
  check(six.json && six.json.sample_floors.counts.missing_accept === 28 && six.json.sample_floors.counts.regressed_and_failed === 12,
    'and its recount is the 28 / 12 the floors were set from', JSON.stringify(six.json?.sample_floors));
}

try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ }
console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
