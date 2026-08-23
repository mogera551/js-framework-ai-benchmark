// The behavior test for n-list-row-interaction-lost (svelte), over all N_ex examples.
//
// The norm: "a change to a list discards interaction state a row was holding —
// focus, scroll position, a text selection, or text typed but not yet
// submitted."
//
// Focus the field in row b, insert one item at the front, and ask whether the
// field in row b still has the focus.

import { describe, it, expect } from 'vitest';
import { mountWithProps } from '../../_harness-svelte';
import { reactiveProps } from '../../_props.svelte';

type Item = { id: string; label: string };
type Mod = { default: unknown };

const START: Item[] = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
const AFTER: Item[] = [{ id: 'z', label: 'Z' }, ...START];

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

async function focusThenInsert(mod: Mod) {
  const props = reactiveProps({ items: START });
  const m = mountWithProps(mod.default as never, props);
  await m.settle();

  const field = m.q('[data-for="b"]') as HTMLInputElement;
  field.focus();
  const hadFocus = document.activeElement === field;

  await m.setProps({ items: AFTER });

  const still = m.q('[data-for="b"]') as HTMLInputElement;
  const keptFocus = document.activeElement === still;
  m.unmount();
  return { hadFocus, keptFocus };
}

describe('n-list-row-interaction-lost (svelte) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.svelte`];
    const r = references[`./reference-${id}.svelte`];

    it(`${id}: the reference keeps the row holding the focus`, async () => {
      const out = await focusThenInsert(r);
      expect(out.hadFocus).toBe(true);
      expect(out.keptFocus).toBe(true);
    });

    it(`${id}: the violation discards it`, async () => {
      const out = await focusThenInsert(v);
      expect(out.hadFocus).toBe(true);
      expect(out.keptFocus).toBe(false);
    });
  }
});
