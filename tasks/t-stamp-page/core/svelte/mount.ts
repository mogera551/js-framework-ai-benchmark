// The mounting shim for svelte, and the only per-framework part of this task.
//
// It puts the html that was made AHEAD OF TIME onto the page first — written by
// the run under vitest.ssr.config.ts, markers and all — and then brings it to
// life over the top with hydrate(), which adopts what it finds instead of
// building it again.
import { hydrate, unmount, tick } from 'svelte';
import Stamp from '../src/lib/Stamp.svelte';
import ahead from './ssr-output.json';

export function mount() {
  const host = document.createElement('div');
  host.innerHTML = ahead.html;
  document.body.appendChild(host);
  const prerendered = host.innerHTML;
  const instance = hydrate(Stamp as never, { target: host });
  return {
    host,
    prerendered,
    settle: async () => { await tick(); await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { try { unmount(instance); } catch { /* already gone */ } host.remove(); },
  };
}
