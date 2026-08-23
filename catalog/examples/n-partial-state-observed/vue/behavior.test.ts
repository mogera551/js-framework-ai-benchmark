// The behavior test for n-partial-state-observed (vue), over all N_ex examples.
//
// The norm: "a reader observes a set of related values midway through being
// updated together and acts on a combination that was never intended to exist."
//
// Each step gets its own pass. That is not decoration: Vue batches renders into
// a microtask, so stepping a variant whose halves both land in timers inside
// one pass would close the seam the code really has and report it clean. The
// harness must not decide the answer.

import { describe, it, expect } from 'vitest';
import { mount } from '../../_harness-vue';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = { default: unknown; steps: number[] };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.vue', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.vue', { eager: true });

async function combinationsSeen(mod: Mod) {
  const seen: string[] = [];
  const m = mount(mod.default as never, { onObserve: (a: number, b: number) => seen.push(`${a}:${b}`) });
  await m.settle();
  (m.q('[data-btn]') as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true }));
  for (const ms of mod.steps) await (ms ? sleep(ms) : tick());
  m.unmount();
  return seen;
}

describe('n-partial-state-observed (vue) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.vue`];
    const r = references[`./reference-${id}.vue`];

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
