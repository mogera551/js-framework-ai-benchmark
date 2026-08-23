// n-derived-value-from-stale-input: "a value computed from others is not
// recomputed when one of them changes, so the interface shows a result that no
// longer follows from its inputs."
import { describe, it, expect } from 'vitest';
import { mount } from '../../_harness';
import { Total as Violation } from './violation';
import { Total as Reference } from './reference';

function afterQuantityChanges(Total: (p: { price: number; quantity: number }) => JSX.Element) {
  const m = mount(<Total price={10} quantity={2} />);
  expect(m.q('[data-total]')!.textContent).toBe('20');
  m.render(<Total price={10} quantity={5} />);
  const shown = m.q('[data-total]')!.textContent;
  m.unmount();
  return shown;
}

describe('n-derived-value-from-stale-input (react)', () => {
  it('the reference follows from its inputs', () => {
    expect(afterQuantityChanges(Reference)).toBe('50');
  });
  it('the violation shows a result that no longer follows', () => {
    expect(afterQuantityChanges(Violation)).toBe('20');
  });
});
