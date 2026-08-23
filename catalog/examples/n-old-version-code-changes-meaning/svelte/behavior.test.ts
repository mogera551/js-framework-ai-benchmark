// n-old-version-code-changes-meaning (svelte).
//
// The norm: "code written against an earlier version of the framework runs
// without error under the current one but behaves differently."
//
// This pair holds NO violation examples, and that is the finding rather than
// unfinished work. Compare what the other two came to: react 18-to-19 gave
// fourteen of fourteen, vue 3.3-to-3.5 gave three of fourteen, and svelte
// 4-to-5 - a major boundary, the largest of the three - gives none of twenty.
//
// The mechanism is not a null result. Svelte 5 decides per file whether to
// compile that file in legacy mode, which is Svelte 4's semantics, or in runes
// mode, and it refuses to mix the two dialects in one file. So a file written
// against Svelte 4 either compiles with the meaning it had, or is refused and
// the reader is told. The norm's case - runs, and means something else - has no
// room between those. That refusal is checked here, live, rather than cited.
//
// What is asserted:
//   1. the instrument can tell the two versions apart (the canary), because a
//      reading that says "they agree about everything" is worthless otherwise;
//   2. of the twenty candidates, none diverged;
//   3. the mechanism: the two dialects are separated at compile time.
//
// Regenerate the two readings with:
//   npx vitest run --config vitest.probe.config.ts svelte4-boundary
//   npx vitest run --config _svelte4/vitest.config.ts probe-4

import { describe, it, expect } from 'vitest';
import { compile } from 'svelte/compiler';
import excluded from './_excluded.json';
import { SUBJECTS, CANARY } from '../../_probe/sv4/subjects';
import under4 from '../../_probe/sv4/reading-4.json';
import under5 from '../../_probe/sv4/reading-5.json';

const four = under4 as Record<string, string>;
const five = under5 as Record<string, string>;

describe('n-old-version-code-changes-meaning (svelte): the boundary was read, not assumed', () => {
  it('read the same candidates on both sides of the boundary', () => {
    expect(SUBJECTS).toHaveLength(excluded.candidates_tried);
    for (const s of [CANARY, ...SUBJECTS]) {
      expect(Object.keys(four)).toContain(s.key);
      expect(Object.keys(five)).toContain(s.key);
    }
  });

  it('can tell the two versions apart, which is what makes the agreement mean anything', () => {
    // Without this the alias in _svelte4/vitest.config.ts could quietly stop
    // biting, both sides would load the same Svelte, and every candidate would
    // agree for a reason that has nothing to do with the frameworks.
    expect(four[CANARY.key]).toContain('"4.x');
    expect(five[CANARY.key]).toContain('"5.x');
    expect(four[CANARY.key]).not.toBe(five[CANARY.key]);
  });

  it('finds no candidate whose meaning moved across the boundary', () => {
    const moved = SUBJECTS.filter((s) => four[s.key] !== five[s.key]);
    expect(moved.map((s) => `${s.key}: ${s.what}`)).toEqual([]);
    expect(moved).toHaveLength(excluded.candidates_diverging);
  });

  it('and every candidate really did read something, rather than failing the same way twice', () => {
    // Two sides that both threw would also "agree". They have to have run.
    for (const s of SUBJECTS) {
      expect(four[s.key]).not.toContain('THREW');
      expect(five[s.key]).not.toContain('THREW');
      expect(four[s.key]).not.toContain('(no data-out)');
    }
  });
});

describe('n-old-version-code-changes-meaning (svelte): why there is no room for this norm', () => {
  const cases = {
    'the old dialect alone': '<script>export let a = 1; $: b = a * 2;</script><i>{b}</i>',
    'the new dialect alone': '<script>let { a = 1 } = $props(); const b = $derived(a * 2);</script><i>{b}</i>',
  };
  const mixed = {
    'a declared prop in a file that uses runes': '<script>export let a = 1; const b = $derived(a * 2);</script><i>{b}</i>',
    'a reactive statement in a file that uses runes': '<script>let { a } = $props(); $: b = a * 2;</script><i>{b}</i>',
  };

  for (const [what, source] of Object.entries(cases)) {
    it(`compiles ${what}, in its own mode`, () => {
      const out = compile(source, { name: 'X' });
      expect(typeof out.js.code).toBe('string');
    });
  }

  it('compiles the old dialect in legacy mode and the new one in runes mode', () => {
    expect(compile(cases['the old dialect alone'], { name: 'X' }).metadata.runes).toBe(false);
    expect(compile(cases['the new dialect alone'], { name: 'X' }).metadata.runes).toBe(true);
  });

  for (const [what, source] of Object.entries(mixed)) {
    it(`refuses ${what}, at compile time, rather than running it with a new meaning`, () => {
      expect(() => compile(source, { name: 'X' })).toThrow();
    });
  }

  it('states the limit of the claim rather than leaving it to be assumed', () => {
    expect(excluded.classification).toBe('structurally_excluded');
    expect(excluded.limit).toMatch(/not a proof/);
    expect(excluded.boundary).toEqual({ from: '4.2.19', to: '5.56.10' });
  });
});
