// Reads every candidate subject under React 18 and prints what it saw, so the
// two readings can be compared. Same subjects file as the current-version
// probe next door; only the React underneath is different.
import { describe, it } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { SUBJECTS } from '../_probe/subjects';

describe('version-boundary candidates under React 18', () => {
  it('reads each candidate', () => {
    const out: string[] = [];
    for (const s of SUBJECTS) {
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = createRoot(host);
      let error = '';
      try {
        act(() => { root.render(<s.Subject />); });
      } catch (e) {
        error = `THREW: ${(e as Error).message}`;
      }
      const whileMounted = error || s.read(host);
      try { act(() => root.unmount()); } catch { /* already gone */ }
      const afterUnmount = error || (s.afterUnmount ? s.read(host) : whileMounted);
      host.remove();
      out.push(`${s.key} | ${s.what} | ${s.afterUnmount ? afterUnmount : whileMounted}`);
    }
    console.info('\nREACT 18\n' + out.join('\n'));
  });
});
