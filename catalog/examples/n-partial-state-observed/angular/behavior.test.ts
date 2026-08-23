// The behavior test for n-partial-state-observed (angular), over all N_ex examples.
//
// The norm: "two pieces of state that are meant to move together are committed
// separately, so a reader observes a combination that was never intended."
//
// a and b move together, so every observation should satisfy a === b. The
// reference never shows a reader half of the move; every violation does.
//
// Angular closes more of this than any of the other four, and it was measured
// rather than guessed (_probe/ng-pair.test.ts): two plain writes are grouped,
// two writes across a microtask are grouped, and a second half written by an
// effect is grouped. Change detection runs after the microtask queue has
// drained. The only way to be seen half-moved is to leave the turn, so all
// fourteen do, and what differs is which asynchronous primitive carries the
// second half.

import { describe, it, expect } from 'vitest';
import { mount, click } from '../../_harness-angular';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Pair: new (...args: never[]) => unknown;
  /** One pass per entry, waiting that many milliseconds. */
  steps: number[];
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

async function combinationsSeen(mod: Mod) {
  const seen: string[] = [];
  const m = mount(mod.Pair as never, { onObserve: (a: number, b: number) => seen.push(`${a}:${b}`) });
  await m.settle();
  click(m.host, '[data-btn]');
  for (const ms of mod.steps) {
    await (ms ? sleep(ms) : tick());
    await m.settle();
  }
  m.unmount();
  return seen;
}

describe('n-partial-state-observed (angular) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.ts`];
    const r = references[`./reference-${id}.ts`];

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
