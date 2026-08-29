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
import { READ_ENV } from './_read-env';

type Mod = { Stamp: Type<unknown> };

const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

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
      expect(references[`./reference-${i}.ts`], `reference-${i}`).toBeDefined();
    }
    expect(surplus.length, 'authored surplus').toBe(published.length - N_EX);
  });

  it('has ahead-of-time output for every one of them', () => {
    expect(Object.keys(SSR)).toHaveLength(published.length * 2);   // one per violation and per reference
  });

  for (const id of published) {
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
