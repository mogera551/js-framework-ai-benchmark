// n-old-version-code-changes-meaning (angular), read under the CURRENT version.
//
// The norm: "code written against an earlier version of the framework runs
// without error under the current one but behaves differently."
//
// This half establishes the first two clauses — the code runs, and it reads
// what it reads here. The third, that Angular 18 read something else, is only
// visible from the other side and is measured by _ng18/under-18.test.ts against
// these same files. Neither half is the measurement on its own.
//
// This pair holds FIVE examples, not the fourteen §5.2-I asks for, and that is
// measured rather than conceded: _probe/ng18 tries fourteen candidates on both
// sides and nine read identically. check-examples.mjs reports the shortfall.

import { describe, it, expect } from 'vitest';
import { provideZonelessChangeDetection } from '@angular/core';
import { PAIRS, CANDIDATES_TRIED, N_EX_REQUIRED } from './_pairs';
import { readPanel } from './_drive';
import shortfall from './_shortfall.json';
import under18 from '../../_probe/ng18/reading-18.json';
import under20 from '../../_probe/ng18/reading-20.json';

const zoneless = provideZonelessChangeDetection();

describe('n-old-version-code-changes-meaning (angular, current version)', () => {
  it('says how far short of N_ex it is, and how that was established', () => {
    expect(N_EX_REQUIRED).toBe(14);
    expect(CANDIDATES_TRIED).toBe(14);
    expect(PAIRS).toHaveLength(5);
    expect(shortfall.examples).toBe(PAIRS.length);
    expect(shortfall.limit).toMatch(/not a proof/);
  });

  it('can tell the two versions apart, which is what makes the agreement of the other nine mean anything', () => {
    const eighteen = under18 as Record<string, string>;
    const twenty = under20 as Record<string, string>;
    expect(eighteen.C00).toContain('18.x');
    expect(twenty.C00).toContain('20.x');
    expect(eighteen.C00).not.toBe(twenty.C00);
  });

  it('found exactly the five divergences it ships examples for', () => {
    const eighteen = under18 as Record<string, string>;
    const twenty = under20 as Record<string, string>;
    const moved = Object.keys(eighteen).filter((k) => k !== 'C00' && eighteen[k] !== twenty[k]);
    expect(moved).toEqual(['C01', 'C02', 'C03', 'C07', 'C14']);
    expect(moved).toHaveLength(shortfall.candidates_diverging);
  });

  for (const pair of PAIRS) {
    it(`${pair.id}: the reference means the same thing here — ${pair.what}`, async () => {
      expect(await readPanel(pair.reference, zoneless)).toBe(pair.stable);
    }, 30_000);

    it(`${pair.id}: the violation reads something other than what it was written to read`, async () => {
      const shown = await readPanel(pair.violation, zoneless);
      expect(shown).toBe(pair.under20);
      expect(shown).not.toBe(pair.under18);
    }, 30_000);
  }
});
