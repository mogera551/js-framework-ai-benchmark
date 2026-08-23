// The behavior test for n-late-response-writes-to-gone-view (solid), over all N_ex examples.
//
// The norm: "a request still in flight when a part of the interface is removed
// completes afterwards and writes into state that part owned."
//
// The fourteen all ask the same loader the same question; what differs is the
// path from the answer arriving to the write landing, which is what decides
// whether a guard put in the obvious place covers it.
//
// The slot is an object the test owns rather than component state, because
// Solid disposes the owner on removal and a signal written afterwards is
// unreadable from here — the norm is about the write happening, not about
// whether anyone can see it.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'solid-js';
import { mount } from '../../_harness-solid';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Slot = { text: string };
type Mod = {
  Detail: (p: { id: string; load: (id: string) => Promise<string>; slot: Slot }) => JSX.Element;
  expected: string;
  settle: (s: typeof sleep, t: typeof tick) => Promise<void>;
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

async function answerArrivesAfterRemoval(mod: Mod) {
  const pending = new Map<string, (v: string) => void>();
  const load = (id: string) => new Promise<string>((r) => pending.set(id, r));
  const slot: Slot = { text: 'nothing yet' };

  const m = mount(() => mod.Detail({ id: 'alpha', load, slot }));
  await tick();
  m.unmount();                                   // the part is gone, alpha still in flight
  pending.get('alpha')!('detail of alpha');
  await mod.settle(sleep, tick);

  return slot.text;
}

describe('n-late-response-writes-to-gone-view (solid) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference leaves the slot alone`, async () => {
      expect(await answerArrivesAfterRemoval(r)).toBe('nothing yet');
    });

    it(`${id}: the violation writes into it after the part is gone`, async () => {
      expect(await answerArrivesAfterRemoval(v)).toBe(v.expected);
    });
  }
});
