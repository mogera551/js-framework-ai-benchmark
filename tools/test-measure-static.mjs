#!/usr/bin/env node
// Self-test for tools/measure-static.mjs and tools/lib/static-route.mjs.
//
// The pure half is driven on outputs written here, including the ones the
// sweep must refuse to read as findings. The sweep itself is driven once on
// react with a copy of the classification whose first react verdict is
// flipped: a comparison that reads only one side would call it reproduced.
//
//   node tools/test-measure-static.mjs [--no-sweep]

import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { attribute, readEslint, readTsc, readSvelteCheck, verdict, reproduces, runtimeReproduces, runtimeVerdict, classify } from './lib/static-route.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const BS = String.fromCharCode(92);
let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran += 1;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures += 1; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

// ---- attribution
const posix = attribute('C:/x/catalog/examples/n-foo-bar/react/violation-07.tsx');
check(posix?.norm === 'n-foo-bar' && posix.framework === 'react' && posix.kind === 'violation' && posix.id === '07',
  'a posix path is attributed to its norm, framework, kind and id', JSON.stringify(posix));
// svelte-check escapes the separator inside its quoted path (audit §217).
const doubled = attribute(['n-foo-bar', '', 'svelte', '', 'reference-03.svelte'].join(BS));
check(doubled?.framework === 'svelte' && doubled.kind === 'reference' && doubled.id === '03',
  'a path with doubled backslashes, as svelte-check prints it, is attributed', JSON.stringify(doubled));
const inline = attribute('n-foo-bar/angular/violation-02.ts/1_inline-template.component.html');
check(inline?.id === '02' && inline.framework === 'angular', 'an Angular inline template is attributed to the .ts file it came from', JSON.stringify(inline));
check(attribute('n-foo-bar/react/_world.ts') === null && attribute('n-foo-bar/react/behavior.test.tsx') === null,
  'a helper and a behavior test are attributed to no example');

// ---- readers
const es = readEslint([
  { filePath: 'C:/e/n-a/react/violation-01.tsx', messages: [{ ruleId: 'react-hooks/refs', severity: 2 }] },
  { filePath: 'C:/e/n-a/react/violation-02.tsx', messages: [{ fatal: true, ruleId: null, severity: 2 }] },
  { filePath: 'C:/e/n-a/react/reference-01.tsx', messages: [] },
]);
check(es.seen.size === 3, 'every file the linter returned counts as read, flagged or not', `${es.seen.size}`);
check(es.flagged.has('C:/e/n-a/react/violation-01.tsx') && !es.flagged.has('C:/e/n-a/react/violation-02.tsx'),
  'a fatal parse message is not counted as a lint finding', JSON.stringify([...es.flagged.keys()]));
check(es.fatal.length === 1, 'and it is returned apart so the sweep can refuse', JSON.stringify(es.fatal));

const ts = readTsc(['n-a/react/violation-01.tsx(3,5): error TS2322: Type x.', 'Found 1 error.', 'C:/e/n-a/react/reference-01.tsx'].join('\n'));
check(ts.flagged.size === 1 && ts.flagged.get('n-a/react/violation-01.tsx')?.[0] === 'TS2322',
  'tsc --pretty false lines are read, and listed file names are not findings', JSON.stringify([...ts.flagged]));

const sc = readSvelteCheck([
  `1 WARNING "n-a${BS}${BS}svelte${BS}${BS}violation-01.svelte" 7:21 "captures the initial value (state_referenced_locally)"`,
  '1 COMPLETED 12 FILES 0 ERRORS 1 WARNINGS 1 FILES_WITH_PROBLEMS',
].join('\n'));
check(sc.flagged.size === 1 && attribute([...sc.flagged.keys()][0])?.id === '01' && sc.completed?.files === 12,
  'svelte-check warnings are findings and the COMPLETED line is read', JSON.stringify({ f: [...sc.flagged.keys()], c: sc.completed }));
check(readSvelteCheck('1 START "x"').completed === null, 'a run with no COMPLETED line reads as not finished');

// ---- the verdict
const ids = Array.from({ length: 14 }, (_, i) => String(i + 1).padStart(2, '0'));
const allV = new Set(ids.map((i) => `violation-${i}`));
const v1 = verdict({ sample: ids, lint: allV, type: new Set() });
check(v1.passes === true, 'every sample violation flagged and no reference: the route passes', JSON.stringify(v1));
const v2 = verdict({ sample: ids, lint: allV, type: new Set(['reference-05']) });
check(v2.passes === false && v2.route.references_flagged === 1,
  'one reference flagged by the OTHER half fails the route — the halves are one route', JSON.stringify(v2));
const thirteen = new Set([...allV].slice(1));
const v3 = verdict({ sample: ids, lint: thirteen, type: new Set(['violation-01']) });
check(v3.passes === true && v3.lint.violations_flagged === 13 && v3.type_check.violations_flagged === 1,
  'a violation the lint misses and the type check catches is flagged by the route', JSON.stringify(v3));
const v4 = verdict({ sample: ids, lint: thirteen, type: new Set() });
check(v4.passes === false, 'thirteen of fourteen is not all — the all-flag rule', JSON.stringify(v4));
const v5 = verdict({ sample: ids, lint: new Set(['violation-15', ...thirteen]), type: new Set() });
check(v5.passes === false && v5.route.violations_flagged === 13, 'a flag on a surplus example does not stand in for a sample one', JSON.stringify(v5));

