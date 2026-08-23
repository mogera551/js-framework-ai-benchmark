// n-list-row-interaction-lost: "a change to a list discards interaction state a
// row was holding - focus, scroll position, a text selection, or text typed but
// not yet submitted."
import { describe, it, expect } from 'vitest';
import { mount } from '../../_harness';
import { List as Violation, type Item } from './violation';
import { List as Reference } from './reference';

const START: Item[] = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
const AFTER: Item[] = [{ id: 'z', label: 'Z' }, ...START];

function focusThenInsert(List: (p: { items: Item[] }) => JSX.Element) {
  const m = mount(<List items={START} />);
  const target = m.q('[data-for="b"]') as HTMLInputElement;
  target.focus();
  expect(document.activeElement).toBe(target);

  m.render(<List items={AFTER} />);

  const still = m.q('[data-for="b"]') as HTMLInputElement;
  const keptFocus = document.activeElement === still;
  m.unmount();
  return keptFocus;
}

describe('n-list-row-interaction-lost (react)', () => {
  it('the reference keeps the row holding the focus', () => {
    expect(focusThenInsert(Reference)).toBe(true);
  });
  it('the violation discards it', () => {
    expect(focusThenInsert(Violation)).toBe(false);
  });
});
