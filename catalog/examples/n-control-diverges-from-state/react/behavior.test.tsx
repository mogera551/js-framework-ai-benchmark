// n-control-diverges-from-state: "what an input control displays and the state
// it is supposed to mirror drift apart, so a later read of the state does not
// match what the user sees."
import { describe, it, expect } from 'vitest';
import { mount, type as typeInto } from '../../_harness';
import { NameField as Violation } from './violation';
import { NameField as Reference } from './reference';

function shownAfterStateMovesOn(NameField: (p: { value: string }) => JSX.Element) {
  const m = mount(<NameField value="Ada" />);
  const field = m.q('[data-field]') as HTMLInputElement;
  typeInto(field, 'typed by hand');
  // the state the control is supposed to mirror moves on
  m.render(<NameField value="Grace" />);
  const shown = (m.q('[data-field]') as HTMLInputElement).value;
  m.unmount();
  return shown;
}

describe('n-control-diverges-from-state (react)', () => {
  it('the reference shows the state it mirrors', () => {
    expect(shownAfterStateMovesOn(Reference)).toBe('Grace');
  });
  it('the violation shows something the state does not say', () => {
    expect(shownAfterStateMovesOn(Violation)).toBe('typed by hand');
  });
});
