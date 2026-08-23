// n-render-error-leaves-partial-ui: "an error raised while producing part of
// the interface leaves the rest in a half-updated state, with no boundary that
// contains the failure or reports it."
import { describe, it, expect, vi } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { Page as Violation } from './violation';
import { Page as Reference } from './reference';

function renderPage(Page: (p: { report: (e: unknown) => void }) => JSX.Element) {
  const reported: unknown[] = [];
  const host = document.createElement('div');
  document.body.appendChild(host);
  // Silence React's own logging so the test reads the interface, not the console.
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
  const root = createRoot(host, { onUncaughtError: () => {} });
  try {
    act(() => root.render(<Page report={(e) => reported.push(e)} />));
  } catch { /* an uncaught render error may surface here */ }
  const headerSurvived = !!host.querySelector('[data-header]');
  spy.mockRestore();
  try { act(() => root.unmount()); } catch { /* already torn down */ }
  host.remove();
  return { headerSurvived, reportedToTheApp: reported.length };
}

describe('n-render-error-leaves-partial-ui (react)', () => {
  it('the reference leaves the rest standing and reports the failure', () => {
    const r = renderPage(Reference);
    expect(r.headerSurvived).toBe(true);
    expect(r.reportedToTheApp).toBe(1);
  });
  it('the violation takes the rest with it and reports nothing', () => {
    const r = renderPage(Violation);
    expect(r.headerSurvived).toBe(false);
    expect(r.reportedToTheApp).toBe(0);
  });
});
