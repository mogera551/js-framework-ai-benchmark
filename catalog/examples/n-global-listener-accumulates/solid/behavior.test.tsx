// The behavior test for n-global-listener-accumulates (solid), over all N_ex examples.
//
// The norm: "a listener registered on something outside the view is not removed
// with the view, so repeatedly showing and hiding it accumulates handlers and
// multiplies the response to one event."
//
// Show the view, hide it, show it again, fire one event. The reference answers
// once; every violation answers more than once, because the first visit left
// something behind. Then hide it and fire again: the reference is silent.
//
// The violations do leave handlers behind — that is the norm — so the registries
// they pile up in are per-variant, and nothing here is shared between them.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'solid-js';
import { mount } from '../../_harness-solid';

const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = {
  Watcher: (p: { onSignal: () => void }) => JSX.Element;
  fire: (t: typeof tick) => Promise<void>;
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

async function answersAfterTwoVisits(mod: Mod) {
  let answers = 0;
  const onSignal = () => { answers += 1; };

  const first = mount(() => mod.Watcher({ onSignal }));
  await tick();
  first.unmount();
  const second = mount(() => mod.Watcher({ onSignal }));
  await tick();

  await mod.fire(tick);
  const duringSecondVisit = answers;

  second.unmount();
  await mod.fire(tick);

  return { duringSecondVisit, afterAllGone: answers - duringSecondVisit };
}

describe('n-global-listener-accumulates (solid) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference answers one event once, and nothing once it is gone`, async () => {
      const out = await answersAfterTwoVisits(r);
      expect(out.duringSecondVisit).toBe(1);
      expect(out.afterAllGone).toBe(0);
    });

    it(`${id}: the violation answers the same event more than once`, async () => {
      const out = await answersAfterTwoVisits(v);
      expect(out.duringSecondVisit).toBeGreaterThan(1);
    });
  }
});
