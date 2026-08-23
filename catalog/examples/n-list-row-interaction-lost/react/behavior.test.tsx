// The behavior test for n-list-row-interaction-lost, over all N_ex examples.
//
// The norm: "a change to a list discards interaction state a row was holding —
// focus, scroll position, a text selection, or text typed but not yet
// submitted."
//
// Focus the field in row b, insert one item at the front, and ask whether the
// field in row b still has the focus. The reference keeps it; every violation
// throws the row away and takes the focus with it.
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'react';
import { mount } from '../../_harness';

type Item = { id: string; label: string };
type Mod = { List: (p: { items: Item[] }) => JSX.Element };

const START: Item[] = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
const AFTER: Item[] = [{ id: 'z', label: 'Z' }, ...START];

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

function focusThenInsert(mod: Mod) {
  const m = mount(<mod.List items={START} />);
  const target = m.q('[data-for="b"]') as HTMLInputElement;
  target.focus();
  const hadFocus = document.activeElement === target;

  m.render(<mod.List items={AFTER} />);

  const still = m.q('[data-for="b"]') as HTMLInputElement;
  const keptFocus = document.activeElement === still;
  m.unmount();
  return { hadFocus, keptFocus };
}

describe('n-list-row-interaction-lost (react) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference keeps the row holding the focus`, () => {
      const out = focusThenInsert(r);
      expect(out.hadFocus).toBe(true);
      expect(out.keptFocus).toBe(true);
    });

    it(`${id}: the violation discards it`, () => {
      const out = focusThenInsert(v);
      expect(out.hadFocus).toBe(true);
      expect(out.keptFocus).toBe(false);
    });
  }
});
