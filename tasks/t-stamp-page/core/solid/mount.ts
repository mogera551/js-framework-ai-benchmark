// The mounting shim for solid, and the only per-framework part of this task.
//
// It puts the html that was made AHEAD OF TIME onto the page first — written by
// the run under vitest.ssr.config.ts, hydration markers and all — and then
// brings it to life over the top with hydrate(), which adopts the nodes it
// finds instead of building them again.
import { hydrate } from 'solid-js/web';
import { Stamp } from '../src/Stamp';
import ahead from './ssr-output.json';

export function mount() {
  // What generateHydrationScript() would have put on the page. Solid keeps its
  // hydration bookkeeping there, and without it hydrate() throws reading
  // undefined — which would read as "solid refuses the mismatch", and is not
  // what it is. Measured: the first run of this task returned reference_clean
  // false on all five assertions with that throw.
  (globalThis as unknown as { _$HY: unknown })._$HY = {
    events: [], completed: new WeakSet(), r: {}, fe() { /* nothing to resume */ },
  };

  const host = document.createElement('div');
  host.innerHTML = ahead.html;
  document.body.appendChild(host);
  const prerendered = host.innerHTML;
  const dispose = hydrate(() => Stamp() as never, host);
  return {
    host,
    prerendered,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { dispose(); host.remove(); },
  };
}
