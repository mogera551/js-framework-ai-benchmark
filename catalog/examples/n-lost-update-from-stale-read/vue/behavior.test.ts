// The behavior test for n-lost-update-from-stale-read (vue), over all N_ex examples.
//
// The norm: "two updates computed from the same earlier read are applied one
// after the other and the second discards the first."
//
// One click asks for two increments. The reference reaches two; the violation
// reaches one. Worth noting against the react set: there the natural code is
// the violation, because the value is captured for the render. Here the natural
// code is the reference, because a ref is read at the moment it is written —
// every violation below has to take a copy first, and three of the ways of
// doing that are Vue's own (destructuring a reactive object, holding a toRaw
// snapshot, replacing a shallowRef wholesale).

import { describe, it, expect } from 'vitest';
import { mount, click } from '../../_harness-vue';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  default: unknown;
  settle: (s: typeof sleep, t: typeof tick) => Promise<void>;
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.vue', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.vue', { eager: true });

/** One click, two intended increments, then read what the count reached. */
async function twoBumpsFromOneRead(mod: Mod) {
  const m = mount(mod.default as never);
  click(m.q('[data-btn]')!);
  await mod.settle(sleep, tick);
  const shown = m.q('[data-btn]')!.textContent;
  m.unmount();
  return shown;
}

describe('n-lost-update-from-stale-read (vue) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.vue`];
    const r = references[`./reference-${id}.vue`];

    it(`${id}: the reference applies both updates`, async () => {
      expect(await twoBumpsFromOneRead(r)).toBe('2');
    });

    it(`${id}: the violation loses one of them`, async () => {
      expect(await twoBumpsFromOneRead(v)).toBe('1');
    });
  }
});
