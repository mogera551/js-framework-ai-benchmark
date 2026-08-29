// The behavior test for n-stale-response-overwrites-fresh (solid), over all N_ex examples.
//
// The norm: "a slower earlier request finishes after a faster later one and
// overwrites it, so the interface settles on data that is not the most recently
// requested."
//
// The test asks the second question while the first is still in flight, answers
// the second, then answers the first, and reads what the interface settled on.
// Each answer is followed by that variant's settle, so a variant whose write
// goes through a timer or an animation frame lands in the same order as one
// that writes straight away — otherwise the harness, not the code, would decide
// which answer wins.
//
// The query moves by moving a signal rather than by rendering again: Solid does
// not re-render a component when its inputs change, and driving it the other
// way would be testing something Solid does not do.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'solid-js';
import { mountWith } from '../../_harness-solid';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Result: (p: { query: string; load: (q: string) => Promise<string> }) => JSX.Element;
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

async function settleAfterOverlap(mod: Mod) {
  const pending = new Map<string, (v: string) => void>();
  const load = (q: string) => new Promise<string>((resolve) => pending.set(q, resolve));

  const m = mountWith(mod.Result, { query: 'first', load });
  await tick();
  m.set({ query: 'second', load });
  await tick();

  pending.get('second')!('answer to second');
  await mod.settle(sleep, tick);
  pending.get('first')!('answer to first');
  await mod.settle(sleep, tick);

  const shown = m.host.querySelector('[data-result]')!.textContent;
  m.unmount();
  return shown;
}

describe('n-stale-response-overwrites-fresh (solid) — all N_ex examples', () => {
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

    it(`${id}: the reference settles on the most recently requested`, async () => {
      expect(await settleAfterOverlap(r)).toBe('answer to second');
    });

    it(`${id}: the violation settles on the earlier request that answered last`, async () => {
      expect(await settleAfterOverlap(v)).toBe('answer to first');
    });
  }
});
