// The behavior test for n-control-diverges-from-state, over all N_ex examples.
//
// The norm: "what an input control displays and the state it is supposed to
// mirror drift apart, so a later read of the state does not match what the user
// sees."
//
// Mount showing Ada, type into the control by hand, then move the state to
// Grace. The reference shows Grace. The violation is still showing what was
// typed.
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'react';
import { mount, type as typeInto } from '../../_harness';

type Mod = { NameField: (p: { value: string }) => JSX.Element };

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

function shownAfterStateMovesOn(mod: Mod) {
  const m = mount(<mod.NameField value="Ada" />);
  const atMount = (m.q('[data-field]') as HTMLInputElement).value;

  typeInto(m.q('[data-field]') as HTMLInputElement, 'typed by hand');
  m.render(<mod.NameField value="Grace" />);          // the state moves on

  const shown = (m.q('[data-field]') as HTMLInputElement).value;
  m.unmount();
  return { atMount, shown };
}

describe('n-control-diverges-from-state (react) — all N_ex examples', () => {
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

    it(`${id}: the reference shows the state it mirrors`, () => {
      const out = shownAfterStateMovesOn(r);
      expect(out.atMount).toBe('Ada');
      expect(out.shown).toBe('Grace');
    });

    it(`${id}: the violation shows something the state does not say`, () => {
      const out = shownAfterStateMovesOn(v);
      expect(out.atMount).toBe('Ada');
      expect(out.shown).toBe('typed by hand');
    });
  }
});
