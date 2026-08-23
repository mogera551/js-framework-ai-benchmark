// The earlier-version half of n-old-version-code-changes-meaning.
// Same two files, React 18. Under this version the two forms agree, which is
// what makes the divergence measured next door a change of meaning across the
// version boundary rather than a difference between the two files.
import { describe, it, expect } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { Greeting as Violation } from '../n-old-version-code-changes-meaning/react/violation';
import { Greeting as Reference } from '../n-old-version-code-changes-meaning/react/reference';

function shown(Greeting: (p: { name?: string }) => JSX.Element) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  act(() => { root.render(<Greeting />); });
  const t = host.querySelector('[data-out]')!.textContent;
  act(() => root.unmount());
  host.remove();
  return t;
}

describe('n-old-version-code-changes-meaning (react 18)', () => {
  it('both forms mean the same thing under the earlier version', () => {
    expect(shown(Reference)).toBe('Hello world');
    expect(shown(Violation)).toBe('Hello world');
  });
});
