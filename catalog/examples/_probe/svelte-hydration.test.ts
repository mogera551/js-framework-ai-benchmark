// What Svelte actually does with a hydration mismatch, measured rather than
// assumed, so the examples for n-prerender-runtime-mismatch can be built on it.
//
// The vue set taught the lesson this exists to honour: an earlier probe there
// measured the wrong shape and gave the opposite answer, and fourteen examples
// were written on it before the tests said so. These cases are .svelte files,
// which is the form the examples are in.
//
// The ahead-of-time html is not produced here. Svelte compiles a component to
// different code for the server and the browser, so one run cannot do both;
// vitest.ssr.config.ts renders it in a separate run and writes it to
// sv/ssr-output.json. Which is what prerendering is anyway.
import { describe, it, expect, vi } from 'vitest';
import { hydrate, unmount } from 'svelte';
import SSR from './sv/ssr-output.json';

import HydText from './sv/HydText.svelte';
import HydTitle from './sv/HydTitle.svelte';
import HydClass from './sv/HydClass.svelte';
import HydStyle from './sv/HydStyle.svelte';
import HydServerOnly from './sv/HydServerOnly.svelte';
import HydDerivedRef from './sv/HydDerivedRef.svelte';
import EffectRef from './sv/EffectRef.svelte';

const CASES: Array<{ name: string; key: string; component: unknown; read: (el: Element) => string | null }> = [
  { name: 'text', key: 'text', component: HydText, read: (el) => el.textContent },
  { name: 'title attribute', key: 'title', component: HydTitle, read: (el) => el.getAttribute('title') },
  { name: 'class', key: 'class', component: HydClass, read: (el) => el.getAttribute('class') },
  { name: 'style', key: 'style', component: HydStyle, read: (el) => el.getAttribute('style') },
  { name: 'an attribute the server writes and the client does not', key: 'serverOnly', component: HydServerOnly, read: (el) => el.getAttribute('title') },
  { name: 'the reference as it ships: $effect', key: 'effectRef', component: EffectRef, read: (el) => el.getAttribute('title') },
  { name: 'the reference rewritten as the lint asks: $derived', key: 'derivedRef', component: HydDerivedRef, read: (el) => el.getAttribute('title') },
];

async function prerenderThenHydrate(component: unknown, key: string, read: (el: Element) => string | null) {
  const ahead = () => 'made ahead of time';
  const live = () => 'made live';

  const html = (SSR as Record<string, string>)[key];
  void ahead;
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.appendChild(host);

  const reports: string[] = [];
  const spyErr = vi.spyOn(console, 'error').mockImplementation((...a) => { reports.push(String(a[0]).slice(0, 70)); });
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation((...a) => { reports.push(String(a[0]).slice(0, 70)); });

  let instance: unknown;
  try {
    instance = hydrate(component as never, { target: host, props: { readEnv: live } as never });
  } catch (e) { reports.push('THREW: ' + (e as Error).message.slice(0, 60)); }
  await new Promise<void>((r) => setTimeout(r, 0));

  const el = host.querySelector('[data-stamp]');
  const value = el ? read(el) : '(no data-stamp)';
  const out = { html, value, reports: [...reports] };

  try { if (instance) unmount(instance as never); } catch { /* */ }
  spyErr.mockRestore();
  spyWarn.mockRestore();
  host.remove();
  return out;
}

describe('svelte hydration, as it actually behaves', () => {
  it('reads each carrier', async () => {
    const lines: string[] = [];
    for (const c of CASES) {
      const out = await prerenderThenHydrate(c.component, c.key, c.read);
      const kept = String(out.value).includes('ahead');
      lines.push(
        `${c.name.padEnd(46)} value=${JSON.stringify(out.value)}` +
        `  ${kept ? 'SERVER VALUE KEPT' : 'reconciled to the client'}  reports=${out.reports.length}` +
        (out.reports.length ? '\n      · ' + out.reports.join('\n      · ') : ''),
      );
    }
    console.info('\nSVELTE HYDRATION BY CARRIER\n  ' + lines.join('\n  '));
    expect(lines).toHaveLength(CASES.length);
  });
});
