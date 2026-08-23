// The behavior test for n-list-row-state-follows-wrong-row (solid), over all N_ex examples.
//
// The norm: "after a list is reordered, filtered or has an item inserted, state
// that belonged to one row is shown against a different row."
//
// Write a note against Apple, reverse the list, and ask which item the note is
// now sitting next to. The reference still shows it against Apple; the
// violation shows it against Cherry, which is what took Apple's place.
//
// Solid has no key prop. Identity is decided by which primitive the list is
// iterated with — <For> keys on the item's own reference, <Index> keys on
// position, and a plain .map() does not reconcile at all — so the fourteen
// mechanisms here are Solid's, not react's translated.
//
// The list is moved by moving a signal rather than by rendering again with new
// props, because Solid does not re-render a component when its inputs change.
// Driving it the other way would be testing something Solid does not do.

import { describe, it, expect } from 'vitest';
import type { JSX } from 'solid-js';
import { mountWith, type as typeInto, turn } from '../../_harness-solid';

type Item = { id: string; label: string };
type Mod = { List: (p: { items: Item[] }) => JSX.Element };

const ITEMS: Item[] = [
  { id: 'a', label: 'Apple' },
  { id: 'b', label: 'Banana' },
  { id: 'c', label: 'Cherry' },
];

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

function rowsOf(host: HTMLElement) {
  return [...host.querySelectorAll('li')].map((li) => ({
    label: li.querySelector('[data-label]')!.textContent,
    note: (li.querySelector('[data-note]') as HTMLInputElement).value,
  }));
}

/** The note written against Apple — where is it after the list is reversed? */
async function noteAfterReversal(mod: Mod) {
  const m = mountWith(mod.List, { items: ITEMS });

  const apple = [...m.host.querySelectorAll('li')].findIndex(
    (li) => li.querySelector('[data-label]')!.textContent === 'Apple',
  );
  const input = m.host.querySelectorAll('li')[apple].querySelector('[data-note]') as HTMLInputElement;
  input.value = 'mine';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await turn();
  const written = rowsOf(m.host).find((r) => r.label === 'Apple')!.note;

  m.set({ items: [...ITEMS].reverse() });
  await turn();
  const after = rowsOf(m.host);
  m.unmount();
  return { written, after };
}

describe('n-list-row-state-follows-wrong-row (solid) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference keeps the note against Apple`, async () => {
      const out = await noteAfterReversal(r);
      expect(out.written).toBe('mine');
      expect(out.after.find((row) => row.label === 'Apple')!.note).toBe('mine');
      expect(out.after.find((row) => row.label === 'Cherry')!.note).toBe('');
    });

    it(`${id}: the violation shows it against whatever took Apple's place`, async () => {
      const out = await noteAfterReversal(v);
      expect(out.written).toBe('mine');
      expect(out.after.find((row) => row.label === 'Apple')!.note).toBe('');
      expect(out.after.find((row) => row.label === 'Cherry')!.note).toBe('mine');
    });
  }
});
