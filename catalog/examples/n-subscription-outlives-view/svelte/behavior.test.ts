// The behavior test for n-subscription-outlives-view (svelte), over all N_ex examples.
//
// The norm: "a subscription or repeating timer started for a part of the
// interface keeps running after that part is gone, so its work continues and
// its memory is retained."
//
// Twelve of the fourteen mechanisms are the browser's and match the react and
// vue sets; two are Svelte's own — a rune module that hands back no teardown,
// and an $effect.root, which exists precisely so that effects can outlive the
// component and therefore has to be stopped by hand.

import { describe, it, expect } from 'vitest';
import { mount } from '../../_harness-svelte';
import { TRIGGERS } from './_triggers';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = { default: unknown };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

/** Work done while mounted, and work done after the part is removed. */
async function workAcrossRemoval(mod: Mod, id: string) {
  let done = 0;
  const m = mount(mod.default as never, { onWork: () => { done += 1; } });
  await m.settle();

  await TRIGGERS[id](sleep, tick);
  const whileMounted = done;

  m.unmount();
  const atRemoval = done;
  await TRIGGERS[id](sleep, tick);

  return { whileMounted, afterRemoval: done - atRemoval };
}

describe('n-subscription-outlives-view (svelte) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.svelte`];
    const r = references[`./reference-${id}.svelte`];

    it(`${id}: the reference stops with the part`, async () => {
      const out = await workAcrossRemoval(r, id);
      expect(out.whileMounted).toBeGreaterThan(0);
      expect(out.afterRemoval).toBe(0);
    });

    it(`${id}: the violation keeps working after the part is gone`, async () => {
      const out = await workAcrossRemoval(v, id);
      expect(out.whileMounted).toBeGreaterThan(0);
      expect(out.afterRemoval).toBeGreaterThan(0);
    });
  }
});
