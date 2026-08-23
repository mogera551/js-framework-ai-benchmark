// The behavior test for n-lost-update-from-stale-read, over all N_ex examples.
//
// The norm: "two updates computed from the same earlier read are applied one
// after the other and the second discards the first."
//
// One click asks for two increments. The reference reaches two; the violation
// reaches one, whatever shape its state has — a number, an object, a list, a
// record, a reducer or a ref all report the same loss.
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.

import { describe, it, expect } from 'vitest';
import { act } from 'react';
import type { JSX } from 'react';
import { mount, click } from '../../_harness';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Counter: () => JSX.Element;
  settle: (s: typeof sleep, t: typeof tick) => Promise<void>;
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

/** One click, two intended increments, then read what the count reached. */
async function twoBumpsFromOneRead(mod: Mod) {
  const m = mount(<mod.Counter />);
  click(m.q('[data-btn]')!);
  await act(async () => { await mod.settle(sleep, tick); });
  const shown = m.q('[data-btn]')!.textContent;
  m.unmount();
  return shown;
}

describe('n-lost-update-from-stale-read (react) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference applies both updates`, async () => {
      expect(await twoBumpsFromOneRead(r)).toBe('2');
    });

    it(`${id}: the violation loses one of them`, async () => {
      expect(await twoBumpsFromOneRead(v)).toBe('1');
    });
  }
});
