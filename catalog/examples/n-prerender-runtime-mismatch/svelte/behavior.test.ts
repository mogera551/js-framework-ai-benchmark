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
import { IDS } from './_ids';

type Mod = { default: unknown; attr: string };

const violations = import.meta.glob<Mod>('./violation-*.svelte', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.svelte', { eager: true });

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
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  it('has ahead-of-time output for every one of them', () => {
    expect(Object.keys(SSR)).toHaveLength(28);
  });

  for (const id of IDS) {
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
