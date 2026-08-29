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

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

// §5.2-I: the conformance SAMPLE is "the first N_ex valid examples in the order
// the catalog publishes them", frozen with the catalog (§9-4). It is not the count
// of files present: examples authored beyond it are the SURPLUS the repair route
// promotes from, sized by n_surplus and ordered by example_order, both registered
// in catalog/classification.json. Asserting the file count is N_ex would make the
// surplus unauthorable by the test that has to validate it.
const N_EX = 14;
const idOf = (k: string) => k.slice(k.lastIndexOf('-') + 1, k.lastIndexOf('.'));
const published = Object.keys(violations).sort().map(idOf);   // byte-wise = example_order
const sample = published.slice(0, N_EX);
const surplus = published.slice(N_EX);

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
  it('the conformance sample is the first N_ex in the published order', () => {
    expect(published.length).toBeGreaterThanOrEqual(N_EX);
    expect(sample).toHaveLength(N_EX);
    expect(Object.keys(references)).toHaveLength(published.length);
  });

  it('every authored example is paired with a reference, surplus included', () => {
    // §5.2-I promotes "the next VALID example" in the published order, so the
    // surplus is validated here beside the sample rather than at the moment the
    // repair route reaches for it and finds out.
    for (const i of published) {
      expect(references[`./reference-${i}.tsx`], `reference-${i}`).toBeDefined();
    }
    expect(surplus.length, 'authored surplus').toBe(published.length - N_EX);
  });

  for (const id of published) {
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
