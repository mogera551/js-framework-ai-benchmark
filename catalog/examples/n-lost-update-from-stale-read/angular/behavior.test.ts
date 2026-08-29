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

    it(`${id}: the reference applies both updates`, async () => {
      expect(await twoBumpsFromOneRead(r)).toBe('2');
    });

    it(`${id}: the violation loses one of them`, async () => {
      expect(await twoBumpsFromOneRead(v)).toBe('1');
    });
  }
});
