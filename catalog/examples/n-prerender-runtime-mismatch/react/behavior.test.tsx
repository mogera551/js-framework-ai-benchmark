// The behavior test for n-prerender-runtime-mismatch, over all N_ex examples.
//
// The norm: "output produced ahead of time and output produced live differ for
// the same inputs, and the difference is neither reconciled nor reported."
//
// The same component is rendered to a string in one environment and hydrated in
// another. The reference ends on what the live environment says with nothing to
// report; every violation keeps the prerendered text and reports nothing, which
// is both halves of the norm failing at once.
//
// React reports a hydration difference through onRecoverableError, and it does
// so asynchronously, so the count is read only after the work has been flushed.
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.

import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { act } from 'react';
import type { JSX } from 'react';

type Mod = { Stamp: (p: { readEnv: () => string }) => JSX.Element };

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

/** Produce the output ahead of time in one environment, hydrate in another. */
async function prerenderThenHydrate(mod: Mod) {
  const ahead = () => 'made ahead of time';
  const live = () => 'made live';

  const host = document.createElement('div');
  host.innerHTML = renderToString(<mod.Stamp readEnv={ahead} />);
  document.body.appendChild(host);

  const reports: unknown[] = [];
  const spy = vi.spyOn(console, 'error').mockImplementation((...a) => { reports.push(a); });
  const root = hydrateRoot(host, <mod.Stamp readEnv={live} />, {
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

describe('n-prerender-runtime-mismatch (react) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference ends on what the live environment says, with nothing to report`, async () => {
      const out = await prerenderThenHydrate(r);
      expect(out.shown).toBe('made live');
      expect(out.reported).toBe(0);
    });

    it(`${id}: the violation keeps the prerendered output and reports nothing`, async () => {
      const out = await prerenderThenHydrate(v);
      expect(out.shown).toBe('made ahead of time');
      expect(out.reported).toBe(0);
    });
  }
});
