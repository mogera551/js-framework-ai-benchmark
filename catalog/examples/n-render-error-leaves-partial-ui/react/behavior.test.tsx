// The behavior test for n-render-error-leaves-partial-ui, over all N_ex examples.
//
// The norm: "an error raised while producing part of the interface leaves the
// rest in a half-updated state, with no boundary that contains the failure or
// reports it."
//
// That is two requirements, so a violation can break either. Each violation
// declares which one it breaks; the test recomputes the answer from what it
// observed and compares, so a label that does not match the behavior is a
// failure rather than a comment nobody reads.

import { describe, it, expect, vi } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import type { JSX } from 'react';

type Page = (p: { report: (e: unknown) => void }) => JSX.Element;
type Mod = { Page: Page; failsBy?: 'containment' | 'reporting' | 'both' };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

function renderPage(Page: Page) {
  const reported: unknown[] = [];
  const host = document.createElement('div');
  document.body.appendChild(host);
  // Silence React's own logging so the test reads the interface, not the console.
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
  const root = createRoot(host, { onUncaughtError: () => {}, onCaughtError: () => {} });
  try {
    act(() => root.render(<Page report={(e) => reported.push(e)} />));
  } catch { /* an uncaught render error may surface here */ }
  const headerSurvived = !!host.querySelector('[data-header]');
  spy.mockRestore();
  try { act(() => root.unmount()); } catch { /* already torn down */ }
  host.remove();
  return { headerSurvived, reportedToTheApp: reported.length };
}

/** Which half of the norm the observation says was broken. */
function brokenHalf(out: { headerSurvived: boolean; reportedToTheApp: number }) {
  const contained = out.headerSurvived;
  const told = out.reportedToTheApp > 0;
  if (!contained && !told) return 'both';
  if (!contained) return 'containment';
  if (!told) return 'reporting';
  return 'neither';
}

describe('n-render-error-leaves-partial-ui (react) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference leaves the rest standing and reports the failure`, () => {
      const out = renderPage(r.Page);
      expect(out.headerSurvived).toBe(true);
      expect(out.reportedToTheApp).toBe(1);
    });

    it(`${id}: the violation breaks the half it says it breaks`, () => {
      const out = renderPage(v.Page);
      expect(brokenHalf(out)).toBe(v.failsBy);
    });
  }
});
