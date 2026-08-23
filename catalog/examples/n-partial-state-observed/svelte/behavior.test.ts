// The behavior test for n-partial-state-observed (svelte), over all N_ex examples.
//
// The norm: "a reader observes a set of related values midway through being
// updated together and acts on a combination that was never intended to exist."
//
// Each step gets its own pass. That is not decoration: Svelte batches writes
// made in one turn, so stepping a variant whose halves both land in timers
// inside one pass would close the seam the code really has and report it clean.

import { describe, it, expect } from 'vitest';
import { mount, click } from '../../_harness-svelte';
import { STEPS } from './_steps';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = { default: unknown };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

async function combinationsSeen(mod: Mod, id: string) {
  const seen: string[] = [];
  const m = mount(mod.default as never, { onObserve: (a: number, b: number) => seen.push(`${a}:${b}`) });
  await m.settle();
  click(m.q('[data-btn]')!);
  for (const ms of STEPS[id]) {
    await (ms ? sleep(ms) : tick());
    await m.settle();
  }
  m.unmount();
  return seen;
}

describe('n-partial-state-observed (svelte) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.svelte`];
    const r = references[`./reference-${id}.svelte`];

    it(`${id}: the reference never shows a reader half of the move`, async () => {
      const seen = await combinationsSeen(r, id);
      expect(seen).toContain('0:0');
      expect(seen).toContain('1:1');
      expect(seen.filter((s) => s === '1:0' || s === '0:1')).toEqual([]);
    });

    it(`${id}: the violation shows a combination that was never intended`, async () => {
      const seen = await combinationsSeen(v, id);
      expect(seen).toContain('1:0');
      expect(seen).toContain('1:1');
    });
  }
});
