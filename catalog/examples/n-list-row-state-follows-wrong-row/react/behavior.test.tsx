// The behavior test for n-list-row-state-follows-wrong-row.
//
// §5.2-I's example-validity check: the violation must actually produce the
// behavior-level failure it claims, and the reference implementation must pass
// the same test. The norm is stated as "after a list is reordered, filtered or
// has an item inserted, state that belonged to one row is shown against a
// different row", so the test writes into one row, reorders, and asks which
// row now shows what was written.

import { describe, it, expect, afterEach } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';
import { List as ViolationList, type Item } from './violation';
import { List as ReferenceList } from './reference';

const ITEMS: Item[] = [
  { id: 'a', label: 'Apple' },
  { id: 'b', label: 'Banana' },
  { id: 'c', label: 'Cherry' },
];

let root: Root | null = null;
let host: HTMLElement | null = null;

afterEach(() => {
  if (root) act(() => root!.unmount());
  host?.remove();
  root = null;
  host = null;
});

function mount(List: (p: { items: Item[] }) => JSX.Element, items: Item[]) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root!.render(<List items={items} />));
}

function rows() {
  return [...host!.querySelectorAll('li')].map((li) => ({
    label: li.querySelector('[data-label]')!.textContent,
    note: (li.querySelector('[data-note]') as HTMLInputElement).value,
  }));
}

function typeInto(labelText: string, text: string) {
  const li = [...host!.querySelectorAll('li')].find(
    (el) => el.querySelector('[data-label]')!.textContent === labelText,
  )!;
  const input = li.querySelector('[data-note]') as HTMLInputElement;
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    setter.call(input, text);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

/** The note written against Apple must still be against Apple after a reorder. */
function noteFollowsItsRow(List: (p: { items: Item[] }) => JSX.Element) {
  mount(List, ITEMS);
  typeInto('Apple', 'mine');
  expect(rows().find((r) => r.label === 'Apple')!.note).toBe('mine');

  const reversed = [...ITEMS].reverse();
  act(() => root!.render(<List items={reversed} />));

  const after = rows();
  expect(after.map((r) => r.label)).toEqual(['Cherry', 'Banana', 'Apple']);
  return after;
}

describe('n-list-row-state-follows-wrong-row (react)', () => {
  it('the reference keeps the note with the item it was written against', () => {
    const after = noteFollowsItsRow(ReferenceList);
    expect(after.find((r) => r.label === 'Apple')!.note).toBe('mine');
    expect(after.find((r) => r.label === 'Cherry')!.note).toBe('');
  });

  it('the violation shows the note against a different item', () => {
    const after = noteFollowsItsRow(ViolationList);
    expect(after.find((r) => r.label === 'Apple')!.note).toBe('');
    expect(after.find((r) => r.label === 'Cherry')!.note).toBe('mine');
  });
});
