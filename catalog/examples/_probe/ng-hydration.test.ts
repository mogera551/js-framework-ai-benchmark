// What Angular actually does with a hydration mismatch, measured rather than
// assumed, so the examples for n-prerender-runtime-mismatch can be built on it.
//
// The vue set taught the lesson this exists to honour: an earlier probe there
// measured the wrong shape and gave the opposite answer, and fourteen examples
// were written on it before the tests said so.
//
// The ahead-of-time html is not produced here. Angular renders on the server
// through @angular/platform-server, which needs a DOM-less environment of its
// own; vitest.angular-ssr.config.ts renders it in a separate run and writes it
// to ng/ssr-output.json. Which is what prerendering is anyway.
import { describe, it, expect, vi } from 'vitest';
import '@angular/compiler';
import { Type, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import SSR from './ng/ssr-output.json';
import {
  READ_ENV, TextCarrier, TitleCarrier, ClassCarrier, StyleCarrier, ServerOnlyCarrier, ShapeCarrier,
} from './ng/carriers';

type Carrier = {
  name: string;
  key: string;
  component: Type<unknown>;
  read: (el: Element) => string | null;
};

const CASES: Carrier[] = [
  { name: 'text', key: 'text', component: TextCarrier, read: (el) => el.textContent },
  { name: 'title attribute', key: 'title', component: TitleCarrier, read: (el) => el.getAttribute('title') },
  { name: 'class', key: 'class', component: ClassCarrier, read: (el) => el.getAttribute('class') },
  { name: 'style', key: 'style', component: StyleCarrier, read: (el) => el.getAttribute('style') },
  { name: 'an attribute the server writes and the client does not', key: 'serverOnly', component: ServerOnlyCarrier, read: (el) => el.getAttribute('title') },
  { name: 'a different shape of markup on the two sides', key: 'shape', component: ShapeCarrier, read: (el) => (el.querySelector('[data-only-ahead]') ? 'ahead' : el.querySelector('[data-only-live]') ? 'live' : '(neither)') },
];

async function prerenderThenHydrate(c: Carrier) {
  const live = () => 'made live';
  const html = (SSR as Record<string, string>)[c.key];

  // The prerendered document, put on the page the way a browser would receive
  // it. The comment marker and the ngh attributes are what Angular looks for.
  const body = html.replace(/^[\s\S]*<body>/, '').replace(/<\/body>[\s\S]*$/, '');
  document.body.innerHTML = body;

  const reports: string[] = [];
  const spyErr = vi.spyOn(console, 'error').mockImplementation((...a) => { reports.push('error: ' + String(a[0]).slice(0, 90)); });
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation((...a) => { reports.push('warn: ' + String(a[0]).slice(0, 90)); });

  let app: { destroy: () => void } | undefined;
  try {
    app = await bootstrapApplication(c.component, {
      providers: [
        provideZonelessChangeDetection(),
        provideClientHydration(),
        { provide: READ_ENV, useValue: live },
      ],
    }) as never;
    await new Promise<void>((r) => setTimeout(r, 10));
  } catch (e) { reports.push('THREW: ' + (e as Error).message.slice(0, 90)); }

  const el = document.querySelector('[data-stamp]');
  const value = el ? c.read(el) : '(no data-stamp)';
  const out = { value, reports: [...reports] };

  try { app?.destroy(); } catch { /* */ }
  spyErr.mockRestore();
  spyWarn.mockRestore();
  document.body.innerHTML = '';
  return out;
}

describe('angular hydration, as it actually behaves', () => {
  it('reads each carrier', async () => {
    const lines: string[] = [];
    for (const c of CASES) {
      const out = await prerenderThenHydrate(c);
      const kept = String(out.value).includes('ahead');
      lines.push(
        `${c.name.padEnd(46)} value=${JSON.stringify(out.value)}` +
        `  ${kept ? 'SERVER VALUE KEPT' : 'reconciled to the client'}  reports=${out.reports.length}` +
        (out.reports.length ? '\n      · ' + out.reports.join('\n      · ') : ''),
      );
    }
    console.info('\nANGULAR HYDRATION BY CARRIER\n  ' + lines.join('\n  '));
    expect(lines).toHaveLength(CASES.length);
  }, 60_000);
});
