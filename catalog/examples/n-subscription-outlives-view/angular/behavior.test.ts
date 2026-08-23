// The behavior test for n-subscription-outlives-view (angular), over all N_ex examples.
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
// Eleven are subscription kinds, which belong to the browser rather than the
// framework; what is Angular's is how the stopping is spelled. Three are
// Angular's own — an observable subscribed without takeUntilDestroyed, work
// started by a service provided in root, and a DestroyRef registration made
// where no injection context is current.

import { describe, it, expect } from 'vitest';
import { mount } from '../../_harness-angular';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Ticker: new (...args: never[]) => unknown;
  trigger: (s: typeof sleep, t: typeof tick) => Promise<void>;
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

/** Work done while mounted, and work done after the part is removed. */
async function workAcrossRemoval(mod: Mod) {
  let done = 0;
  const onWork = () => { done += 1; };

  const m = mount(mod.Ticker as never, { onWork });
  await m.settle();
  await mod.trigger(sleep, tick);
  const whileMounted = done;

  m.unmount();
  const atRemoval = done;
  await mod.trigger(sleep, tick);

  return { whileMounted, afterRemoval: done - atRemoval };
}

describe('n-subscription-outlives-view (angular) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.ts`];
    const r = references[`./reference-${id}.ts`];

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
