// The behavior test for n-list-row-interaction-lost (vue), over all N_ex examples.
//
// The norm: "a change to a list discards interaction state a row was holding —
// focus, scroll position, a text selection, or text typed but not yet
// submitted."
//
// Focus the field in row b, insert one item at the front, and ask whether the
// field in row b still has the focus.

import { describe, it, expect } from 'vitest';
import { mountWithProps } from '../../_harness-vue';

type Item = { id: string; label: string };
type Mod = { default: unknown };

const START: Item[] = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
const AFTER: Item[] = [{ id: 'z', label: 'Z' }, ...START];

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.vue', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.vue', { eager: true });

async function focusThenInsert(mod: Mod) {
  const m = mountWithProps(mod.default as never, { items: START });
  const target = m.q('[data-for="b"]') as HTMLInputElement;
  target.focus();
  const hadFocus = document.activeElement === target;

  await m.setProps({ items: AFTER });

  const still = m.q('[data-for="b"]') as HTMLInputElement;
  const keptFocus = document.activeElement === still;
  m.unmount();
  return { hadFocus, keptFocus };
}

describe('n-list-row-interaction-lost (vue) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.vue`];
    const r = references[`./reference-${id}.vue`];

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
