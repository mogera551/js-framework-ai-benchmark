// The behavior test for n-derived-value-from-stale-input, over all N_ex examples.
//
// The norm: "a value computed from others is not recomputed when one of them
// changes, so the interface shows a result that no longer follows from its
// inputs."
//
// Every variant computes price * quantity. Mounted at 10 x 2 it must show 20;
// after quantity moves to 5 the reference shows 50 and the violation is still
// showing 20 — a number that no longer follows from what is on screen.
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'react';
import { mount } from '../../_harness';

type Mod = { Total: (p: { price: number; quantity: number }) => JSX.Element };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

function afterQuantityChanges(mod: Mod) {
  const m = mount(<mod.Total price={10} quantity={2} />);
  const atMount = m.q('[data-total]')!.textContent;
  m.render(<mod.Total price={10} quantity={5} />);
  const afterChange = m.q('[data-total]')!.textContent;
  m.unmount();
  return { atMount, afterChange };
}

describe('n-derived-value-from-stale-input (react) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference follows from its inputs`, () => {
      const out = afterQuantityChanges(r);
      expect(out.atMount).toBe('20');
      expect(out.afterChange).toBe('50');
    });

    it(`${id}: the violation shows a result that no longer follows`, () => {
      const out = afterQuantityChanges(v);
      expect(out.atMount).toBe('20');
      expect(out.afterChange).toBe('20');
    });
  }
});
