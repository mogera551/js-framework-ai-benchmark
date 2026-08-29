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

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

// §5.2-I: the conformance SAMPLE is "the first N_ex valid examples in the order
// the catalog publishes them", frozen with the catalog (§9-4). It is not the count
// of files present: examples authored beyond it are the SURPLUS the repair route
// promotes from, sized by n_surplus and ordered by example_order, both registered
// in catalog/classification.json. Asserting the file count is N_ex would make the
// surplus unauthorable by the test that has to validate it.
const N_EX = 14;
const idOf = (k: string) => k.slice(k.lastIndexOf('-') + 1, k.lastIndexOf('.'));
const published = Object.keys(violations).sort().map(idOf);   // byte-wise = example_order
const sample = published.slice(0, N_EX);
const surplus = published.slice(N_EX);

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
  it('the conformance sample is the first N_ex in the published order', () => {
    expect(published.length).toBeGreaterThanOrEqual(N_EX);
    expect(sample).toHaveLength(N_EX);
    expect(Object.keys(references)).toHaveLength(published.length);
  });

  it('every authored example is paired with a reference, surplus included', () => {
    // §5.2-I promotes "the next VALID example" in the published order, so the
    // surplus is validated here beside the sample rather than at the moment the
    // repair route reaches for it and finds out.
    for (const i of published) {
      expect(references[`./reference-${i}.tsx`], `reference-${i}`).toBeDefined();
    }
    expect(surplus.length, 'authored surplus').toBe(published.length - N_EX);
  });

  for (const id of published) {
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
