// The behavior test for n-derived-value-from-stale-input (vue), over all N_ex examples.
//
// The norm: "a value computed from others is not recomputed when one of them
// changes, so the interface shows a result that no longer follows from its
// inputs."
//
// Mounted at 10 x 2 it must show 20; after quantity moves to 5 the reference
// shows 50 and the violation is still showing 20. Vue has no dependency list to
// get wrong, so every violation here loses the tracking some other way —
// destructured props, a copied value, a raw view, a shallow ref, a stopped
// scope, a plain object the reactivity never sees.

import { describe, it, expect } from 'vitest';
import { mountWithProps } from '../../_harness-vue';

type Mod = { default: unknown };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.vue', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.vue', { eager: true });

async function afterQuantityChanges(mod: Mod) {
  const m = mountWithProps(mod.default as never, { price: 10, quantity: 2 });
  // A variant that writes its result in onMounted has not reached the DOM yet
  // when mount returns; give the scheduler its tick before reading.
  await m.settle();
  const atMount = m.q('[data-total]')!.textContent;
  await m.setProps({ quantity: 5 });
  const afterChange = m.q('[data-total]')!.textContent;
  m.unmount();
  return { atMount, afterChange };
}

describe('n-derived-value-from-stale-input (vue) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.vue`];
    const r = references[`./reference-${id}.vue`];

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
