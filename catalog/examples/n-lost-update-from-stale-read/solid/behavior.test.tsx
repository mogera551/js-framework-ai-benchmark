// The behavior test for n-lost-update-from-stale-read (solid), over all N_ex examples.
//
// The norm: "two updates computed from the same earlier read of state are
// applied one after the other, and the second replaces the first rather than
// building on it."
//
// One click, two bumps. The reference reaches two; every violation reaches one.
//
// Worth saying against react: the plain shape there — setCount(count + 1) twice
// — loses an update, because both reads see the value from the render they were
// written in. In Solid the same two lines reach two, because a setter takes
// effect at once and the second read sees the first write. So none of react's
// fourteen translate; what loses an update here is a read that is genuinely
// held on to. The nearest thing to a trap is batch(), where a read answers with
// what was there before the batch — so the obvious way to make two updates land
// together is the way to lose one.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'solid-js';
import { mount, click } from '../../_harness-solid';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Counter: () => JSX.Element;
  settle: (s: typeof sleep, t: typeof tick) => Promise<void>;
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

async function twoBumpsFromOneRead(mod: Mod) {
  const m = mount(mod.Counter);
  await tick();
  click(m.host, '[data-btn]');
  await mod.settle(sleep, tick);
  const shown = m.host.querySelector('[data-btn]')!.textContent;
  m.unmount();
  return shown;
}

describe('n-lost-update-from-stale-read (solid) — all N_ex examples', () => {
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
