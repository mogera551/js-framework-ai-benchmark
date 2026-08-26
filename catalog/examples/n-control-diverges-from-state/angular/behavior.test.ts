// The behavior test for n-control-diverges-from-state (angular), over all N_ex examples.
//
// The norm: "an input control shows a value that the state it is bound to no
// longer holds, so what the user sees and what a later read returns disagree."
//
// Mount showing Ada, type into the control by hand, then move the state to
// Grace. The reference shows Grace; the violation is still showing what was
// typed.
//
// Two of the fourteen are Angular's own — untracked, which is how you say "do
// not subscribe to this", and a linkedSignal whose computation reads a field
// rather than the input, so it has a source that never moves. Neither looks
// like a missing sync.

import { describe, it, expect } from 'vitest';
import { mount, type as typeInto } from '../../_harness-angular';

type Mod = { NameField: new (...args: never[]) => unknown };

const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

// §5.2-I: the conformance SAMPLE is "the first N_ex valid examples in the order
// the catalog publishes them", frozen with the catalog (§9-4). It is not the count
// of files present: examples authored beyond it are the SURPLUS the repair route
// promotes from, sized by n_surplus and ordered by example_order, both registered
// in catalog/classification.json. Asserting the file count is N_ex would make the
// surplus unauthorable by the test that has to validate it.
const N_EX = 14;
const idOf = (k: string) => k.slice(k.lastIndexOf('-') + 1, k.lastIndexOf('.'));
const published = Object.keys(violations).sort().map(idOf);   // byte-wise = example_order
const sample = published.slice(0, N_EX);
const surplus = published.slice(N_EX);

async function shownAfterStateMovesOn(mod: Mod) {
  const m = mount(mod.NameField as never, { value: 'Ada' });
  await m.settle();
  await new Promise<void>((r) => setTimeout(r, 10));
  await m.settle();
  const atMount = (m.host.querySelector('[data-field]') as HTMLInputElement).value;

  typeInto(m.host, '[data-field]', 'typed by hand');
  await m.settle();
  m.set({ value: 'Grace' });                          // the state moves on
  await m.settle();
  await new Promise<void>((r) => setTimeout(r, 10));
  await m.settle();

  const shown = (m.host.querySelector('[data-field]') as HTMLInputElement).value;
  m.unmount();
  return { atMount, shown };
}

describe('n-control-diverges-from-state (angular) — all N_ex examples', () => {
  it('the conformance sample is the first N_ex in the published order', () => {
    expect(published.length).toBeGreaterThanOrEqual(N_EX);
    expect(sample).toHaveLength(N_EX);
    expect(Object.keys(references)).toHaveLength(published.length);
  });

  it('every authored example is paired with a reference, surplus included', () => {
    // §5.2-I promotes "the next VALID example" in the published order, so the
    // surplus is validated here beside the sample rather than at the moment the
    // repair route reaches for it and finds out.
    for (const i of published) {
      expect(references[`./reference-${i}.ts`], `reference-${i}`).toBeDefined();
    }
    expect(surplus.length, 'authored surplus').toBe(published.length - N_EX);
  });

  for (const id of published) {
    const v = violations[`./violation-${id}.ts`];
    const r = references[`./reference-${id}.ts`];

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
