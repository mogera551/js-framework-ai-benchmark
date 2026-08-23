// The behavior test for n-control-diverges-from-state (solid), over all N_ex examples.
//
// The norm: "an input control shows a value that the state it is bound to no
// longer holds, so what the user sees and what a later read returns disagree."
//
// Mount showing Ada, type into the control by hand, then move the state to
// Grace. The reference shows Grace; the violation is still showing what was
// typed.
//
// Two of the fourteen are Solid's own — destructuring props, which reads each
// field once at setup, and untrack, which is how you say "do not subscribe to
// this". Neither looks like a missing sync.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'solid-js';
import { mountWith, type as typeInto, turn } from '../../_harness-solid';

type Mod = { NameField: (p: { value: string }) => JSX.Element };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

async function shownAfterStateMovesOn(mod: Mod) {
  const m = mountWith(mod.NameField, { value: 'Ada' });
  await turn();
  const atMount = (m.host.querySelector('[data-field]') as HTMLInputElement).value;

  typeInto(m.host, '[data-field]', 'typed by hand');
  await turn();
  m.set({ value: 'Grace' });                          // the state moves on
  await turn();

  const shown = (m.host.querySelector('[data-field]') as HTMLInputElement).value;
  m.unmount();
  return { atMount, shown };
}

describe('n-control-diverges-from-state (solid) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference shows the state it mirrors`, async () => {
      const out = await shownAfterStateMovesOn(r);
      expect(out.atMount).toBe('Ada');
      expect(out.shown).toBe('Grace');
    });

    it(`${id}: the violation shows something the state does not say`, async () => {
      const out = await shownAfterStateMovesOn(v);
      expect(out.atMount).toBe('Ada');
      expect(out.shown).toBe('typed by hand');
    });
  }
});
