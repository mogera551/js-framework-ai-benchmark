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
