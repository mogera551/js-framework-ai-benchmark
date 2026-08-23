// Reads every candidate subject under the CURRENT React and prints what it saw.
// This is a measurement, not an assertion: it exists so that the examples for
// n-old-version-code-changes-meaning are chosen from behavior that was observed
// rather than from a changelog.
import { describe, it } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { SUBJECTS } from './subjects';

describe('version-boundary candidates under the current React', () => {
  it('reads each candidate', () => {
    const out: string[] = [];
    for (const s of SUBJECTS) {
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = createRoot(host, { onUncaughtError: () => {} });
      let error = '';
      try {
        act(() => root.render(<s.Subject />));
      } catch (e) {
        error = `THREW: ${(e as Error).message}`;
      }
      const whileMounted = error || s.read(host);
      try { act(() => root.unmount()); } catch { /* already gone */ }
      const afterUnmount = error || (s.afterUnmount ? s.read(host) : whileMounted);
      host.remove();
      out.push(`${s.key} | ${s.what} | ${s.afterUnmount ? afterUnmount : whileMounted}`);
    }
    console.info('\nCURRENT\n' + out.join('\n'));
  });
});
