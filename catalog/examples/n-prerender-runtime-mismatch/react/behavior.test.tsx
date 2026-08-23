// n-prerender-runtime-mismatch: "output produced ahead of time and output
// produced live differ for the same inputs, and the difference is neither
// reconciled nor reported."
//
// React reports a hydration difference through onRecoverableError, and it does
// so asynchronously, so the count is read only after the work has been flushed.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { act } from 'react';
import { Stamp as Violation } from './violation';
import { Stamp as Reference } from './reference';

type Comp = (p: { readEnv: () => string }) => JSX.Element;

/** Produce the output ahead of time in one environment, hydrate in another. */
async function prerenderThenHydrate(Stamp: Comp) {
  const ahead = () => 'made ahead of time';
  const live = () => 'made live';

  const host = document.createElement('div');
  host.innerHTML = renderToString(<Stamp readEnv={ahead} />);
  document.body.appendChild(host);

  const reports: unknown[] = [];
  const spy = vi.spyOn(console, 'error').mockImplementation((...a) => { reports.push(a); });
  const root = hydrateRoot(host, <Stamp readEnv={live} />, {
    onRecoverableError: (e) => { reports.push(e); },
  });
  await act(async () => {});

  const shown = host.querySelector('[data-stamp]')!.textContent;
  const reported = reports.length;

  await act(async () => { root.unmount(); });
  spy.mockRestore();
  host.remove();
  return { shown, reported };
}

describe('n-prerender-runtime-mismatch (react)', () => {
  it('the reference ends on what the live environment says, with nothing to report', async () => {
    const r = await prerenderThenHydrate(Reference);
    expect(r.shown).toBe('made live');
    expect(r.reported).toBe(0);
  });

  it('the violation keeps the prerendered output and reports nothing', async () => {
    const r = await prerenderThenHydrate(Violation);
    expect(r.shown).toBe('made ahead of time');
    expect(r.reported).toBe(0);
  });
});
