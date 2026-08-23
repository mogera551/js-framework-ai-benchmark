// The behavior test for n-prerender-runtime-mismatch (angular), over all N_ex examples.
//
// The norm: "output produced ahead of time and output produced live differ for
// the same inputs, and the difference is neither reconciled nor reported."
//
// The carrier was measured, not assumed (_probe/ng-hydration.test.ts). In
// Angular, text, a title, a style, an attribute the client does not write and a
// different shape of markup are all reconciled to the client silently. class is
// the one that is not: Angular adopts the element the server left and ADDS its
// own class to whatever class was already there, so the page ends up carrying
// "made-ahead-of-time made-live" — neither answer, and nothing said about it.
//
// The ahead-of-time html comes from ssr-output.json, written by ssr-emit.test.ts
// under vitest.angular-ssr.config.ts.

import { describe, it, expect, vi } from 'vitest';
import '@angular/compiler';
import { Type, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import SSR from './ssr-output.json';
import { IDS } from './_ids';
import { READ_ENV } from './_read-env';

type Mod = { Stamp: Type<unknown> };

const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

async function prerenderThenHydrate(mod: Mod, key: string) {
  const live = () => 'made live';
  const html = (SSR as Record<string, string>)[key];

  // The prerendered document, put on the page the way a browser would receive
  // it — the nghm marker, the ngh attributes and the transfer-state script are
  // all in the body, and Angular needs all three.
  const body = html.replace(/^[\s\S]*<body>/, '').replace(/<\/body>[\s\S]*$/, '');
  document.body.innerHTML = body;

  const reports: unknown[] = [];
  const spyErr = vi.spyOn(console, 'error').mockImplementation((...a) => reports.push(a));
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation((...a) => reports.push(a));

  let app: { destroy: () => void } | undefined;
  try {
    app = await bootstrapApplication(mod.Stamp, {
      providers: [
        provideZonelessChangeDetection(),
        provideClientHydration(),
        { provide: READ_ENV, useValue: live },
      ],
    }) as never;
    await new Promise<void>((r) => setTimeout(r, 10));
  } catch (e) { reports.push(e); }

  const el = document.querySelector('[data-stamp]');
  const shown = el?.getAttribute('class') ?? '(no element)';
  const reported = reports.length;

  try { app?.destroy(); } catch { /* */ }
  spyErr.mockRestore();
  spyWarn.mockRestore();
  document.body.innerHTML = '';
  return { shown, reported };
}

describe('n-prerender-runtime-mismatch (angular) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  it('has ahead-of-time output for every one of them', () => {
    expect(Object.keys(SSR)).toHaveLength(28);
  });

  for (const id of IDS) {
    const v = violations[`./violation-${id}.ts`];
    const r = references[`./reference-${id}.ts`];

    it(`${id}: the reference ends on what the live environment says, with nothing to report`, async () => {
      const out = await prerenderThenHydrate(r, `reference-${id}`);
      expect(out.shown).not.toContain('ahead');
      expect(out.shown).toContain('made-live');
      expect(out.reported).toBe(0);
    }, 30_000);

    it(`${id}: the violation carries the prerendered answer as well, and reports nothing`, async () => {
      const out = await prerenderThenHydrate(v, `violation-${id}`);
      expect(out.shown).toContain('made-ahead-of-time');
      expect(out.reported).toBe(0);
    }, 30_000);
  }
});
