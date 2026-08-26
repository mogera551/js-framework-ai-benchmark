// The behavior test for n-global-listener-accumulates, over all N_ex examples.
//
// The norm: "a listener registered on something outside the view is not removed
// with the view, so repeatedly showing and hiding it accumulates handlers and
// multiplies the response to one event."
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.
// So the fourteen here are fourteen different registries a handler can pile up
// in, and each is checked on its own.
//
// The violations do leave handlers behind — that is the point of the norm — and
// several of them register against the same window. That is safe here because
// every leftover handler calls the onSignal closure of the test that mounted
// it, not the one running now: a stale handler advances a counter nobody reads.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'react';
import { mount } from '../../_harness';

const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Watcher: (p: { onSignal: () => void }) => JSX.Element;
  fire: (t: typeof tick) => Promise<void>;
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

/** Answers to one event after the view has been shown, hidden and shown again. */
async function answersAfterTwoVisits(mod: Mod) {
  let answers = 0;
  const onSignal = () => { answers += 1; };

  const first = mount(<mod.Watcher onSignal={onSignal} />);
  first.unmount();
  const second = mount(<mod.Watcher onSignal={onSignal} />);

  await mod.fire(tick);
  const duringSecondVisit = answers;

  second.unmount();
  await mod.fire(tick);

  return { duringSecondVisit, afterAllGone: answers - duringSecondVisit };
}

describe('n-global-listener-accumulates (react) — all N_ex examples', () => {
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

    it(`${id}: the reference answers one event once, and nothing once it is gone`, async () => {
      const out = await answersAfterTwoVisits(r);
      expect(out.duringSecondVisit).toBe(1);
      expect(out.afterAllGone).toBe(0);
    });

    it(`${id}: the violation answers the same event more than once`, async () => {
      const out = await answersAfterTwoVisits(v);
      expect(out.duringSecondVisit).toBeGreaterThan(1);
    });
  }
});
