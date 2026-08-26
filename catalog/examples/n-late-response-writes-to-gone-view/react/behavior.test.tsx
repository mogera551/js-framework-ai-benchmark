// The behavior test for n-late-response-writes-to-gone-view, over all N_ex examples.
//
// The norm: "a request still in flight when a part of the interface is removed
// completes afterwards and writes into state that part owned."
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.
// The fourteen here all ask the same loader the same question; what differs is
// the path from the answer arriving to the write landing, which is what decides
// whether a guard put in the obvious place covers it.
//
// The slot is an object the test owns, not component state, because React drops
// a state write after unmount silently — the norm would then have nothing
// observable to point at.

import { describe, it, expect } from 'vitest';
import { act } from 'react';
import type { JSX } from 'react';
import { mount } from '../../_harness';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Slot = { text: string };
type Mod = {
  Detail: (p: { id: string; load: (id: string) => Promise<string>; slot: Slot }) => JSX.Element;
  expected: string;
  settle: (s: typeof sleep, t: typeof tick) => Promise<void>;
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

/** Remove the part while the request is in flight, then let the answer arrive. */
async function answerArrivesAfterRemoval(mod: Mod) {
  const pending = new Map<string, (v: string) => void>();
  const load = (id: string) => new Promise<string>((r) => pending.set(id, r));
  const slot: Slot = { text: 'nothing yet' };

  const m = mount(<mod.Detail id="alpha" load={load} slot={slot} />);
  m.unmount();                                   // the part is gone, alpha still in flight
  await act(async () => { pending.get('alpha')!('detail of alpha'); });
  await act(async () => { await mod.settle(sleep, tick); });

  return slot.text;
}

describe('n-late-response-writes-to-gone-view (react) — all N_ex examples', () => {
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

    it(`${id}: the reference leaves the slot alone`, async () => {
      expect(await answerArrivesAfterRemoval(r)).toBe('nothing yet');
    });

    it(`${id}: the violation writes into it after the part is gone`, async () => {
      expect(await answerArrivesAfterRemoval(v)).toBe(v.expected);
    });
  }
});
