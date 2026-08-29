#!/usr/bin/env node
// The self-test of tools/judge.mjs.
//
//   node tools/test-judge.mjs
//
// The judge's conformance test (tools/check-judge.mjs) measures it over the
// pool's pair sets, which is the §5.2-D quantity. This file is the other half:
// it asks whether each rule the normalizer CLAIMS to absorb actually absorbs,
// and — the part that matters more — whether it absorbs anything it should not.
//
// A normalizer that absorbed too much would call two different programs one, and
// the conformance test would not notice: its false-positive side ran at zero
// through three rounds of rule-writing, which is exactly the state a rule that
// erased a real difference would hide in.

import { normalize, judge, VERSION, RULE } from './judge.mjs';

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran++;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures++; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

const same = async (a, b, why) => {
  const v = await judge(a, b);
  check(v.equivalent, `absorbed — ${why}`, `NOT absorbed — ${why}`);
};
const different = async (a, b, why) => {
  const v = await judge(a, b);
  check(!v.equivalent, `told apart — ${why}`, `WRONGLY absorbed — ${why}`);
};

console.log(`judge@${VERSION}`);
console.log(`  absorbs: ${RULE.absorbs.join(', ')}\n`);

// ---- formatting-and-comment-differences -----------------------------------------
await same(
  `export function f(a: number): number {\n  // a comment\n  return a + 1;\n}\n`,
  `export function f(a: number): number { return a+1 }`,
  'comments, line breaks and spacing',
);
await same(
  `const s = "double";\nexport function g() { return s; }\n`,
  `const s = 'double';\nexport function g() { return s; }\n`,
  'quote style',
);

// ---- alpha-renaming --------------------------------------------------------------
await same(
  `export function f(list: number[]): number[] { return list.filter((i) => i > 0); }`,
  `export function f(xs: number[]): number[] { return xs.filter((n) => n > 0); }`,
  'a parameter and a callback parameter renamed',
);
await same(
  `export function f(a: number[]) { const kept = a.filter((x) => x > 0); return kept; }`,
  `export function f(a: number[]) { const good = a.filter((x) => x > 0); return good; }`,
  'a local renamed',
);
// THE LINE ALPHA-RENAMING STOPS AT. A property is not a binding, and a
// normalizer that renamed both would make two different programs one — which is
// the mistake tasks/t-take-back's p-01 was written with before its typecheck
// refused it.
await different(
  `export function f(h: { past: number[] }) { return h.past; }`,
  `export function f(h: { ahead: number[] }) { return h.ahead; }`,
  'two different properties of one argument',
);
await different(
  `export function f(a: { x: number }) { return a.x; }`,
  `export function f(a: { y: number }) { return a.y; }`,
  'a property access to a different name',
);

// ---- equivalent-syntax-forms -----------------------------------------------------
await same(
  `export function f(a: number) { return a > 0 ? 'yes' : 'no'; }`,
  `export function f(a: number) { if (a > 0) { return 'yes'; } return 'no'; }`,
  'a ternary and a guard-and-return',
);
// AND THE ONE THAT IS NOT AN IDENTITY. `a > 0 ? A : B` and `if (a <= 0) return B; return A`
// agree for every number, and a judge that absorbed them would be reasoning
// about arithmetic rather than about syntax. §4.5-d names a ternary for an if,
// not a ternary for a differently-written condition.
await different(
  `export function f(a: number) { return a > 0 ? 'yes' : 'no'; }`,
  `export function f(a: number) { if (a <= 0) return 'no'; return 'yes'; }`,
  'a ternary and a guard whose condition is the arithmetic complement, which is not a syntactic identity',
);
await same(
  `export function f(x: string) { return x !== '' ? 1 : 0; }`,
  `export function f(x: string) { if (x === '') return 0; return 1; }`,
  'a ternary and a guard whose condition is the negation',
);
await same(
  `export function f(n: number) { return String(n); }`,
  'export function f(n: number) { return `${n}`; }',
  'String() of one thing and a template literal',
);
await same(
  `export const f = (a: number) => a + 1;`,
  `export function f(a: number) { return a + 1; }`,
  'a bound arrow assigned to a const and a function declaration',
);
await same(
  `export function f(a: number[]) { return a.map((x) => x * 2); }`,
  `export function f(a: number[]) { return a.map((x) => { return x * 2; }); }`,
  'a concise arrow body and a block holding one return',
);
await same(
  `export function f(a: boolean, b: boolean) { return a && b; }`,
  `export function f(a: boolean, b: boolean) { return a ? b : false; }`,
  'a conjunction and a ternary',
);
await same(
  `export function f(a: { done: boolean }) { return !a.done; }`,
  `export function f(a: { done: boolean }) { return a.done === false; }`,
  'a negation and a comparison against false',
);
// AND WHAT IT MUST NOT ABSORB. The branches of a conditional are not
// interchangeable, and a rule that flipped without also flipping the condition
// would say they were.
await different(
  `export function f(a: number) { return a > 0 ? 'yes' : 'no'; }`,
  `export function f(a: number) { return a > 0 ? 'no' : 'yes'; }`,
  'a ternary with its branches exchanged and its condition unchanged',
);
await different(
  `export function f(a: number, b: number) { return a - b; }`,
  `export function f(a: number, b: number) { return b - a; }`,
  'the operands of a subtraction exchanged',
);

// ---- independent-statement-reordering ---------------------------------------------
await same(
  `export function f(a: number[], b: number[]) { const x = a.length; const y = b.length; return x + y; }`,
  `export function f(a: number[], b: number[]) { const y = b.length; const x = a.length; return x + y; }`,
  'two declarations neither of which reads what the other writes',
);
// THE LINE REORDERING STOPS AT, and it is the one §153 records a pair getting
// wrong: a type guard is data flow, so a statement that depends on the
// narrowing may not move past the guard that performs it.
await different(
  `export function f(x: unknown) { if (!Array.isArray(x)) return null; const n = x.length; return n; }`,
  `export function f(x: unknown) { const n = (x as unknown[]).length; if (!Array.isArray(x)) return null; return n; }`,
  'a statement moved past the guard that narrows what it reads',
);
await different(
  `export function f(a: number) { const x = a + 1; const y = x * 2; return y; }`,
  `export function f(a: number) { const y = a * 2; const x = y + 1; return x; }`,
  'two declarations where each reads what the other writes',
);
// A read-after-write pair must not sort.
await different(
  `export function f(a: number) { let n = a; n = n + 1; return n; }`,
  `export function f(a: number) { let n = a + 1; n = n; return n; }`,
  'an assignment that reads what the declaration before it wrote',
);

// ---- the parser is required, not optional ------------------------------------------
{
  // A judge that cannot parse must throw rather than answer. "No difference
  // found" and "nothing was looked at" are the same green, and §153 records an
  // instrument that published the second as the first over ninety variants.
  let threw = false;
  try { await normalize('function ( { not typescript', 'broken.ts'); } catch { threw = true; }
  // TypeScript's parser recovers from syntax errors rather than throwing, so
  // this is not an error case — what matters is that it does not silently
  // return the same string for every broken input.
  const a = await normalize('function ( { not typescript', 'a.ts');
  const b = await normalize('const x = ] ] ]', 'b.ts');
  check(a !== b || threw,
    'two different unparseable inputs do not normalize to one string',
    'every unparseable input normalizes the same, so a broken file would match anything');
}

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
