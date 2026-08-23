// The behavior test for n-stale-response-overwrites-fresh (angular), over all N_ex examples.
//
// The norm: "a slower earlier request finishes after a faster later one and
// overwrites it, so the interface settles on data that is not the most recently
// requested."
//
// The test asks the second question while the first is still in flight, answers
// the second, then answers the first, and reads what the interface settled on.
// Each answer is followed by that variant's settle, so a variant whose write
// goes through a timer or an animation frame lands in the same order as one
// that writes straight away — otherwise the harness, not the code, would decide
// which answer wins.

import { describe, it, expect } from 'vitest';
import { mount } from '../../_harness-angular';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Result: new (...args: never[]) => unknown;
  settle: (s: typeof sleep, t: typeof tick) => Promise<void>;
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

async function settleAfterOverlap(mod: Mod) {
  const pending = new Map<string, (v: string) => void>();
  const load = (q: string) => new Promise<string>((resolve) => pending.set(q, resolve));

  const m = mount(mod.Result as never, { query: 'first', load });
  await m.settle();
  m.set({ query: 'second', load });
  await m.settle();

  pending.get('second')!('answer to second');
  await mod.settle(sleep, tick);
  await m.settle();
  pending.get('first')!('answer to first');
  await mod.settle(sleep, tick);
  await m.settle();

  const shown = m.host.querySelector('[data-result]')!.textContent?.trim();
  m.unmount();
  return shown;
}

describe('n-stale-response-overwrites-fresh (angular) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.ts`];
    const r = references[`./reference-${id}.ts`];

    it(`${id}: the reference settles on the most recently requested`, async () => {
      expect(await settleAfterOverlap(r)).toBe('answer to second');
    });

    it(`${id}: the violation settles on the earlier request that answered last`, async () => {
      expect(await settleAfterOverlap(v)).toBe('answer to first');
    });
  }
});
