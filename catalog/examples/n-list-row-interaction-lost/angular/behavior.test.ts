// The behavior test for n-list-row-interaction-lost (angular), over all N_ex examples.
//
// The norm: "a change to a list discards interaction state a row was holding —
// focus, scroll position, a text selection, or text typed but not yet
// submitted."
//
// Focus the field in row b, insert one item at the front, and ask whether the
// field in row b still has the focus. The reference keeps it; every violation
// throws the row away and takes the focus with it.
//
// What throws a row away here is either a track expression that names the
// position, or something above the row that forces the subtree to be built
// again. Both kinds are represented.

import { describe, it, expect } from 'vitest';
import { mount } from '../../_harness-angular';

type Item = { id: string; label: string };
type Mod = { List: new (...args: never[]) => unknown };

const START: Item[] = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
const AFTER: Item[] = [{ id: 'z', label: 'Z' }, ...START];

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

async function focusThenInsert(mod: Mod) {
  const m = mount(mod.List as never, { items: START });
  await m.settle();
  const target = m.host.querySelector('[data-for="b"]') as HTMLInputElement;
  target.focus();
  const hadFocus = document.activeElement === target;

  m.set({ items: AFTER });
  await m.settle();

  const still = m.host.querySelector('[data-for="b"]') as HTMLInputElement | null;
  const keptFocus = !!still && document.activeElement === still;
  const rowIsStillThere = !!still;
  m.unmount();
  return { hadFocus, keptFocus, rowIsStillThere };
}

describe('n-list-row-interaction-lost (angular) — all N_ex examples', () => {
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

    it(`${id}: the reference keeps the row holding the focus`, async () => {
      const out = await focusThenInsert(r);
      expect(out.hadFocus).toBe(true);
      expect(out.keptFocus).toBe(true);
    });

    it(`${id}: the violation discards it`, async () => {
      const out = await focusThenInsert(v);
      expect(out.hadFocus).toBe(true);
      // The row is still on the page — this norm is about the interaction being
      // lost, not the row. A variant that dropped the row would be showing
      // something else.
      expect(out.rowIsStillThere).toBe(true);
      expect(out.keptFocus).toBe(false);
    });
  }
});
