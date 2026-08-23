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

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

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
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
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
