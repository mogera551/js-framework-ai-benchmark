// The ahead-of-time half of this norm.
//
// Angular renders on the server through @angular/platform-server, which needs a
// DOM-less environment and its own bootstrap, so one run cannot do both. This
// runs under vitest.angular-ssr.config.ts, renders every example ahead of time,
// and writes the html where the behavior test can read it.
//
// Two providers are load-bearing and neither is optional. provideClientHydration
// on the SERVER is what makes Angular annotate the output so the browser can
// adopt it. provideServerRendering is what inlines the transfer state; without
// it the browser warns NG0505 and rebuilds the page from scratch, at which
// point nothing is hydrated and every example looks clean.
//
//   npx vitest run --config vitest.angular-ssr.config.ts
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import '@angular/compiler';
import { Type, provideZonelessChangeDetection } from '@angular/core';
import { renderApplication, provideServerRendering } from '@angular/platform-server';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import { READ_ENV } from './_read-env';

const here = dirname(fileURLToPath(import.meta.url));
const ahead = () => 'made ahead of time';

type Mod = { Stamp: Type<unknown> };
const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

/** The tag a component answers to, read off the component itself. Each example
    has its own, so the document handed to the server renderer has to be built
    rather than fixed. */
function tagFor(component: Type<unknown>): string {
  const selector = (component as unknown as { ɵcmp?: { selectors?: string[][] } }).ɵcmp?.selectors?.[0]?.[0];
  if (!selector) throw new Error('no selector on ' + component.name);
  return selector;
}

async function renderAheadOfTime(component: Type<unknown>): Promise<string> {
  const tag = tagFor(component);
  return renderApplication(
    (context) => bootstrapApplication(component, {
      providers: [
        provideZonelessChangeDetection(),
        provideServerRendering(),
        provideClientHydration(),
        { provide: READ_ENV, useValue: ahead },
      ],
    }, context),
    { document: `<!doctype html><html><head></head><body><${tag}></${tag}></body></html>` },
  );
}

describe('n-prerender-runtime-mismatch (angular): emit the ahead-of-time output', () => {
  it('renders every authored example and writes them out', async () => {
    const out: Record<string, string> = {};
    for (const [file, mod] of [...Object.entries(violations), ...Object.entries(references)]) {
      const key = file.replace('./', '').replace('.ts', '');
      out[key] = await renderAheadOfTime(mod.Stamp);
    }
    writeFileSync(join(here, 'ssr-output.json'), JSON.stringify(out, null, 2) + '\n');
    // §5.2-I: the count is whatever is AUTHORED - the conformance sample plus
    // the surplus its repair route promotes from - and not 2 x N_ex. A literal
    // here would make the surplus unemittable, and the behavior test would then
    // read a page that was never prerendered.
    expect(Object.keys(out)).toHaveLength(
      Object.keys(violations).length + Object.keys(references).length);
  }, 120_000);
});
