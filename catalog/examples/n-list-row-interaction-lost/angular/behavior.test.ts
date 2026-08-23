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

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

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
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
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
