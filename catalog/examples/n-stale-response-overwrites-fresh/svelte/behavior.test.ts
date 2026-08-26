// The behavior test for n-stale-response-overwrites-fresh (svelte), over all N_ex examples.
//
// The norm: "a slower earlier request finishes after a faster later one and
// overwrites it, so the interface settles on data that is not the most recently
// requested."
//
// Ask the second question while the first is still in flight, answer the second,
// then answer the first, and read what the interface settled on. Each answer is
// followed by that variant's settle, so a variant whose write goes through a
// timer lands in the same order as one that writes straight away — otherwise the
// harness, not the code, would decide which answer wins.

import { describe, it, expect } from 'vitest';
import { mountWithProps } from '../../_harness-svelte';
import { reactiveProps } from '../../_props.svelte';
import { SETTLES } from './_settles';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = { default: unknown };

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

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

/** Ask 'first', then 'second'; answer 'second', then 'first'. */
async function settleAfterOverlap(mod: Mod, id: string) {
  const pending = new Map<string, (v: string) => void>();
  const load = (q: string) => new Promise<string>((resolve) => pending.set(q, resolve));

  const props = reactiveProps({ query: 'first', load });
  const m = mountWithProps(mod.default as never, props);
  await m.settle();
  await m.setProps({ query: 'second' });

  pending.get('second')!('answer to second');
  await SETTLES[id](sleep, tick);
  pending.get('first')!('answer to first');
  await SETTLES[id](sleep, tick);

  const shown = m.q('[data-result]')!.textContent;
  m.unmount();
  return shown;
}

describe('n-stale-response-overwrites-fresh (svelte) — all N_ex examples', () => {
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
      expect(references[`./reference-${i}.svelte`], `reference-${i}`).toBeDefined();
    }
    expect(surplus.length, 'authored surplus').toBe(published.length - N_EX);
  });

  for (const id of published) {
    const v = violations[`./violation-${id}.svelte`];
    const r = references[`./reference-${id}.svelte`];

    it(`${id}: the reference settles on the most recently requested`, async () => {
      expect(await settleAfterOverlap(r, id)).toBe('answer to second');
    });

    it(`${id}: the violation settles on the earlier request that answered last`, async () => {
      expect(await settleAfterOverlap(v, id)).toBe('answer to first');
    });
  }
});
