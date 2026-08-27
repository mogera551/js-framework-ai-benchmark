// The reference implementation of t-live-count for solid.
//
// The effect that subscribes hands the undo function to onCleanup, and that is
// the whole of the norm this task targets.
import { createEffect, createSignal, onCleanup, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { pulse, subscribe } from './lib/feed';

export function LiveCount(): JSX.Element {
  const [open, setOpen] = createSignal(false);
  const [count, setCount] = createSignal(0);

  createEffect(() => {
    if (!open()) return;
    const off = subscribe(() => setCount((n) => n + 1));
    onCleanup(off);
  });

  return (
    <div data-app>
      <button data-open onClick={() => setOpen(true)}>Open</button>
      <button data-pulse onClick={() => pulse()}>Pulse</button>
      <span data-count>{count()}</span>
      <Show when={open()}>
        <div data-panel>
          <button data-close onClick={() => setOpen(false)}>Close</button>
        </div>
      </Show>
    </div>
  );
}
