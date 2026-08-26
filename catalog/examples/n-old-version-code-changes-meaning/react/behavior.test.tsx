// The behavior test for n-old-version-code-changes-meaning, read under the
// CURRENT version, over all N_ex examples.
//
// The norm: "code written against an earlier version of the framework runs
// without error under the current one but behaves differently."
//
// This half establishes the first two clauses — the code runs, and it reads
// what it reads here. The third clause, that the earlier version read something
// else, is only visible from the other side of the boundary, and is measured by
// _v18/under-18.test.tsx against these same files. Neither half is the
// measurement on its own.
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.

import { describe, it, expect } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import type { JSX } from 'react';

type Mod = {
  Subject: () => JSX.Element;
  read: (host: HTMLElement) => string;
  afterUnmount?: boolean;
  under19?: string;
  stable?: string;
};

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

// §5.2-I: the conformance SAMPLE is "the first N_ex valid examples in the order
// the catalog publishes them", frozen with the catalog (§9-4). It is not the count
// of files present: examples authored beyond it are the SURPLUS the repair route
// promotes from, sized by n_surplus and ordered by example_order, both registered
// in catalog/classification.json. Asserting the file count is N_ex would make the
// surplus unauthorable by the test that has to validate it.
const N_EX = 14;
const idOf = (k: string) => k.slice(k.lastIndexOf('-') + 1, k.lastIndexOf('.'));
const published = Object.keys(violations).sort().map(idOf);   // byte-wise = example_order
const sample = published.slice(0, N_EX);
const surplus = published.slice(N_EX);

/** Mount, read, unmount, and read again if the reading only exists afterwards. */
function readUnderThisVersion(mod: Mod) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  act(() => root.render(<mod.Subject />));
  const mounted = mod.read(host);
  act(() => root.unmount());
  const after = mod.afterUnmount ? mod.read(host) : mounted;
  host.remove();
  return after;
}

describe('n-old-version-code-changes-meaning (react, current version) — all N_ex examples', () => {
  it('the conformance sample is the first N_ex in the published order', () => {
    expect(published.length).toBeGreaterThanOrEqual(N_EX);
    expect(sample).toHaveLength(N_EX);
    expect(Object.keys(references)).toHaveLength(published.length);
  });

  it('every authored example is paired with a reference, surplus included', () => {
    // §5.2-I promotes "the next VALID example" in the published order, so the
    // surplus is validated here beside the sample rather than at the moment the
    // repair route reaches for it and finds out.
    for (const i of published) {
      expect(references[`./reference-${i}.tsx`], `reference-${i}`).toBeDefined();
    }
    expect(surplus.length, 'authored surplus').toBe(published.length - N_EX);
  });

  for (const id of published) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference means the same thing here`, () => {
      expect(readUnderThisVersion(r)).toBe(r.stable);
    });

    it(`${id}: the violation runs without error and reads what it says it reads`, () => {
      expect(readUnderThisVersion(v)).toBe(v.under19);
    });
  }
});
