// NOT A DELIVERABLE. The negative control for t-live-count in solid: the effect
// that subscribes throws away the function subscribe handed back, so the
// subscription outlives the panel it was made for. That is
// n-subscription-outlives-view exactly.
import { createEffect, createSignal, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { pulse, subscribe } from './lib/feed';

export function LiveCount(): JSX.Element {
  const [open, setOpen] = createSignal(false);
  const [count, setCount] = createSignal(0);

  createEffect(() => {
    if (!open()) return;
    subscribe(() => setCount((n) => n + 1));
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
