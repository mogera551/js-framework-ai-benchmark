// The behavior test for n-list-row-interaction-lost (solid), over all N_ex examples.
//
// The norm: "a change to a list discards interaction state a row was holding —
// focus, scroll position, a text selection, or text typed but not yet
// submitted."
//
// Focus the field in row b, insert one item at the front, and ask whether the
// field in row b still has the focus. The reference keeps it; every violation
// throws the row away and takes the focus with it.
//
// Solid has no key prop, so none of react's mechanisms translate. What throws a
// row away here is either iterating by position or something above the row
// forcing a teardown, and both kinds are represented.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'solid-js';
import { mountWith, turn } from '../../_harness-solid';

type Item = { id: string; label: string };
type Mod = { List: (p: { items: Item[] }) => JSX.Element };

const START: Item[] = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
const AFTER: Item[] = [{ id: 'z', label: 'Z' }, ...START];

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

async function focusThenInsert(mod: Mod) {
  const m = mountWith(mod.List, { items: START });
  const target = m.host.querySelector('[data-for="b"]') as HTMLInputElement;
  target.focus();
  const hadFocus = document.activeElement === target;

  m.set({ items: AFTER });
  await turn();

  const still = m.host.querySelector('[data-for="b"]') as HTMLInputElement | null;
  const keptFocus = !!still && document.activeElement === still;
  const rowIsStillThere = !!still;
  m.unmount();
  return { hadFocus, keptFocus, rowIsStillThere };
}

describe('n-list-row-interaction-lost (solid) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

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
