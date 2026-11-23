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

import { normalize, judge, VERSION, RULE, THRESHOLDS, branch, versionOf } from './judge.mjs';

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran++;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures++; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

// `ext` is the extension both sides are judged under: a .tsx file is parsed as
// TSX, and markup handed to the judge as .ts is a type assertion, not a tag.
const names = (ext) => (ext ? { candidate: `candidate.${ext}`, reference: `reference.${ext}` } : {});
const same = async (a, b, why, ext) => {
  const v = await judge(a, b, names(ext));
  check(v.equivalent, `absorbed — ${why}`, `NOT absorbed — ${why}`);
};
const different = async (a, b, why, ext) => {
  const v = await judge(a, b, names(ext));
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

// ---- what the D arm's model output found (audit §245) ----------------------------
//
// The first model output the judge read — p27, 200 Generation runs — carried two
// transformations inside the declared classes that no pair had ever made: state
// held in a pattern over a call, renamed, and statements left to the line break.
// Each came back NOT EQUIVALENT. These are the controls for both, and beside each
// the difference the fix must still see.
await same(
  `import { useState } from 'react';\nexport function Board() {\n  const [tallies, setTallies] = useState<number[]>([]);\n  return <button onClick={() => setTallies((was) => [...was, 1])}>{tallies.length}</button>;\n}`,
  `import { useState } from 'react';\nexport function Board() {\n  const [list, setList] = useState<number[]>([]);\n  return <button onClick={() => setList((l) => [...l, 1])}>{list.length}</button>;\n}`,
  'state held in a pattern over a call, renamed (React useState)',
  'tsx',
);
await different(
  `import { useState } from 'react';\nexport function Board() {\n  const [tallies, setTallies] = useState<number[]>([]);\n  return <button onClick={() => setTallies((was) => [...was, 1])}>{tallies.length}</button>;\n}`,
  `import { useState } from 'react';\nexport function Board() {\n  const [tallies, setTallies] = useState<number[]>([]);\n  return <button type="button" onClick={() => setTallies((was) => [...was, 1])}>{tallies.length}</button>;\n}`,
  'the same component with `type="button"` added — an attribute is DOM, not a name (the difference all 80 React and Solid p27 runs still carry)',
  'tsx',
);
await same(
  `import { createSignal } from 'solid-js';\nexport function C() {\n  const [a, setA] = createSignal(0);\n  const [b, setB] = createSignal(0);\n  return () => setA(a() + b()) && setB(0);\n}`,
  `import { createSignal } from 'solid-js';\nexport function C() {\n  const [x, setX] = createSignal(0);\n  const [y, setY] = createSignal(0);\n  return () => setX(x() + y()) && setY(0);\n}`,
  'two patterns over the same call, both renamed (Solid createSignal) — the counter after the digest keeps them apart',
);
await same(
  `export function f(g: () => { a: number }) { const { a } = g(); return a + 1; }`,
  `export function f(g: () => { a: number }) { const { a: n } = g(); return n + 1; }`,
  'an object pattern over a call: the shorthand and the renamed key',
);
await same(
  `export function f(m: Map<string, number>) { return [...m].map(([k, v]) => k + v); }`,
  `export function f(m: Map<string, number>) { return [...m].map(([key, value]) => key + value); }`,
  'a pattern in a parameter, renamed',
);
await same(
  `const [first, rest] = split();\nexport function f() { return first + rest; }`,
  `const [head, tail] = split();\nexport function f() { return head + tail; }`,
  'a pattern at the top level, not exported, renamed',
);
await different(
  `export function f(g: () => number[]) { const [a, b] = g(); return a - b; }`,
  `export function f(g: () => number[]) { const [a, b] = g(); return b - a; }`,
  'the same pattern, the slots used the other way round',
);
await different(
  `export function f(g: () => number[]) { const [a, b] = g(); return a; }`,
  `export function f(g: () => number[]) { const [b, a] = g(); return a; }`,
  'the same names bound to the other slots — a name is its slot, not its spelling',
);
await different(
  `export function f(g: () => { x: number; y: number }) { const { x: a } = g(); return a; }`,
  `export function f(g: () => { x: number; y: number }) { const { y: a } = g(); return a; }`,
  'an object pattern binding the same name from a different key',
);
await different(
  `export const [a, b] = split();`,
  `export const [x, y] = split();`,
  'an EXPORTED pattern keeps its names, as an exported binding does',
);
await same(
  `import { a } from './a';\nconst b = a + 1;\nexport function f() { return b; }\n`,
  `import { a } from './a'\nconst b = a + 1\nexport function f() { return b }\n`,
  'statements ended by the line break rather than by `;`',
);
await same(
  `export class K {\n  n = 0;\n  m() { this.n += 1; }\n}`,
  `export class K {\n  n = 0\n  m() { this.n += 1 }\n}`,
  'a class property ended by the line break',
);
await different(
  `export function f(n: number) { for (let i = 0; i < n;) { return i; } }`,
  `export function f(n: number) { for (let i = 0; ; i < n) { return i; } }`,
  "a `for (;;)` header's semicolons are slots, not endings — the same expression in the test slot and the update slot",
);
await different(
  `const a = 1;\nconst b = g\n(a)\nexport function f() { return b; }`,
  `const a = 1;\nconst b = g;\n(a)\nexport function f() { return b; }`,
  'the line break the parser does NOT read as an ending — `g\\n(a)` is a call — stays a different program',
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

// ---- alpha-renaming AT THE TOP LEVEL, and the line it stops at -------------------
//
// A top-level binding a module does not export is internal: nothing outside can
// name it, so renaming it and every use is an alpha-renaming like any other, and
// tasks/t-note-list's p-01 is exactly that — a component whose <script setup>
// calls a handler `flip` where the reference calls it `remove`. Until the top
// level was renamed, decl(flip=…) and decl(remove=…) differed by their names
// alone and the pair came back different on every framework that has a script
// block.
//
// AN EXPORTED NAME IS THE LINE. It is what an importer writes, so renaming it is
// not a transformation of this file — it is a change to the module's interface,
// and a judge that absorbed it would call two modules one that no importer can
// substitute. The second check is the one that would fire if that line moved.
await same(
  `const flip = (x: number) => x + 1;\nconst out = flip(2);\n`,
  `const bump = (x: number) => x + 1;\nconst out = bump(2);\n`,
  'an internal top-level binding renamed, with its use',
);
await different(
  `export const flip = (x: number) => x + 1;\n`,
  `export const bump = (x: number) => x + 1;\n`,
  'an EXPORTED top-level name renamed — the module interface, not an alpha-renaming',
);
await different(
  `const flip = (x: number) => x + 1;\nconst out = flip(2);\n`,
  `const bump = (x: number) => x + 2;\nconst out = bump(2);\n`,
  'a renamed top-level binding whose body also changed',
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

// ---- formatting, IN THE MARKUP HALF ---------------------------------------------
//
// A component's template is not a program, so none of the rules above reach it.
// Reflowing a tag across lines is formatting all the same, and tasks/t-note-list's
// p-08 is exactly that. The line the rule stops at is a space WITHOUT a newline:
// the one between two inline elements is content, and a normalizer that ate it
// would call two different renderings one.
await same(
  `<template>\n  <button data-x @click="f">Go</button>\n</template>\n`,
  `<template>\n  <button\n    data-x\n    @click="f"\n  >\n    Go\n  </button>\n</template>\n`,
  'a tag reflowed across lines, and its text moved onto its own line',
);
await different(
  `<template><b>a</b> <i>b</i></template>\n`,
  `<template><b>a</b><i>b</i></template>\n`,
  'a space between two inline elements — content, not formatting',
);

// ---- the reordering rule, in a CLASS BODY ---------------------------------------
//
// Angular holds a component's state in class properties, so "two pieces of state
// declared in the other order" is a class-member reordering there and a statement
// reordering everywhere else. The three checks are the rule, its def-use side,
// and the barrier: a property whose initializer reads the member before it must
// not move past it, and a method must not sort with a property, because
// properties run in order and methods do not run at all.
await same(
  `class C {\n  a = 1;\n  b = 2;\n}\n`,
  `class C {\n  b = 2;\n  a = 1;\n}\n`,
  'two class properties neither of which reads the other',
);
await different(
  `class C {\n  a = 1;\n  b = this.a + 1;\n}\n`,
  `class C {\n  b = this.a + 1;\n  a = 1;\n}\n`,
  'a class property whose initializer reads the one before it',
);
await different(
  `class C {\n  a = 1;\n  m() { return 2; }\n}\n`,
  `class C {\n  a = 2;\n  m() { return 1; }\n}\n`,
  'a class where the property and the method both changed',
);

// A CLASS IS MORE THAN ITS MEMBERS. The first class rule rendered the member
// list and dropped everything around it, so a class kept its meaning in the
// judge's eyes however its decorator changed — and an Angular component holds
// its entire template in @Component({ template: `...` }). The pool caught this,
// on a side that had been at zero for five rounds; these three are so that the
// self-test catches it next time.
await different(
  `@Component({ template: '<span>{{ item.label }}</span>' })\nclass C { a = 1; }\n`,
  `@Component({ template: '<span>{{ item.id }}</span>' })\nclass C { a = 1; }\n`,
  "a class whose decorator's template differs",
);
await different(
  `class C { a = 1; }\n`,
  `class D { a = 1; }\n`,
  'two classes with different names',
);
await different(
  `class C extends A { a = 1; }\n`,
  `class C extends B { a = 1; }\n`,
  'two classes extending different bases',
);

// ---- the two reorderings a barrier used to stop -----------------------------------
//
// A DECLARATION WITH NO INITIALIZER evaluates nothing, so it crosses a guard the
// def-use rule would stop it at — provided the guard does not mention the name it
// binds. TWO GUARDS ON THE SAME SUBJECT against different literals cannot both
// fire, so whichever is written first, the same one runs. Both are
// independent-statement-reordering; both were barriers because the rule asked
// only what a statement reads and writes, and a barrier reports neither.
//
// The three that follow each are the line. A guard that DOES mention the name
// keeps the declaration where it is; a chain with a REPEATED literal is a chain
// where order decides the answer; and two guards on different subjects are not
// known to be exclusive at all.
await same(
  `function f(raw: string | null) {\n  if (raw === null) return [];\n  let held: unknown;\n  held = JSON.parse(raw);\n  return held;\n}\n`,
  `function f(raw: string | null) {\n  let held: unknown;\n  if (raw === null) return [];\n  held = JSON.parse(raw);\n  return held;\n}\n`,
  'an uninitialized declaration crossing a guard that does not mention it',
);
await different(
  `function f(held: unknown) {\n  if (held === null) return [];\n  let x: unknown;\n  x = held;\n  return x;\n}\n`,
  `function f(held: unknown) {\n  let x: unknown;\n  if (x === null) return [];\n  x = held;\n  return x;\n}\n`,
  'a guard that mentions the name the declaration binds',
);
await same(
  `function f(k: string, l: number[]) {\n  if (k === 'in') return l;\n  if (k === 'out') return [];\n  return l;\n}\n`,
  `function f(k: string, l: number[]) {\n  if (k === 'out') return [];\n  if (k === 'in') return l;\n  return l;\n}\n`,
  'two guards on one subject against different literals, exchanged',
);
await different(
  `function f(k: string, l: number[]) {\n  if (k === 'in') return l;\n  if (k === 'in') return [];\n  return l;\n}\n`,
  `function f(k: string, l: number[]) {\n  if (k === 'in') return [];\n  if (k === 'in') return l;\n  return l;\n}\n`,
  'two guards against the SAME literal — order decides the answer',
);
await different(
  `function f(k: string, m: string, l: number[]) {\n  if (k === 'in') return l;\n  if (m === 'out') return [];\n  return l;\n}\n`,
  `function f(k: string, m: string, l: number[]) {\n  if (m === 'out') return [];\n  if (k === 'in') return l;\n  return l;\n}\n`,
  'two guards on DIFFERENT subjects — not known to be exclusive',
);

// ---- §5.2-D's branch, and the reason it is a rule here --------------------------
//
// tools/check-judge.mjs printed this verdict as a SENTENCE for one revision:
// "The false-negative limit CLEARS theta_D on both estimators" was true when it
// was written, and false one commit later after the pair set was repaired and
// the rate went from 32/402 to 5/402. Nothing caught it, because that file has
// no self-test and this one tests the normalizer.
//
// The rule moved into judge.mjs so a control could be pointed at it. The four
// checks are the two sides of each threshold: a limit above demotes, a limit at
// or below does not, and the boundary belongs to the side that does NOT demote,
// because §5.2-D fires only where a threshold is established as exceeded.
{
  const at = (fn, fp) => branch(fn, fp).branch;
  check(at(0.0061, 0) === 'scored',
    'a false-negative limit inside theta_D leaves D scored',
    `0.61% against theta_D 5% gave ${at(0.0061, 0)}`);
  check(at(0.0601, 0) === 'instrument',
    'a false-negative limit above theta_D takes D to the instrument branch',
    `6.01% against theta_D 5% gave ${at(0.0601, 0)}`);
  check(at(0, 0.03) === 'instrument',
    'a false-POSITIVE limit above theta prime_D demotes on its own',
    `3% against theta prime_D 2% gave ${at(0, 0.03)}`);
  check(at(THRESHOLDS.theta_D, THRESHOLDS.theta_prime_D) === 'scored',
    'a limit exactly AT its threshold does not demote — §5.2-D fires where a threshold is established as exceeded',
    'a limit at the threshold demoted, which reads a tie as a failure');
}

// ---- types are not meaning (RULE.types) -----------------------------------------------
//
// The position is stated in RULE.types and its ground in RULE._types_why. The
// controls are the two sides of it: erased syntax is absorbed, and syntax that
// RUNS — a parameter property, an enum, a conversion, an optional chain — is
// not. The negative side is what found the property-access rule printing every
// access with a dot: `x!.y` against `x?.y` had differed on the `!` for as long
// as the `!` was content, and the moment it was erased the pair came back one.
await same(
  `export function f(a: number[]) { const x: number = a[0] as number; return x; }`,
  `export function f(a: number[]) { const x = a[0]; return x; }`,
  'a type annotation and an as-assertion',
);
await same(
  `export function f(x: { y?: number }) { return x.y!; }`,
  `export function f(x: { y?: number }) { return x.y; }`,
  'a non-null assertion',
);
await same(
  `export const c = { kind: 'a' } satisfies { kind: string };`,
  `export const c = { kind: 'a' };`,
  'a satisfies clause',
);
await same(
  `export const s = new Map<string, number>();\nexport const r = ref<number>(0);`,
  `export const s = new Map();\nexport const r = ref(0);`,
  'type arguments on a call and on a new',
);
await same(
  `import type { A } from './a';\nimport { type B, b } from './b';\nexport interface I { x: number }\nexport type T = I;\nexport const f = (i: I): T => b(i);`,
  `import { b } from './b';\nexport const f = (i) => b(i);`,
  'type-only imports, an inline type specifier, an interface and a type alias',
);
await same(
  `export class C implements I { private n = 0; readonly m: number = 1; protected go(): void {} }`,
  `export class C { n = 0; m = 1; go() {} }`,
  'an implements clause and the modifiers on class members',
);
await same(
  `declare function g(x: number): number;\nexport const r = g(1);`,
  `export const r = g(1);`,
  'a declare — the top-level renaming loop once named it on one side and left it free on the other',
);
await different(
  `export function f(x: unknown) { return x as number; }`,
  `export function f(x: unknown) { return Number(x); }`,
  'an assertion against a conversion, which runs',
);
await different(
  `export class C { constructor(private x: number) {} }`,
  `export class C { constructor(x: number) {} }`,
  'a parameter property against a parameter — the modifier emits an assignment',
);
await different(
  `export enum E { A, B }\nexport const x = E.A;`,
  `export const x = 0;`,
  'an enum, which runs',
);
await different(
  `export function f(x?: { y: number }) { return x!.y; }`,
  `export function f(x?: { y: number }) { return x?.y; }`,
  'a non-null assertion against an optional chain — the chain runs',
);
await different(
  `export function f(a: string[]) { return a?.[0]; }`,
  `export function f(a: string[]) { return a[0]; }`,
  'an optional element access against a plain one',
);

// ---- a .tsx file is parsed as TSX ---------------------------------------------------
//
// Read as TypeScript, `<li>` is an assertion to the type li, and RULE.types
// would erase the tag with the type. The parse is chosen by the file name the
// caller gives, which tools/check-judge.mjs gives as the path on disk.
{
  const tsx = { candidate: 'a.tsx', reference: 'b.tsx' };
  const v1 = await judge(
    `export const v = <div className="a">\n  hello\n  world\n</div>;`,
    `export const v = <div className="a">hello world</div>;`, tsx);
  check(v1.equivalent, 'absorbed — JSX text across lines is trimmed and joined', 'NOT absorbed — a line break inside JSX text');
  const v2 = await judge(`export const v = <div>a</div>;`, `export const v = <span>a</span>;`, tsx);
  check(!v2.equivalent, 'told apart — two JSX tags, which the TypeScript parse would have handed to RULE.types as types', 'WRONGLY absorbed — a tag name went with the types');
  const v3 = await judge(`export const v = <b> hi </b>;`, `export const v = <b>hi</b>;`, tsx);
  check(!v3.equivalent, 'told apart — spaces inside one-line JSX text are content', 'WRONGLY absorbed — one-line JSX text was trimmed');
  const v4 = await judge(`export const v = <ul>{/* rows */}<li>a</li></ul>;`, `export const v = <ul><li>a</li></ul>;`, tsx);
  check(v4.equivalent, 'absorbed — a comment-only JSX expression', 'NOT absorbed — a JSX comment');
}

// ---- a binding pattern is the accesses it stands for --------------------------------
//
// Expanded on the source before anything else runs (see expandDestructuring),
// so the locals' digest names see the accesses and never the pattern. The
// negative side is what the rule refuses: a wrong index is not the pattern, a
// default is not an access, a call would run twice, an object rest omits.
await same(
  `export function f(a: number[]) { const [h, ...t] = a; return [h, t]; }`,
  `export function f(a: number[]) { const h = a[0]; const t = a.slice(1); return [h, t]; }`,
  'an array pattern with a rest, against an index and a slice',
);
await same(
  `export function f(h: { ahead: B[] }) { const [next, ...ahead] = h.ahead as [B, ...B[]]; return { now: next, ahead }; }`,
  `export function f(h: { ahead: B[] }) { const next = h.ahead[0] as B; const ahead = h.ahead.slice(1); return { now: next, ahead }; }`,
  'tasks/t-take-back p-06 — the pattern under an assertion, the assertion on the element on the other side',
);
await same(
  `export function f(p: { x: number; y: number }) { const { x, y: z } = p; return x + z; }`,
  `export function f(p: { x: number; y: number }) { const x = p.x; const z = p.y; return x + z; }`,
  'an object pattern with a rename, against two property accesses',
);
await same(
  `export function f(a: number[]) { const [, b] = a; return b; }`,
  `export function f(a: number[]) { const b = a[1]; return b; }`,
  'a hole in an array pattern',
);
await different(
  `export function f(p: number[]) { const [a, b] = p; return a + b; }`,
  `export function f(p: number[]) { const a = p[0]; const b = p[2]; return a + b; }`,
  'a pattern against the WRONG index',
);
await different(
  `export function f(p: number[]) { const [a = 1] = p; return a; }`,
  `export function f(p: number[]) { const a = p[0]; return a; }`,
  'a default, which changes what an undefined slot means',
);
await different(
  `export function f(g: () => number[]) { const [a, b] = g(); return a + b; }`,
  `export function f(g: () => number[]) { const a = g()[0]; const b = g()[1]; return a + b; }`,
  'a pattern over a CALL — expanding it would call twice',
);
await different(
  `export function f(p: { a: number; b: number }) { const { a, ...rest } = p; return rest; }`,
  `export function f(p: { a: number; b: number }) { const a = p.a; const rest = p; return rest; }`,
  'an object rest, which is an omission and not an access',
);

// ---- the version moves with the code and not with the comments ----------------------
//
// §158 records a behaviour change that left VERSION where it was, because
// VERSION digested the rule texts alone. It digests the code too now, as a
// token stream: the three controls are the two things that must NOT move it
// and the one thing that must.
{
  const code = `export function f(a) {\n  return a + 1; // one more\n}\n/** doc */\nexport const g = (b) => f(b);\n`;
  const commented = `// a leading comment\nexport function f(a) {\n  /* inside */ return a + 1; // more\n}\n/** a different doc */\nexport const g = (b) => f(b);\n`;
  // The first form of this sample dropped the semicolon after `a + 1`, and the
  // control failed: a semicolon is a token, and the version was right to move.
  const reflowed = `export function f(a){return a+1;}\nexport const g=(b)=>f(b);\n`;
  const changed = `export function f(a) {\n  return a + 2; // one more\n}\n/** doc */\nexport const g = (b) => f(b);\n`;
  check(versionOf(RULE, code) === versionOf(RULE, commented),
    'a comment or a JSDoc block does not move the version',
    'a comment moved the version, so every annotation edit would rename the judge');
  check(versionOf(RULE, code) === versionOf(RULE, reflowed),
    'layout does not move the version',
    'a line break or an indentation moved the version');
  check(versionOf(RULE, code) !== versionOf(RULE, changed),
    'a token does move the version — `a + 1` against `a + 2`',
    'a code change left the version where it was, which is the state §158 records');
}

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
