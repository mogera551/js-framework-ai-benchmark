// The mounting shim for vue, and the only per-framework part of this task.
//
// It puts the html that was made AHEAD OF TIME onto the page first — read from
// ssr-output.json, which the run under vitest.ssr.config.ts wrote by rendering
// the same component in a process with no browser in it — and then brings it to
// life over the top with createSSRApp, which is vue's hydrating mount.
import { createSSRApp } from 'vue';
import { nextTick } from 'vue';
import Stamp from '../src/Stamp.vue';
import ahead from './ssr-output.json';

export function mount() {
  const host = document.createElement('div');
  host.innerHTML = ahead.html;
  document.body.appendChild(host);
  const prerendered = host.innerHTML;
  const app = createSSRApp(Stamp);
  app.mount(host);
  return {
    host,
    prerendered,
    settle: async () => { await nextTick(); await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}
