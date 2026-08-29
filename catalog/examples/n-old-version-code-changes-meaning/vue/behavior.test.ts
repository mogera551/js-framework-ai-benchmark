// n-old-version-code-changes-meaning (vue), read under the CURRENT version.
//
// The norm: "code written against an earlier version of the framework runs
// without error under the current one but behaves differently."
//
// This half establishes the first two clauses — the code runs, and it reads
// what it reads here. The third, that Vue 3.3 read something else, is only
// visible from the other side and is measured by _vue33/under-33.test.ts
// against these same files. Neither half is the measurement on its own.
//
// This pair holds THREE examples, not the fourteen §5.2-I asks for, and that is
// measured rather than conceded: _probe/vue-subjects.ts tries fourteen
// candidates on both sides of the boundary and eleven read identically. Vue's
// minor releases changed the meaning of existing code far less than React's
// 18-to-19 major did. check-examples.mjs reports the shortfall.

import { describe, it, expect } from 'vitest';
import { PAIRS, CANDIDATES_TRIED, N_EX_REQUIRED } from './_pairs';
import { readUnderThisVersion } from './_drive';

describe('n-old-version-code-changes-meaning (vue, current version)', () => {
  it('says how far short of N_ex it is, and how that was established', () => {
    expect(N_EX_REQUIRED).toBe(14);
    expect(CANDIDATES_TRIED).toBe(14);
    expect(PAIRS).toHaveLength(3);
  });

  for (const pair of PAIRS) {
    it(`${pair.id}: the reference means the same thing here`, async () => {
      expect(await readUnderThisVersion(pair.reference, pair)).toBe(pair.stable);
    });

    it(`${pair.id}: the violation runs without error and reads what it says it reads`, async () => {
      expect(await readUnderThisVersion(pair.violation, pair)).toBe(pair.under35);
    });
  }
});
