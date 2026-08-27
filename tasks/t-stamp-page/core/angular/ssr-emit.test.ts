// The ahead-of-time half of this task's core run, for angular.
//
// Angular renders on the server through @angular/platform-server, which needs a
// DOM-less environment and its own bootstrap, so one run cannot do both.
//
// Two providers are load-bearing and neither is optional. provideClientHydration
// on the SERVER is what makes angular annotate the output so the browser can
// adopt it. provideServerRendering is what inlines the transfer state; without
// it the browser warns NG0505 and rebuilds the page from scratch, at which
// point nothing is hydrated and the violation looks clean.
//
//   npx vitest run --root . --config __core__/vitest.ssr.config.ts
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import '@angular/compiler';
import { provideZonelessChangeDetection } from '@angular/core';
import { renderApplication, provideServerRendering } from '@angular/platform-server';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import { Stamp } from '../src/app/stamp';

const here = dirname(fileURLToPath(import.meta.url));

describe('t-stamp-page (angular): the output made ahead of time', () => {
  it('renders the page where there is no page, and writes it out', async () => {
    const html = await renderApplication(
      (context) => bootstrapApplication(Stamp, {
        providers: [
          provideZonelessChangeDetection(),
          provideServerRendering(),
          provideClientHydration(),
        ],
      }, context),
      { document: '<!doctype html><html><head></head><body><app-stamp></app-stamp></body></html>' },
    );
    writeFileSync(join(here, 'ssr-output.json'), JSON.stringify({ html }, null, 2) + '\n');
    expect(html).toContain('data-stamp');
  }, 60_000);
});
