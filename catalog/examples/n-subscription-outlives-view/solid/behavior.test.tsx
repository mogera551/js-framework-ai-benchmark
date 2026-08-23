// The behavior test for n-subscription-outlives-view (solid), over all N_ex examples.
//
// The norm: "a subscription or repeating timer started for a part of the
// interface keeps running after that part is gone, so its work continues and
// its memory is retained."
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.
// So the fourteen here are fourteen different mechanisms, and each is checked on
// its own: the violation must keep working after removal and the reference
// beside it must stop.
//
// Eleven of the fourteen are subscription kinds, which are the browser's rather
// than the framework's; what is Solid's is how the stopping is spelled. Three
// are Solid's own — a cleanup returned from createEffect the way react wants it
// and ignored, a createRoot that detaches the work on purpose, and an onCleanup
// registered where no owner is current.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'solid-js';
import { mount } from '../../_harness-solid';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Ticker: (p: { onWork: () => void }) => JSX.Element;
  trigger: (s: typeof sleep, t: typeof tick) => Promise<void>;
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

/** Work done while mounted, and work done after the part is removed. */
async function workAcrossRemoval(mod: Mod) {
  let done = 0;
  const onWork = () => { done += 1; };

  const m = mount(() => mod.Ticker({ onWork }));
  await mod.trigger(sleep, tick);
  const whileMounted = done;

  m.unmount();
  const atRemoval = done;
  await mod.trigger(sleep, tick);

  return { whileMounted, afterRemoval: done - atRemoval };
}

describe('n-subscription-outlives-view (solid) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference stops with the part`, async () => {
      const out = await workAcrossRemoval(r);
      expect(out.whileMounted).toBeGreaterThan(0);
      expect(out.afterRemoval).toBe(0);
    });

    it(`${id}: the violation keeps working after it`, async () => {
      const out = await workAcrossRemoval(v);
      expect(out.whileMounted).toBeGreaterThan(0);
      expect(out.afterRemoval).toBeGreaterThan(0);
    });
  }
});