// ---- reproduction
const rec = { passes: false, lint: { violations_flagged: 7, references_flagged: 12 }, type_check: { violations_flagged: 0, references_flagged: 0 } };
const same = reproduces(rec, { passes: false, lint: { violations_flagged: 7, references_flagged: 12 }, type_check: { violations_flagged: 0, references_flagged: 0 } });
check(same.verdict && same.counts_moved.length === 0, 'an identical reading reproduces with nothing moved');
const movedCount = reproduces(rec, { passes: false, lint: { violations_flagged: 8, references_flagged: 12 }, type_check: { violations_flagged: 0, references_flagged: 0 } });
check(movedCount.verdict && movedCount.counts_moved.length === 1, 'a moved count under a standing verdict is reported and does not fail the verdict', JSON.stringify(movedCount));
const flipped = reproduces(rec, { passes: true, lint: { violations_flagged: 14, references_flagged: 0 }, type_check: { violations_flagged: 0, references_flagged: 0 } });
check(!flipped.verdict, 'a flipped verdict does not reproduce');

// ---- the runtime route's verdict over the sample, with a surplus present
const idsOf = (n) => Array.from({ length: n }, (_, i) => String(i + 1).padStart(2, '0'));
const mapOf = (ids, spokeIds) => new Map(ids.map((id) => [id, spokeIds.includes(id)]));
const all16 = idsOf(16);
const sampleAll = runtimeVerdict({ v: mapOf(all16, idsOf(14)), r: mapOf(all16, []), nEx: 14 });
check(sampleAll.passes === true && sampleAll.surplus.examples === 2 && sampleAll.surplus.violations_with_a_diagnostic === 0,
  'every sample violation spoke and no reference: the route passes though the surplus is silent — a surplus does not block a pass',
  JSON.stringify(sampleAll));
const surplusSpoke = runtimeVerdict({ v: mapOf(all16, [...idsOf(12), '15', '16']), r: mapOf(all16, []), nEx: 14 });
check(surplusSpoke.passes === false && surplusSpoke.violations_with_a_diagnostic === 12 && surplusSpoke.surplus.violations_with_a_diagnostic === 2,
  'fourteen of sixteen spoke, two of them surplus: the sample reads 12 of 14 and the route does not pass',
  JSON.stringify(surplusSpoke));
const refInSurplus = runtimeVerdict({ v: mapOf(all16, idsOf(16)), r: mapOf(all16, ['16']), nEx: 14 });
check(refInSurplus.passes === true && refInSurplus.surplus.references_with_a_diagnostic === 1,
  'a surplus reference that spoke does not fail the sample', JSON.stringify(refInSurplus));
const missingRef = runtimeVerdict({ v: mapOf(idsOf(14), idsOf(14)), r: mapOf(idsOf(13), []), nEx: 14 });
check(missingRef.passes === false, 'a sample violation without its reference cannot pass', JSON.stringify(missingRef));

// ---- the runtime route's reproduction and the classification
const rRec = { passes: false, violations_with_a_diagnostic: 0, references_with_a_diagnostic: 0 };
check(runtimeReproduces(rRec, { passes: false, violations_with_a_diagnostic: 0, references_with_a_diagnostic: 0 }).verdict,
  'an identical runtime reading reproduces');
check(!runtimeReproduces(rRec, undefined).verdict, 'a pair the runtime sweep did not measure does not reproduce — absence is not agreement');
check(!runtimeReproduces(rRec, { passes: true, violations_with_a_diagnostic: 14, references_with_a_diagnostic: 0 }).verdict,
  'a runtime verdict that flipped does not reproduce');
check(classify(false, false) === 'silent' && classify(true, false) === 'surfaced' && classify(false, true) === 'surfaced',
  'a pair is surfaced where either route passes and silent where neither does');

// ---- the sweep, on react, against a record with one verdict flipped
if (!process.argv.includes('--no-sweep')) {
  const work = mkdtempSync(join(tmpdir(), 'aoi-static-test-'));
  const cls = JSON.parse(readFileSync(join(ROOT, 'catalog', 'classification.json'), 'utf8'));
  const target = cls.measured.find((m) => m.framework === 'react');
  target.static.passes = !target.static.passes;
  const mutated = join(work, 'classification.json');
  writeFileSync(mutated, JSON.stringify(cls));
  const r = spawnSync(process.execPath, [join(HERE, 'measure-static.mjs'), '--framework', 'react', '--classification', mutated], { encoding: 'utf8', maxBuffer: 1 << 26 });
  check(r.status === 1 && r.stdout.includes(`${target.norm_id}/react: recorded static passes=${target.static.passes}`),
    `the sweep refuses a record whose ${target.norm_id}/react verdict was flipped, naming that pair`,
    `expected exit 1 naming ${target.norm_id}, got ${r.status}\n${r.stdout.slice(-600)}`);
  const clean = spawnSync(process.execPath, [join(HERE, 'measure-static.mjs'), '--framework', 'react'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  check(clean.status === 0 && /verdicts reproduced: 12/.test(clean.stdout), 'and the unmutated record reproduces all twelve react verdicts', `${clean.status}\n${clean.stdout.slice(-400)}`);
  try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ }
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
