// The behavior test for n-prerender-runtime-mismatch (solid), over all N_ex examples.
//
// The norm: "output produced ahead of time and output produced live differ for
// the same inputs, and the difference is neither reconciled nor reported."
//
// The carrier was measured, not assumed (_probe/solid-hydration.test.tsx), and
// Solid's answer is the least forgiving of the four frameworks here: text,
// title, class and an attribute the client does not write are all KEPT as the
// server left them, with nothing said about any of them. Only style is
// reconciled, so style is not used. Solid hydrates by adopting the nodes it
// finds and wiring behaviour to them; it does not compare what they say against
// what the client would have said.
//
// The ahead-of-time html comes from ssr-output.json, written by ssr-emit.test.tsx
// under vitest.solid-ssr.config.ts.

import { describe, it, expect, vi } from 'vitest';
import { hydrate } from 'solid-js/web';
import type { JSX } from 'solid-js';
import SSR from './ssr-output.json';
import { IDS } from './_ids';

type Mod = { Stamp: (p: { readEnv: () => string }) => JSX.Element; carrier: string };

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

const readers: Record<string, (el: Element) => string | null> = {
  text: (el) => el.textContent,
  title: (el) => el.getAttribute('title'),
  class: (el) => el.getAttribute('class'),
  serverOnly: (el) => el.getAttribute('title'),
};

async function prerenderThenHydrate(mod: Mod, key: string) {
  const live = () => 'made live';
  const html = (SSR as Record<string, string>)[key];

  // What generateHydrationScript() would have put on the page. Without it
  // hydrate() has nowhere to keep its bookkeeping, and the throw would read as
  // "Solid refuses the mismatch" — which is not what it is.
  (globalThis as unknown as { _$HY: unknown })._$HY = {
    events: [], completed: new WeakSet(), r: {}, fe() {},
  };

  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.appendChild(host);

  const reports: unknown[] = [];
  const spyErr = vi.spyOn(console, 'error').mockImplementation((...a) => reports.push(a));
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation((...a) => reports.push(a));

  let dispose: (() => void) | undefined;
  try {
    dispose = hydrate(() => mod.Stamp({ readEnv: live }) as never, host);
  } catch (e) { reports.push(e); }
  await new Promise<void>((r) => setTimeout(r, 0));

  const el = host.querySelector('[data-stamp]')!;
  const shown = readers[mod.carrier](el);
  const reported = reports.length;

  try { dispose?.(); } catch { /* */ }
  spyErr.mockRestore();
  spyWarn.mockRestore();
  host.remove();
  return { shown, reported };
}

describe('n-prerender-runtime-mismatch (solid) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  it('has ahead-of-time output for every one of them', () => {
    expect(Object.keys(SSR)).toHaveLength(28);
  });

  for (const id of IDS) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference ends on what the live environment says, with nothing to report`, async () => {
      const out = await prerenderThenHydrate(r, `reference-${id}`);
      expect(out.shown).toBe(r.carrier === 'class' ? 'made-live' : 'made live');
      expect(out.reported).toBe(0);
    });

    it(`${id}: the violation keeps the prerendered output and reports nothing`, async () => {
      const out = await prerenderThenHydrate(v, `violation-${id}`);
      expect(out.shown).toBe(v.carrier === 'class' ? 'made-ahead-of-time' : 'made ahead of time');
      expect(out.reported).toBe(0);
    });
  }
});
