// The Angular 18 half of n-old-version-code-changes-meaning.
//
// The same violation and reference files, run against the earlier version. This
// is the half that establishes the norm's third clause: that the code meant
// something else there. Without it, "runs under the current version and behaves
// differently" would be an assertion about a version nobody ran.
import { describe, it, expect } from 'vitest';
import { provideExperimentalZonelessChangeDetection } from '@angular/core';
import { PAIRS } from '../n-old-version-code-changes-meaning/angular/_pairs';
import { readPanel } from '../n-old-version-code-changes-meaning/angular/_drive';

// Angular 18's name for the mode Angular 20 calls provideZonelessChangeDetection.
const zoneless = provideExperimentalZonelessChangeDetection();

describe('n-old-version-code-changes-meaning (angular, under Angular 18)', () => {
  for (const pair of PAIRS) {
    it(`${pair.id}: the reference means the same thing here — ${pair.what}`, async () => {
      expect(await readPanel(pair.reference, zoneless)).toBe(pair.stable);
    }, 30_000);

    it(`${pair.id}: the violation reads what it was written to read`, async () => {
      expect(await readPanel(pair.violation, zoneless)).toBe(pair.under18);
    }, 30_000);
  }
});
