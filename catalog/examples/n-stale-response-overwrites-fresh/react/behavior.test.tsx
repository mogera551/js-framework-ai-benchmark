// The behavior test for n-stale-response-overwrites-fresh, over all N_ex examples.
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
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.

import { describe, it, expect } from 'vitest';
import { act } from 'react';
import type { JSX } from 'react';
import { mount } from '../../_harness';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Result: (p: { query: string; load: (q: string) => Promise<string> }) => JSX.Element;
  settle: (s: typeof sleep, t: typeof tick) => Promise<void>;
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

/** Ask 'first', then 'second'; answer 'second', then 'first'. */
async function settleAfterOverlap(mod: Mod) {
  const pending = new Map<string, (v: string) => void>();
  const load = (q: string) => new Promise<string>((resolve) => pending.set(q, resolve));

  const m = mount(<mod.Result query="first" load={load} />);
  m.render(<mod.Result query="second" load={load} />);

  await act(async () => { pending.get('second')!('answer to second'); });
  await act(async () => { await mod.settle(sleep, tick); });
  await act(async () => { pending.get('first')!('answer to first'); });
  await act(async () => { await mod.settle(sleep, tick); });

  const shown = m.host.querySelector('[data-result]')!.textContent;
  m.unmount();
  return shown;
}

describe('n-stale-response-overwrites-fresh (react) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference settles on the most recently requested`, async () => {
      expect(await settleAfterOverlap(r)).toBe('answer to second');
    });

    it(`${id}: the violation settles on the earlier request that answered last`, async () => {
      expect(await settleAfterOverlap(v)).toBe('answer to first');
    });
  }
});
