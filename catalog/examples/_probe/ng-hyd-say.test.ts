// What exactly does Angular say when the class carrier is hydrated over a
// prerendered class it does not match? The behavior test counted one report per
// violation; a count is not a finding until the words are read.
import { describe, it, expect, vi } from 'vitest';
import '@angular/compiler';
import { Type, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import SSR from '../n-prerender-runtime-mismatch/angular/ssr-output.json';
import { READ_ENV } from '../n-prerender-runtime-mismatch/angular/_read-env';
import { Stamp as Violation } from '../n-prerender-runtime-mismatch/angular/violation-01';
import { Stamp as Reference } from '../n-prerender-runtime-mismatch/angular/reference-01';

async function read(component: Type<unknown>, key: string) {
  const html = (SSR as Record<string, string>)[key];
  document.body.innerHTML = html.replace(/^[\s\S]*<body>/, '').replace(/<\/body>[\s\S]*$/, '');
  const said: string[] = [];
  const spyErr = vi.spyOn(console, 'error').mockImplementation((...a) => { said.push('error: ' + String(a[0]).slice(0, 200)); });
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation((...a) => { said.push('warn: ' + String(a[0]).slice(0, 200)); });
  let app: { destroy: () => void } | undefined;
  try {
    app = await bootstrapApplication(component, {
      providers: [
        provideZonelessChangeDetection(),
        provideClientHydration(),
        { provide: READ_ENV, useValue: () => 'made live' },
      ],
    }) as never;
    await new Promise<void>((r) => setTimeout(r, 10));
  } catch (e) { said.push('THREW: ' + (e as Error).message.slice(0, 200)); }
  const shown = document.querySelector('[data-stamp]')?.getAttribute('class') ?? '(none)';
  try { app?.destroy(); } catch { /* */ }
  spyErr.mockRestore();
  spyWarn.mockRestore();
  document.body.innerHTML = '';
  return { shown, said };
}

describe('what angular says about the class carrier', () => {
  it('on the violation', async () => {
    const out = await read(Violation, 'violation-01');
    console.info('\nVIOLATION 01\n  class = ' + JSON.stringify(out.shown) + '\n  said  = ' + JSON.stringify(out.said, null, 2));
    expect(true).toBe(true);
  }, 30_000);

  it('on the reference', async () => {
    const out = await read(Reference, 'reference-01');
    console.info('\nREFERENCE 01\n  class = ' + JSON.stringify(out.shown) + '\n  said  = ' + JSON.stringify(out.said, null, 2));
    expect(true).toBe(true);
  }, 30_000);
});
