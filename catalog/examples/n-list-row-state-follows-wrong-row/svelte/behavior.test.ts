// The behavior test for n-list-row-state-follows-wrong-row (svelte), over all N_ex examples.
//
// The norm: "after a list is reordered, filtered or has an item inserted, state
// that belonged to one row is shown against a different row."
//
// Write a note against Apple, reverse the list, and ask which item the note is
// now sitting next to.

import { describe, it, expect } from 'vitest';
import { mountWithProps, type as typeInto } from '../../_harness-svelte';
import { reactiveProps } from '../../_props.svelte';

type Item = { id: string; label: string };
type Mod = { default: unknown };

const ITEMS: Item[] = [
  { id: 'a', label: 'Apple' },
  { id: 'b', label: 'Banana' },
  { id: 'c', label: 'Cherry' },
];

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

function rowsOf(host: HTMLElement) {
  return [...host.querySelectorAll('li')].map((li) => ({
    label: li.querySelector('[data-label]')!.textContent,
    note: (li.querySelector('[data-note]') as HTMLInputElement).value,
  }));
}

/** The note written against Apple — where is it after the list is reversed? */
async function noteAfterReversal(mod: Mod) {
  const props = reactiveProps({ items: ITEMS });
  const m = mountWithProps(mod.default as never, props);
  await m.settle();

  const apple = [...m.host.querySelectorAll('li')].find(
    (li) => li.querySelector('[data-label]')!.textContent === 'Apple',
  )!;
  typeInto(apple.querySelector('[data-note]') as HTMLInputElement, 'mine');
  await m.settle();
  const written = rowsOf(m.host).find((r) => r.label === 'Apple')!.note;

  await m.setProps({ items: [...ITEMS].reverse() });
  const after = rowsOf(m.host);
  m.unmount();
  return { written, after };
}

describe('n-list-row-state-follows-wrong-row (svelte) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.svelte`];
    const r = references[`./reference-${id}.svelte`];

    it(`${id}: the reference keeps the note with the item it was written against`, async () => {
      const { written, after } = await noteAfterReversal(r);
      expect(written).toBe('mine');
      expect(after.map((row) => row.label)).toEqual(['Cherry', 'Banana', 'Apple']);
      expect(after.find((row) => row.label === 'Apple')!.note).toBe('mine');
      expect(after.find((row) => row.label === 'Cherry')!.note).toBe('');
    });

    it(`${id}: the violation shows the note against a different item`, async () => {
      const { written, after } = await noteAfterReversal(v);
      expect(written).toBe('mine');
      expect(after.map((row) => row.label)).toEqual(['Cherry', 'Banana', 'Apple']);
      expect(after.find((row) => row.label === 'Apple')!.note).toBe('');
      expect(after.find((row) => row.label === 'Cherry')!.note).toBe('mine');
    });
  }
});
