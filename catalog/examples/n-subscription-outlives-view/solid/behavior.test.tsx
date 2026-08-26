// The behavior test for n-subscription-outlives-view (solid), over all N_ex examples.
//
// The norm: "a subscription or repeating timer started for a part of the
// interface keeps running after that part is gone, so its work continues and
// its memory is retained."
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.
// So the fourteen here are fourteen different mechanisms, and each is checked on
// its own: the violation must keep working after removal and the reference
// beside it must stop.
//
// Eleven of the fourteen are subscription kinds, which are the browser's rather
// than the framework's; what is Solid's is how the stopping is spelled. Three
// are Solid's own — a cleanup returned from createEffect the way react wants it
// and ignored, a createRoot that detaches the work on purpose, and an onCleanup
// registered where no owner is current.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'solid-js';
import { mount } from '../../_harness-solid';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Ticker: (p: { onWork: () => void }) => JSX.Element;
  trigger: (s: typeof sleep, t: typeof tick) => Promise<void>;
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

/** Work done while mounted, and work done after the part is removed. */
async function workAcrossRemoval(mod: Mod) {
  let done = 0;
  const onWork = () => { done += 1; };

  const m = mount(() => mod.Ticker({ onWork }));
  await mod.trigger(sleep, tick);
  const whileMounted = done;

  m.unmount();
  const atRemoval = done;
  await mod.trigger(sleep, tick);

  return { whileMounted, afterRemoval: done - atRemoval };
}

describe('n-subscription-outlives-view (solid) — all N_ex examples', () => {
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

    it(`${id}: the reference stops with the part`, async () => {
      const out = await workAcrossRemoval(r);
      expect(out.whileMounted).toBeGreaterThan(0);
      expect(out.afterRemoval).toBe(0);
    });

    it(`${id}: the violation keeps working after it`, async () => {
      const out = await workAcrossRemoval(v);
      expect(out.whileMounted).toBeGreaterThan(0);
      expect(out.afterRemoval).toBeGreaterThan(0);
    });
  }
});
