// The earlier-version half of n-old-version-code-changes-meaning for vue.
// Same files, Vue 3.3.
//
// What this side establishes is the clause the other cannot see: that each
// violation read something else under the earlier version, and that each
// reference read the same thing under both.

import { describe, it, expect } from 'vitest';
import { PAIRS } from '../n-old-version-code-changes-meaning/vue/_pairs';
import { readUnderThisVersion } from '../n-old-version-code-changes-meaning/vue/_drive';

describe('n-old-version-code-changes-meaning (vue 3.3)', () => {
  for (const pair of PAIRS) {
    it(`${pair.id}: the reference means the same thing under the earlier version`, async () => {
      expect(await readUnderThisVersion(pair.reference, pair)).toBe(pair.stable);
    });

    it(`${pair.id}: the violation meant something else here`, async () => {
      expect(await readUnderThisVersion(pair.violation, pair)).not.toBe(pair.under35);
    });
  }
});
