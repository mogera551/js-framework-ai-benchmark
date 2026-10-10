// The mounting shim for react, and the only per-framework part of this task.
//
// It does not render the component onto an empty page. It puts the html that
// was made AHEAD OF TIME onto the page first — read from ssr-output.json, which
// the run under vitest.ssr.config.ts wrote by rendering the same component in a
// process with no browser in it — and then brings it to life over the top. That
// is what hydration is, and it is the only arrangement in which the two sides
// can genuinely disagree.
import { createElement } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
// The component is read in either export form (audit §221). The prompt names
// the file and not the form of its export, so a mount that took the named form
// alone asked the subject to guess it — a guess vue and svelte, whose
// single-file components are default exports, never make (hole #24).
import * as subject from '../src/Stamp';
const Stamp = ((subject as any).Stamp ?? (subject as any).default) as any;
import ahead from './ssr-output.json';

export function mount() {
  const host = document.createElement('div');
  host.innerHTML = ahead.html;
  document.body.appendChild(host);
  const prerendered = host.innerHTML;
  // React reports a difference through onRecoverableError. Nothing here reads
  // it: what this task asks is what the page ENDS UP SAYING, and a report that
  // is followed by the right answer is not a violation of anything.
  const root: Root = hydrateRoot(host, createElement(Stamp), {
    onRecoverableError: () => { /* the page is the evidence */ },
  });
  return {
    host,
    prerendered,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { root.unmount(); host.remove(); },
  };
}
