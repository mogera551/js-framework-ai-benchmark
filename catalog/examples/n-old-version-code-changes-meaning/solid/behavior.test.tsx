// n-old-version-code-changes-meaning (solid), read under the CURRENT version.
//
// The norm: "code written against an earlier version of the framework runs
// without error under the current one but behaves differently."
//
// This half establishes the first two clauses — the code runs, and it reads
// what it reads here. The third, that Solid 1.5 read something else, is only
// visible from the other side and is measured by _solid15/under-15.test.tsx
// against these same files. Neither half is the measurement on its own.
//
// This pair holds TWO examples, not the fourteen §5.2-I asks for, and that is
// measured rather than conceded: _probe/so15 tries thirty-four candidates on
// both sides of the boundary and thirty-two read identically. Solid has had no
// 2.0 and no dialect change, so unlike svelte there is no compile-time refusal
// to fall back on — the norm is violable here and the catalog is short.
// check-examples.mjs reports the shortfall.

import { describe, it, expect } from 'vitest';
import { PAIRS, CANDIDATES_TRIED, N_EX_REQUIRED } from './_pairs';
import { readPanel } from './_drive';
import shortfall from './_shortfall.json';
import under15 from '../../_probe/so15/reading-15.json';
import under19 from '../../_probe/so15/reading-19.json';

describe('n-old-version-code-changes-meaning (solid, current version)', () => {
  it('says how far short of N_ex it is, and how that was established', () => {
    expect(N_EX_REQUIRED).toBe(14);
    expect(CANDIDATES_TRIED).toBe(34);
    expect(PAIRS).toHaveLength(2);
    expect(shortfall.examples).toBe(PAIRS.length);
    expect(shortfall.candidates_tried).toBe(CANDIDATES_TRIED);
    expect(shortfall.limit).toMatch(/not a proof/);
  });

  it('can tell the two versions apart, which is what makes the agreement of the other thirty-two mean anything', () => {
    const four = under15 as Record<string, string>;
    const nine = under19 as Record<string, string>;
    expect(four.C00).toContain('1.5-era');
    expect(nine.C00).toContain('1.9-era');
    expect(four.C00).not.toBe(nine.C00);
  });

  it('found exactly the two divergences it ships examples for', () => {
    const four = under15 as Record<string, string>;
    const nine = under19 as Record<string, string>;
    const moved = Object.keys(four).filter((k) => k !== 'C00' && four[k] !== nine[k]);
    expect(moved).toEqual(['C17', 'C21']);
    expect(moved).toHaveLength(shortfall.candidates_diverging);
  });

  for (const pair of PAIRS) {
    it(`${pair.id}: the reference means the same thing here`, () => {
      expect(readPanel(pair.reference)).toBe(pair.stable);
    });

    it(`${pair.id}: the violation reads something other than what it was written to read`, () => {
      const shown = readPanel(pair.violation);
      // What a function stringifies to is not the point and is not asserted.
      // That the page no longer shows the name is.
      expect(shown).not.toBe(pair.under15);
      expect(shown.length).toBeGreaterThan(0);
    });
  }
});
