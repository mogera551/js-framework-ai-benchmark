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

const violations = import.meta.glob<Mod>('./violation-*.vue', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.vue', { eager: true });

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
      expect(references[`./reference-${i}.vue`], `reference-${i}`).toBeDefined();
    }
    expect(surplus.length, 'authored surplus').toBe(published.length - N_EX);
  });

  for (const id of published) {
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
