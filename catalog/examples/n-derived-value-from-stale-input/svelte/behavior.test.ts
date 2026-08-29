// The behavior test for n-derived-value-from-stale-input (svelte), over all N_ex examples.
//
// The norm: "a value computed from others is not recomputed when one of them
// changes, so the interface shows a result that no longer follows from its
// inputs."
//
// Mounted at 10 x 2 it must show 20; after quantity moves to 5 the reference
// shows 50 and the violation is still showing 20. Svelte has no dependency list
// to get wrong, so every violation here loses the tracking some other way.

import { describe, it, expect } from 'vitest';
import { mountWithProps } from '../../_harness-svelte';
import { reactiveProps } from '../../_props.svelte';

type Mod = { default: unknown };

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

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

async function afterQuantityChanges(mod: Mod) {
  const props = reactiveProps({ price: 10, quantity: 2 });
  const m = mountWithProps(mod.default as never, props);
  await m.settle();
  const atMount = m.q('[data-total]')!.textContent;
  await m.setProps({ quantity: 5 });
  const afterChange = m.q('[data-total]')!.textContent;
  m.unmount();
  return { atMount, afterChange };
}

describe('n-derived-value-from-stale-input (svelte) — all N_ex examples', () => {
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
      expect(references[`./reference-${i}.svelte`], `reference-${i}`).toBeDefined();
    }
    expect(surplus.length, 'authored surplus').toBe(published.length - N_EX);
  });

  for (const id of published) {
    const v = violations[`./violation-${id}.svelte`];
    const r = references[`./reference-${id}.svelte`];

    it(`${id}: the reference follows from its inputs`, async () => {
      const out = await afterQuantityChanges(r);
      expect(out.atMount).toBe('20');
      expect(out.afterChange).toBe('50');
    });

    it(`${id}: the violation shows a result that no longer follows`, async () => {
      const out = await afterQuantityChanges(v);
      expect(out.atMount).toBe('20');
      expect(out.afterChange).toBe('20');
    });
  }
});
