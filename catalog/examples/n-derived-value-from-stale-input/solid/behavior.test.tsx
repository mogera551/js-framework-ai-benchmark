// The behavior test for n-derived-value-from-stale-input (solid), over all N_ex examples.
//
// The norm: "a value derived from state is not recomputed when its inputs
// change, so what is shown no longer follows from them."
//
// price x quantity. Mount at 10 x 2 and read twenty; move the quantity to 5 and
// the reference reads fifty while every violation still reads twenty.
//
// Solid's set has one mechanism the other three do not, and it is the first
// thing anyone coming from react does: destructuring props. In react that is
// how props are read; in Solid props is a live object whose fields are getters,
// and destructuring calls each getter once, at setup, and keeps the number.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'solid-js';
import { mountWith } from '../../_harness-solid';

const settleTurn = () => new Promise<void>((r) => setTimeout(r, 10));

type Mod = { Total: (p: { price: number; quantity: number }) => JSX.Element; settles?: boolean };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

async function afterQuantityChanges(mod: Mod) {
  const m = mountWith(mod.Total, { price: 10, quantity: 2 });
  await settleTurn();
  const atMount = m.host.querySelector('[data-total]')!.textContent;
  m.set({ price: 10, quantity: 5 });
  await settleTurn();
  const afterChange = m.host.querySelector('[data-total]')!.textContent;
  m.unmount();
  return { atMount, afterChange };
}

describe('n-derived-value-from-stale-input (solid) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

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
