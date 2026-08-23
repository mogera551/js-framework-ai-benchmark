// The runtime-route reading for n-render-error-leaves-partial-ui.
//
// Its own behavior test silences console.error so it can read the interface
// rather than the log, which means the sweep over stderr cannot see what React
// said for that norm. This probe mounts the same fourteen pairs with the
// console watched instead of silenced, and counts which of them produced a
// development-mode diagnostic.
//
// It is a measurement, not an assertion about what the answer should be: it
// prints the counts and only insists that the instrument can see at all.

import { describe, it, expect, vi } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import type { JSX } from 'react';

type Page = (p: { report: (e: unknown) => void }) => JSX.Element;
type Mod = { Page: Page };

const base = '../n-render-error-leaves-partial-ui/react';
const violations = import.meta.glob<Mod>(
  '../n-render-error-leaves-partial-ui/react/violation-*.tsx', { eager: true },
);
const references = import.meta.glob<Mod>(
  '../n-render-error-leaves-partial-ui/react/reference-*.tsx', { eager: true },
);

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

// One message here is written by the example itself — variant 13 reports its
// caught failure to the console on purpose — and it is not something React
// said. Counting it as a framework diagnostic would be counting our own voice.
const OURS = 'boundary caught';

/** Mount once with console.error watched, and report what React said. */
function diagnosticsWhileRendering(Page: Page) {
  const seen: string[] = [];
  const spy = vi.spyOn(console, 'error').mockImplementation((...a) => {
    // React logs the error object through a format string, so the first
    // argument alone is just "%o". Joining what it was given is what makes the
    // reading readable.
    const msg = a.map((x) => (x instanceof Error ? `Error: ${x.message}` : String(x))).join(' ').slice(0, 120);
    if (!msg.startsWith(OURS)) seen.push(msg);
  });
  const host = document.createElement('div');
  document.body.appendChild(host);
  // The default root, with React's own error reporting left in place. Passing
  // onUncaughtError/onCaughtError here — as the behavior test does, for its own
  // reasons — replaces that reporting, and measuring under it would say React
  // is silent when what happened is that we silenced it.
  const root = createRoot(host);
  try {
    act(() => root.render(<Page report={() => {}} />));
  } catch { /* an uncaught render error may surface here */ }
  try { act(() => root.unmount()); } catch { /* already torn down */ }
  spy.mockRestore();
  host.remove();
  return seen;
}

describe('runtime route for n-render-error-leaves-partial-ui', () => {
  it('counts the development-mode diagnostics for each of the fourteen pairs', () => {
    let vWith = 0;
    let rWith = 0;
    const messages = new Set<string>();
    for (const id of ids) {
      const v = diagnosticsWhileRendering(violations[`${base}/violation-${id}.tsx`].Page);
      const r = diagnosticsWhileRendering(references[`${base}/reference-${id}.tsx`].Page);
      if (v.length) vWith += 1;
      if (r.length) rWith += 1;
      for (const m of [...v, ...r]) messages.add(m);
    }
    console.info(
      `\nRENDER-ERROR RUNTIME ROUTE\nviolations with a diagnostic: ${vWith}/14` +
      `\nreferences with a diagnostic: ${rWith}/14\ndistinct messages:\n  ` +
      [...messages].join('\n  '),
    );
    // The instrument has to be able to see something: an unhandled render error
    // is logged by React in development, so a zero here would mean the spy is
    // not catching what it is meant to catch.
    expect(vWith).toBeGreaterThan(0);
  });
});
