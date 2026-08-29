// The Solid 1.5 half of n-old-version-code-changes-meaning.
//
// The same violation and reference files, run against the earlier version. This
// is the half that establishes the norm's third clause: that the code meant
// something else there. Without it, "runs under the current version and behaves
// differently" would be an assertion about a version nobody ran.
import { describe, it, expect } from 'vitest';
import { PAIRS } from '../n-old-version-code-changes-meaning/solid/_pairs';
import { readPanel } from '../n-old-version-code-changes-meaning/solid/_drive';

describe('n-old-version-code-changes-meaning (solid, under Solid 1.5)', () => {
  for (const pair of PAIRS) {
    it(`${pair.id}: the reference means the same thing here`, () => {
      expect(readPanel(pair.reference)).toBe(pair.stable);
    });

    it(`${pair.id}: the violation reads what it was written to read — ${pair.what}`, () => {
      expect(readPanel(pair.violation)).toBe(pair.under15);
    });
  }
});
