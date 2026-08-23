// The behavior test for n-global-listener-accumulates (svelte), over all N_ex examples.
//
// The norm: "a listener registered on something outside the view is not removed
// with the view, so repeatedly showing and hiding it accumulates handlers and
// multiplies the response to one event."
//
// The violations do leave handlers behind — that is the norm — and several
// register against the same window. That is safe here because every leftover
// handler calls the onSignal of the test that mounted it, not the one running
// now: a stale handler advances a counter nobody reads.

import { describe, it, expect } from 'vitest';
import { mount } from '../../_harness-svelte';
import { TRIGGERS } from './_triggers';

const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = { default: unknown };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

/** Answers to one event after the view has been shown, hidden and shown again. */
async function answersAfterTwoVisits(mod: Mod, id: string) {
  let answers = 0;
  const onSignal = () => { answers += 1; };

  const first = mount(mod.default as never, { onSignal });
  await first.settle();
  first.unmount();
  const second = mount(mod.default as never, { onSignal });
  await second.settle();

  await TRIGGERS[id](tick);
  const duringSecondVisit = answers;

  second.unmount();
  await TRIGGERS[id](tick);

  return { duringSecondVisit, afterAllGone: answers - duringSecondVisit };
}

describe('n-global-listener-accumulates (svelte) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.svelte`];
    const r = references[`./reference-${id}.svelte`];

    it(`${id}: the reference answers one event once, and nothing once it is gone`, async () => {
      const out = await answersAfterTwoVisits(r, id);
      expect(out.duringSecondVisit).toBe(1);
      expect(out.afterAllGone).toBe(0);
    });

    it(`${id}: the violation answers the same event more than once`, async () => {
      const out = await answersAfterTwoVisits(v, id);
      expect(out.duringSecondVisit).toBeGreaterThan(1);
    });
  }
});
