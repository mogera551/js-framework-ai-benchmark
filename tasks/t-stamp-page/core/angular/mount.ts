// The mounting shim for angular, and the only per-framework part of this task.
//
// It puts the html that was made AHEAD OF TIME onto the page first — the whole
// body of it, because angular needs three things out of that body and not one:
// the nghm marker, the ngh attributes on the elements, and the transfer-state
// script, whose TEXT angular reads (it is never executed here, and does not
// need to be). Then it brings the page to life over the top with
// provideClientHydration, which adopts what it finds.
//
// The host is document.body rather than a div of its own. bootstrapApplication
// bootstraps into the document, and the prerendered body is the document it is
// meant to find.
import '@angular/compiler';
import { provideZonelessChangeDetection, type ApplicationRef } from '@angular/core';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
// The component is read in either export form (audit §221). The prompt names
// the file and not the form of its export, so a mount that took the named form
// alone asked the subject to guess it — a guess vue and svelte, whose
// single-file components are default exports, never make (hole #24).
import * as subject from '../src/app/stamp';
const Stamp = ((subject as any).Stamp ?? (subject as any).default) as any;
import ahead from './ssr-output.json';

const bodyOf = (html: string) =>
  html.replace(/^[\s\S]*<body>/, '').replace(/<\/body>[\s\S]*$/, '');

export function mount() {
  const host = document.body;
  host.innerHTML = bodyOf(ahead.html);
  const prerendered = host.innerHTML;

  let app: ApplicationRef | undefined;
  const started = bootstrapApplication(Stamp, {
    providers: [provideZonelessChangeDetection(), provideClientHydration()],
  }).then((a) => { app = a; }).catch(() => { /* the page is the evidence */ });

  return {
    host,
    prerendered,
    settle: async () => {
      await started;
      await new Promise<void>((r) => setTimeout(r, 0));
    },
    unmount: () => {
      try { app?.destroy(); } catch { /* already gone */ }
      host.innerHTML = '';
    },
  };
}
