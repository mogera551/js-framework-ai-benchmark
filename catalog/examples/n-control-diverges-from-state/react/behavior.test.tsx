// The behavior test for n-control-diverges-from-state, over all N_ex examples.
//
// The norm: "what an input control displays and the state it is supposed to
// mirror drift apart, so a later read of the state does not match what the user
// sees."
//
// Mount showing Ada, type into the control by hand, then move the state to
// Grace. The reference shows Grace. The violation is still showing what was
// typed.
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'react';
import { mount, type as typeInto } from '../../_harness';

type Mod = { NameField: (p: { value: string }) => JSX.Element };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

function shownAfterStateMovesOn(mod: Mod) {
  const m = mount(<mod.NameField value="Ada" />);
  const atMount = (m.q('[data-field]') as HTMLInputElement).value;

  typeInto(m.q('[data-field]') as HTMLInputElement, 'typed by hand');
  m.render(<mod.NameField value="Grace" />);          // the state moves on

  const shown = (m.q('[data-field]') as HTMLInputElement).value;
  m.unmount();
  return { atMount, shown };
}

describe('n-control-diverges-from-state (react) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference shows the state it mirrors`, () => {
      const out = shownAfterStateMovesOn(r);
      expect(out.atMount).toBe('Ada');
      expect(out.shown).toBe('Grace');
    });

    it(`${id}: the violation shows something the state does not say`, () => {
      const out = shownAfterStateMovesOn(v);
      expect(out.atMount).toBe('Ada');
      expect(out.shown).toBe('typed by hand');
    });
  }
});
