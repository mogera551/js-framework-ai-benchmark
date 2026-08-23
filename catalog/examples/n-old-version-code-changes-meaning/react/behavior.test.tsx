// n-old-version-code-changes-meaning, read under the CURRENT version.
// The norm: "code written against an earlier version of the framework runs
// without error under the current one but behaves differently."
//
// The other half of the evidence - that both forms agree under the earlier
// version - is measured by _v18/under-18.test.tsx, which runs the same two
// files against React 18.
import { describe, it, expect } from 'vitest';
import { mount } from '../../_harness';
import { Greeting as Violation } from './violation';
import { Greeting as Reference } from './reference';

function shown(Greeting: (p: { name?: string }) => JSX.Element) {
  const m = mount(<Greeting />);
  const t = m.q('[data-out]')!.textContent;
  m.unmount();
  return t;
}

describe('n-old-version-code-changes-meaning (react, current version)', () => {
  it('the reference means the same thing here', () => {
    expect(shown(Reference)).toBe('Hello world');
  });
  it('the violation runs without error and means something else', () => {
    expect(shown(Violation)).toBe('Hello (nothing)');
  });
});
