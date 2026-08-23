// The behavior test for n-render-error-leaves-partial-ui (solid), over all N_ex examples.
//
// The norm: "an error raised while producing part of the interface leaves the
// rest in a half-updated state, with no boundary that contains the failure or
// reports it."
//
// That is two requirements, so a violation can break either. Each violation
// declares which one it breaks; the test recomputes the answer from what it
// observed and compares, so a label that does not match the behavior is a
// failure rather than a comment nobody reads.
//
// Solid's containment is <ErrorBoundary fallback={(err, reset) => ...}>, where
// the fallback is both what to show and where the error is handed over — the
// opposite arrangement from Svelte, which separates the two.

import { describe, it, expect, vi } from 'vitest';
import { render } from 'solid-js/web';
import type { JSX } from 'solid-js';

type Page = (p: { report: (e: unknown) => void }) => JSX.Element;
type Mod = { Page: Page; failsBy?: 'containment' | 'reporting' | 'both' };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

async function renderPage(Page: Page) {
  const reported: unknown[] = [];
  const host = document.createElement('div');
  document.body.appendChild(host);
  // Silence Solid's own logging so the test reads the interface, not the
  // console. Nothing is installed that would tell Solid the error is handled —
  // that is the thing under measurement.
  const spyErr = vi.spyOn(console, 'error').mockImplementation(() => {});
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  let dispose: (() => void) | undefined;
  try {
    dispose = render(() => Page({ report: (e) => reported.push(e) }), host);
  } catch { /* an uncaught error may surface here */ }
  await new Promise<void>((r) => setTimeout(r, 0));
  const headerSurvived = !!host.querySelector('[data-header]');
  try { dispose?.(); } catch { /* already torn down */ }
  spyErr.mockRestore();
  spyWarn.mockRestore();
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

describe('n-render-error-leaves-partial-ui (solid) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference leaves the rest standing and reports the failure`, async () => {
      const out = await renderPage(r.Page);
      expect(out.headerSurvived).toBe(true);
      expect(out.reportedToTheApp).toBe(1);
    });

    it(`${id}: the violation breaks the half it says it breaks`, async () => {
      const out = await renderPage(v.Page);
      expect(brokenHalf(out)).toBe(v.failsBy);
    });
  }
});
