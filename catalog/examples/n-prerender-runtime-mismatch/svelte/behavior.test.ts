// The behavior test for n-prerender-runtime-mismatch (svelte), over all N_ex examples.
//
// The norm: "output produced ahead of time and output produced live differ for
// the same inputs, and the difference is neither reconciled nor reported."
//
// The carrier was measured, not assumed (_probe/svelte-hydration.test.ts).
// Svelte patches a differing text, title, class or style to the client's value
// silently, so none of those violates this norm — the difference IS resolved.
// What it leaves alone is an attribute the prerendered output carries and the
// live output does not, and it says nothing about that. All fourteen use it.
//
// The ahead-of-time html comes from ssr-output.json, written by ssr-emit.test.ts
// under vitest.ssr.config.ts. Svelte compiles a component to different code for
// the server and the browser, so one run cannot do both — which is what
// prerendering is anyway.

import { describe, it, expect, vi } from 'vitest';
import { hydrate, unmount } from 'svelte';
import SSR from './ssr-output.json';

type Mod = { default: unknown; attr: string };

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

// §5.2-I: the conformance SAMPLE is "the first N_ex valid examples in the order
// the catalog publishes them", frozen with the catalog (§9-4). It is not the count
// of files present: examples authored beyond it are the SURPLUS the repair route
// promotes from, sized by n_surplus and ordered by example_order, both registered
// in catalog/classification.json. The list this file used to import from _ids.ts
// was hand-written, so it could not have known a surplus existed.
const N_EX = 14;
const idOf = (k: string) => k.slice(k.lastIndexOf('-') + 1, k.lastIndexOf('.'));
const published = Object.keys(violations).sort().map(idOf);   // byte-wise = example_order
const sample = published.slice(0, N_EX);
const surplus = published.slice(N_EX);

async function prerenderThenHydrate(mod: Mod, key: string) {
  const live = () => 'made live';

  const html = (SSR as Record<string, string>)[key];
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.appendChild(host);

  const reports: unknown[] = [];
  const spyErr = vi.spyOn(console, 'error').mockImplementation((...a) => reports.push(a));
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation((...a) => reports.push(a));

  let instance: unknown;
  try {
    instance = hydrate(mod.default as never, { target: host, props: { readEnv: live } as never });
  } catch (e) { reports.push(e); }
  await new Promise<void>((r) => setTimeout(r, 0));

  const el = host.querySelector('[data-stamp]')!;
  const shown = el.getAttribute(mod.attr);
  const reported = reports.length;

  try { if (instance) unmount(instance as never); } catch { /* */ }
  spyErr.mockRestore();
  spyWarn.mockRestore();
  host.remove();
  return { shown, reported };
}

describe('n-prerender-runtime-mismatch (svelte) — all N_ex examples', () => {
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
      expect(references[`./reference-${i}.svelte`], `reference-${i}`).toBeDefined();
    }
    expect(surplus.length, 'authored surplus').toBe(published.length - N_EX);
  });

  it('has ahead-of-time output for every one of them', () => {
    expect(Object.keys(SSR)).toHaveLength(published.length * 2);   // one per violation and per reference
  });

  for (const id of published) {
    const v = violations[`./violation-${id}.svelte`];
    const r = references[`./reference-${id}.svelte`];

    it(`${id}: the reference ends on what the live environment says, with nothing to report`, async () => {
      const out = await prerenderThenHydrate(r, `reference-${id}`);
      expect(out.shown).toBe('made live');
      expect(out.reported).toBe(0);
    });

    it(`${id}: the violation keeps the prerendered output and reports nothing`, async () => {
      const out = await prerenderThenHydrate(v, `violation-${id}`);
      expect(out.shown).toBe('made ahead of time');
      expect(out.reported).toBe(0);
    });
  }
});
