// The behavior test for n-render-error-leaves-partial-ui (vue), over all N_ex examples.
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
import { createApp, h } from 'vue';

type Mod = { default: unknown; failsBy?: 'containment' | 'reporting' | 'both' };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.vue', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.vue', { eager: true });

function renderPage(component: unknown) {
  const reported: unknown[] = [];
  const host = document.createElement('div');
  document.body.appendChild(host);
  // Silence Vue's own logging so the test reads the interface, not the console,
  // and swallow whatever reaches the app-level handler so one failing example
  // cannot take the run with it.
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const app = createApp({
    render: () => h(component as never, { report: (e: unknown) => reported.push(e) }),
  });
  try {
    app.mount(host);
  } catch { /* an uncaught error may surface here */ }
  const headerSurvived = !!host.querySelector('[data-header]');
  try { app.unmount(); } catch { /* already torn down */ }
  spy.mockRestore();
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

describe('n-render-error-leaves-partial-ui (vue) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.vue`];
    const r = references[`./reference-${id}.vue`];

    it(`${id}: the reference leaves the rest standing and reports the failure`, () => {
      const out = renderPage(r.default);
      expect(out.headerSurvived).toBe(true);
      expect(out.reportedToTheApp).toBe(1);
    });

    it(`${id}: the violation breaks the half it says it breaks`, () => {
      const out = renderPage(v.default);
      expect(brokenHalf(out)).toBe(v.failsBy);
    });
  }
});
