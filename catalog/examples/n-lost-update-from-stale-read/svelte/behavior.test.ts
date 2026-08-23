// The behavior test for n-lost-update-from-stale-read (svelte), over all N_ex examples.
//
// The norm: "two updates computed from the same earlier read are applied one
// after the other and the second discards the first."
//
// One click asks for two increments. The reference reaches two; the violation
// reaches one. As in vue and unlike react, the natural code here is the
// reference — a rune is read at the moment it is written — so every violation
// takes a copy first, several of them by routes that are Svelte's own.

import { describe, it, expect } from 'vitest';
import { mount, click } from '../../_harness-svelte';
import { SETTLES } from './_settles';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Mod = { default: unknown };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

/** One click, two intended increments, then read what the count reached. */
async function twoBumpsFromOneRead(mod: Mod, id: string) {
  const m = mount(mod.default as never);
  await m.settle();
  click(m.q('[data-btn]')!);
  await SETTLES[id](sleep, tick);
  await m.settle();
  const shown = m.q('[data-btn]')!.textContent;
  m.unmount();
  return shown;
}

describe('n-lost-update-from-stale-read (svelte) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.svelte`];
    const r = references[`./reference-${id}.svelte`];

    it(`${id}: the reference applies both updates`, async () => {
      expect(await twoBumpsFromOneRead(r, id)).toBe('2');
    });

    it(`${id}: the violation loses one of them`, async () => {
      expect(await twoBumpsFromOneRead(v, id)).toBe('1');
    });
  }
});
