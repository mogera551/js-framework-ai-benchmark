// The behavior test for n-partial-state-observed (solid), over all N_ex examples.
//
// The norm: "two pieces of state that are meant to move together are committed
// separately, so a reader observes a combination that was never intended."
//
// a and b move together, so every observation should satisfy a === b. The
// reference never shows a reader half of the move; every violation does.
//
// Solid is the other way round from the other three, and this was measured
// rather than assumed (_probe/solid-pair.test.tsx). react, vue and svelte group
// writes made in one turn, so a violation there has to leave the turn. Solid
// groups nothing unless batch() is asked for, so two plain writes in one
// handler already let a reader see 1:0 — the plain shape IS the violation, and
// it is the reference that needs the extra word.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'solid-js';
import { mount, click } from '../../_harness-solid';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Pair: (p: { onObserve: (a: number, b: number) => void }) => JSX.Element;
  /** One pass per entry, waiting that many milliseconds. */
  steps: number[];
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

async function combinationsSeen(mod: Mod) {
  const seen: string[] = [];
  const m = mount(() => mod.Pair({ onObserve: (a, b) => seen.push(`${a}:${b}`) }));
  await tick();
  click(m.host, '[data-btn]');
  for (const ms of mod.steps) await (ms ? sleep(ms) : tick());
  m.unmount();
  return seen;
}

describe('n-partial-state-observed (solid) — all N_ex examples', () => {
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
