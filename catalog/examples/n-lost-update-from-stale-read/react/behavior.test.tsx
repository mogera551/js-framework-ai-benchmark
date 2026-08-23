// n-lost-update-from-stale-read: "two updates computed from the same earlier
// read are applied one after the other and the second discards the first."
import { describe, it, expect } from 'vitest';
import { mount, click } from '../../_harness';
import { Counter as Violation } from './violation';
import { Counter as Reference } from './reference';

function twoBumpsFromOneRead(Counter: () => JSX.Element) {
  const m = mount(<Counter />);
  click(m.q('[data-btn]')!);
  const shown = m.q('[data-btn]')!.textContent;
  m.unmount();
  return shown;
}

describe('n-lost-update-from-stale-read (react)', () => {
  it('the reference applies both updates', () => {
    expect(twoBumpsFromOneRead(Reference)).toBe('2');
  });
  it('the violation loses one of them', () => {
    expect(twoBumpsFromOneRead(Violation)).toBe('1');
  });
});
