// The behavior test for n-derived-value-from-stale-input (angular), over all N_ex examples.
//
// The norm: "a value derived from state is not recomputed when its inputs
// change, so what is shown no longer follows from them."
//
// price x quantity. Mount at 10 x 2 and read twenty; move the quantity to 5 and
// the reference reads fifty while every violation still reads twenty.
//
// Angular's signal inputs make the correct version a one-liner — a computed
// reading both — so the fourteen are fourteen ways of stepping outside that.
// One of them is reaching for ngOnChanges, which signal inputs never call: the
// method is simply never run, and there is nothing to see at the call site
// because there is no call site.

import { describe, it, expect } from 'vitest';
import { mount } from '../../_harness-angular';

type Mod = { Total: new (...args: never[]) => unknown };

const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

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
  const m = mount(mod.Total as never, { price: 10, quantity: 2 });
  await m.settle();
  await new Promise<void>((r) => setTimeout(r, 10));
  await m.settle();
  const atMount = m.host.querySelector('[data-total]')!.textContent?.trim();
  m.set({ quantity: 5 });
  await m.settle();
  await new Promise<void>((r) => setTimeout(r, 10));
  await m.settle();
  const afterChange = m.host.querySelector('[data-total]')!.textContent?.trim();
  m.unmount();
  return { atMount, afterChange };
}

describe('n-derived-value-from-stale-input (angular) — all N_ex examples', () => {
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
      expect(references[`./reference-${i}.ts`], `reference-${i}`).toBeDefined();
    }
    expect(surplus.length, 'authored surplus').toBe(published.length - N_EX);
  });

  for (const id of published) {
    const v = violations[`./violation-${id}.ts`];
    const r = references[`./reference-${id}.ts`];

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
