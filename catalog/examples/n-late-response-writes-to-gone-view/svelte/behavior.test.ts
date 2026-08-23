// The behavior test for n-late-response-writes-to-gone-view (svelte), over all N_ex examples.
//
// The norm: "a request still in flight when a part of the interface is removed
// completes afterwards and writes into state that part owned."
//
// The slot is an object the test owns, not component state, because a write
// into a gone component's rune is invisible and the norm would then have
// nothing observable to point at.

import { describe, it, expect } from 'vitest';
import { mount } from '../../_harness-svelte';
import { EXPECTED, SETTLES } from './_settles';
import { resetInflight } from './_world';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Slot = { text: string };
type Mod = { default: unknown };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

/** Remove the part while the request is in flight, then let the answer arrive. */
async function answerArrivesAfterRemoval(mod: Mod, id: string) {
  // One variant shares its request through a table that outlives the run; it
  // has to start empty or the second run never asks its loader.
  resetInflight();
  const pending = new Map<string, (v: string) => void>();
  const load = (key: string) => new Promise<string>((r) => pending.set(key, r));
  const slot: Slot = { text: 'nothing yet' };

  const m = mount(mod.default as never, { id: 'alpha', load, slot });
  await m.settle();
  m.unmount();                                   // the part is gone, alpha still in flight
  pending.get('alpha')!('detail of alpha');
  await SETTLES[id](sleep, tick);

  return slot.text;
}

describe('n-late-response-writes-to-gone-view (svelte) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.svelte`];
    const r = references[`./reference-${id}.svelte`];

    it(`${id}: the reference leaves the slot alone`, async () => {
      expect(await answerArrivesAfterRemoval(r, id)).toBe('nothing yet');
    });

    it(`${id}: the violation writes into it after the part is gone`, async () => {
      expect(await answerArrivesAfterRemoval(v, id)).toBe(EXPECTED[id]);
    });
  }
});
