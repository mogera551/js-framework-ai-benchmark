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

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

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
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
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
