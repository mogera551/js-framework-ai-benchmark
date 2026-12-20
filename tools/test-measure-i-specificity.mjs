#!/usr/bin/env node
// The pure parts of tools/measure-i-specificity.mjs (audit §311): the specificity
// sample, the console blocks vitest relays, and the diagnostic kind a runtime flag
// is matched by — each with a case that must not match.
import { specificitySample, consoleLines, kindOf } from './measure-i-specificity.mjs';

let ran = 0;
let failures = 0;
function check(ok, name, detail = '') {
  ran += 1;
  if (ok) console.log(`ok    ${name}`);
  else { failures += 1; console.error(`FAIL  ${name}\n      ${detail}`); }
}

const sample = specificitySample();
check(sample.length === 10 && !sample.includes('t-shout-box') && sample.includes('t-basket') && sample.includes('t-repair-todo'),
  'the specificity sample is the ten framework-independent code-producing tasks: no trap, no Comprehension', sample.join(' '));

const out = [
  ' ✓ __core__/core.test.ts > adds a row',
  'stderr | __core__/core.test.ts > adds a row',
  '\u001b[33m[Vue warn]: Unhandled error during execution of setup function\u001b[39m',
  '  at <FailingPart>',
  '',
  'stdout | __core__/core.test.ts > loads',
  '',
  'loaded 3 posts',
  ' Test Files  1 passed (1)',
].join('\n');
const lines = consoleLines(out);
check(JSON.stringify(lines) === JSON.stringify(['[Vue warn]: Unhandled error during execution of setup function', 'loaded 3 posts']), 'each console block\'s first non-empty line, colours taken off', JSON.stringify(lines));
check(consoleLines(' ✓ ok\n Tests 5 passed').length === 0, 'a run that wrote nothing to the console has no lines');

check(kindOf('error: Each child in a list should have a unique "key" prop.%s%s See https://react.dev') === 'Each child in a list should have a unique "key" prop.', 'a kind drops the console level and everything from the first substitution marker');
check(kindOf('warn: [Vue warn]: Unhandled error during execution of setup function \n  at <FailingPart>') === '[Vue warn]: Unhandled error during execution of setup functi', 'a kind is the first line, trimmed, at most 60 characters', kindOf('warn: [Vue warn]: Unhandled error during execution of setup function \n  at <FailingPart>'));
const seen = kindOf('warn: NG0955: The provided track expression resulted in duplicated keys for a given collection.');
check(kindOf('NG0955: The provided track expression resulted in duplicated keys for a given collection. Adjust it.').startsWith(seen.slice(0, 40)) && !kindOf('NG0956: tracking expression recreated the collection').startsWith(seen),
  'a reference\'s diagnostic of the same kind matches, and another kind does not');

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
