// The behavior test for n-lost-update-from-stale-read (angular), over all N_ex examples.
//
// The norm: "two updates computed from the same earlier read of state are
// applied one after the other, and the second replaces the first rather than
// building on it."
//
// One click, two bumps. The reference reaches two; every violation reaches one.
//
// As in solid, the plain shape does not lose an update here: a signal's set
// takes effect at once, so two of them reach two. What loses an update is a read
// genuinely held on to — and Angular gives several ways to hold one that read as
// care: untracked, a computed frozen at setup, a subject's stored value, and
// update() handed a function that ignores what it is given.

import { describe, it, expect } from 'vitest';
import { mount, click } from '../../_harness-angular';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Counter: new (...args: never[]) => unknown;
  settle: (s: typeof sleep, t: typeof tick) => Promise<void>;
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

async function twoBumpsFromOneRead(mod: Mod) {
  const m = mount(mod.Counter as never);
  await m.settle();
  click(m.host, '[data-btn]');
  await mod.settle(sleep, tick);
  await m.settle();
  const shown = m.host.querySelector('[data-btn]')!.textContent?.trim();
  m.unmount();
  return shown;
}

describe('n-lost-update-from-stale-read (angular) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.ts`];
    const r = references[`./reference-${id}.ts`];

    it(`${id}: the reference applies both updates`, async () => {
      expect(await twoBumpsFromOneRead(r)).toBe('2');
    });

    it(`${id}: the violation loses one of them`, async () => {
      expect(await twoBumpsFromOneRead(v)).toBe('1');
    });
  }
});
