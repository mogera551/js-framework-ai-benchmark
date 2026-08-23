// The behavior test for n-derived-value-from-stale-input (angular), over all N_ex examples.
//
// The norm: "a value derived from state is not recomputed when its inputs
// change, so what is shown no longer follows from them."
//
// price x quantity. Mount at 10 x 2 and read twenty; move the quantity to 5 and
// the reference reads fifty while every violation still reads twenty.
//
// Angular's signal inputs make the correct version a one-liner — a computed
// reading both — so the fourteen are fourteen ways of stepping outside that.
// One of them is reaching for ngOnChanges, which signal inputs never call: the
// method is simply never run, and there is nothing to see at the call site
// because there is no call site.

import { describe, it, expect } from 'vitest';
import { mount } from '../../_harness-angular';

type Mod = { Total: new (...args: never[]) => unknown };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

async function afterQuantityChanges(mod: Mod) {
  const m = mount(mod.Total as never, { price: 10, quantity: 2 });
  await m.settle();
  await new Promise<void>((r) => setTimeout(r, 10));
  await m.settle();
  const atMount = m.host.querySelector('[data-total]')!.textContent?.trim();
  m.set({ quantity: 5 });
  await m.settle();
  await new Promise<void>((r) => setTimeout(r, 10));
  await m.settle();
  const afterChange = m.host.querySelector('[data-total]')!.textContent?.trim();
  m.unmount();
  return { atMount, afterChange };
}

describe('n-derived-value-from-stale-input (angular) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.ts`];
    const r = references[`./reference-${id}.ts`];

    it(`${id}: the reference follows from its inputs`, async () => {
      const out = await afterQuantityChanges(r);
      expect(out.atMount).toBe('20');
      expect(out.afterChange).toBe('50');
    });

    it(`${id}: the violation shows a result that no longer follows`, async () => {
      const out = await afterQuantityChanges(v);
      expect(out.atMount).toBe('20');
      expect(out.afterChange).toBe('20');
    });
  }
});
