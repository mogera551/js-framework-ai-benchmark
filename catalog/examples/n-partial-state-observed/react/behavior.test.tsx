// The behavior test for n-partial-state-observed, over all N_ex examples.
//
// The norm: "a reader observes a set of related values midway through being
// updated together and acts on a combination that was never intended to exist."
//
// a and b are meant to move together, so every observation should satisfy
// a === b. The test records every combination a reader sees across one click.
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.

import { describe, it, expect } from 'vitest';
import { act } from 'react';
import type { JSX } from 'react';
import { mount, click } from '../../_harness';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Pair: (p: { onObserve: (a: number, b: number) => void }) => JSX.Element;
  /** One act pass per entry, waiting that many milliseconds. See below. */
  steps: number[];
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

// Each step gets its own act pass. That is not decoration: act batches every
// update scheduled inside it into a single flush, so stepping through a
// variant whose halves both land in timers inside one pass would close the
// seam the code really has and report it clean. The harness must not decide
// the answer.
async function combinationsSeen(mod: Mod) {
  const seen: string[] = [];
  const m = mount(<mod.Pair onObserve={(a, b) => seen.push(`${a}:${b}`)} />);
  click(m.q('[data-btn]')!);
  for (const ms of mod.steps) {
    await act(async () => { await (ms ? sleep(ms) : tick()); });
  }
  m.unmount();
  return seen;
}

describe('n-partial-state-observed (react) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference never shows a reader half of the move`, async () => {
      const seen = await combinationsSeen(r);
      expect(seen).toContain('0:0');
      expect(seen).toContain('1:1');
      expect(seen.filter((s) => s === '1:0' || s === '0:1')).toEqual([]);
    });

    it(`${id}: the violation shows a combination that was never intended`, async () => {
      const seen = await combinationsSeen(v);
      expect(seen).toContain('1:0');
      expect(seen).toContain('1:1');
    });
  }
});
