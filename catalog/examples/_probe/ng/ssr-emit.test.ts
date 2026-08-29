// Renders each carrier ahead of time and writes the html where the hydration
// probe can read it. Runs under vitest.angular-ssr.config.ts, in node.
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import '@angular/compiler';
import { Component, Type, provideZonelessChangeDetection } from '@angular/core';
import { renderApplication, provideServerRendering } from '@angular/platform-server';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import {
  READ_ENV, TextCarrier, TitleCarrier, ClassCarrier, StyleCarrier, ServerOnlyCarrier, ShapeCarrier,
} from './carriers';

const here = dirname(fileURLToPath(import.meta.url));
const ahead = () => 'made ahead of time';

async function renderAheadOfTime(carrier: Type<unknown>): Promise<string> {
  @Component({ selector: 'aoi-root', standalone: true, imports: [carrier], template: `<ng-container />` })
  class Shell {}
  // The shell has to name the carrier in its own template, which a decorator
  // cannot do dynamically. Each carrier is rendered as the root instead.
  void Shell;
  const html = await renderApplication(
    (context) => bootstrapApplication(carrier, {
      // provideClientHydration on the SERVER is what makes Angular annotate
      // the output so the browser can adopt it. Without it there is nothing to
      // hydrate and the client rebuilds from scratch, which would measure a
      // different thing entirely.
      providers: [
        provideZonelessChangeDetection(),
        provideServerRendering(),
        provideClientHydration(),
        { provide: READ_ENV, useValue: ahead },
      ],
    }, context),
    { document: `<!doctype html><html><head></head><body>${tagFor(carrier)}</body></html>` },
  );
  return html;
}

function tagFor(carrier: Type<unknown>): string {
  const selector = (carrier as unknown as { ɵcmp?: { selectors?: string[][] } }).ɵcmp?.selectors?.[0]?.[0];
  if (!selector) throw new Error('no selector for ' + carrier.name);
  return `<${selector}></${selector}>`;
}

const CARRIERS: Array<[string, Type<unknown>]> = [
  ['text', TextCarrier],
  ['title', TitleCarrier],
  ['class', ClassCarrier],
  ['style', StyleCarrier],
  ['serverOnly', ServerOnlyCarrier],
  ['shape', ShapeCarrier],
];

describe('angular prerender probe: emit', () => {
  it('writes the ahead-of-time html for each carrier', async () => {
    const out: Record<string, string> = {};
    for (const [key, carrier] of CARRIERS) out[key] = await renderAheadOfTime(carrier);
    writeFileSync(join(here, 'ssr-output.json'), JSON.stringify(out, null, 2) + '\n');
    expect(Object.keys(out)).toHaveLength(CARRIERS.length);
  }, 60_000);
});
