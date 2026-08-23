// The behavior test for n-list-row-state-follows-wrong-row, over all N_ex examples.
//
// The norm: "after a list is reordered, filtered or has an item inserted, state
// that belonged to one row is shown against a different row."
//
// Write a note against Apple, reverse the list, and ask which item the note is
// now sitting next to. The reference still shows it against Apple; the
// violation shows it against Cherry, which is what took Apple's place.
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.

import { describe, it, expect } from 'vitest';
import { act } from 'react';
import type { JSX } from 'react';
import { mount } from '../../_harness';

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
function noteAfterReversal(mod: Mod) {
  const m = mount(<mod.List items={ITEMS} />);

  const apple = [...m.host.querySelectorAll('li')].find(
    (li) => li.querySelector('[data-label]')!.textContent === 'Apple',
  )!;
  const input = apple.querySelector('[data-note]') as HTMLInputElement;
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    setter.call(input, 'mine');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const written = rowsOf(m.host).find((r) => r.label === 'Apple')!.note;

  m.render(<mod.List items={[...ITEMS].reverse()} />);
  const after = rowsOf(m.host);
  m.unmount();
  return { written, after };
}

describe('n-list-row-state-follows-wrong-row (react) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference keeps the note with the item it was written against`, () => {
      const { written, after } = noteAfterReversal(r);
      expect(written).toBe('mine');
      expect(after.map((row) => row.label)).toEqual(['Cherry', 'Banana', 'Apple']);
      expect(after.find((row) => row.label === 'Apple')!.note).toBe('mine');
      expect(after.find((row) => row.label === 'Cherry')!.note).toBe('');
    });

    it(`${id}: the violation shows the note against a different item`, () => {
      const { written, after } = noteAfterReversal(v);
      expect(written).toBe('mine');
      expect(after.map((row) => row.label)).toEqual(['Cherry', 'Banana', 'Apple']);
      expect(after.find((row) => row.label === 'Apple')!.note).toBe('');
      expect(after.find((row) => row.label === 'Cherry')!.note).toBe('mine');
    });
  }
});
