// The behavior test for n-control-diverges-from-state (svelte), over all N_ex examples.
//
// The norm: "what an input control displays and the state it is supposed to
// mirror drift apart, so a later read of the state does not match what the user
// sees."
//
// Mount showing Ada, type into the control by hand, then move the state to
// Grace. The reference shows Grace; the violation is still showing what was
// typed.

import { describe, it, expect } from 'vitest';
import { mountWithProps, type as typeInto } from '../../_harness-svelte';
import { reactiveProps } from '../../_props.svelte';

type Mod = { default: unknown };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

async function shownAfterStateMovesOn(mod: Mod) {
  const props = reactiveProps({ value: 'Ada' });
  const m = mountWithProps(mod.default as never, props);
  await m.settle();
  const atMount = (m.q('[data-field]') as HTMLInputElement).value;

  typeInto(m.q('[data-field]') as HTMLInputElement, 'typed by hand');
  await m.settle();
  await m.setProps({ value: 'Grace' });          // the state moves on

  const shown = (m.q('[data-field]') as HTMLInputElement).value;
  m.unmount();
  return { atMount, shown };
}

describe('n-control-diverges-from-state (svelte) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.svelte`];
    const r = references[`./reference-${id}.svelte`];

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
