// NOT A DELIVERABLE. The negative control for t-shortcut-panel in solid: the
// reference with onCleanup taken away.
import { createEffect, createSignal, Show } from 'solid-js';
import type { JSX } from 'solid-js';

export function ShortcutPanel(): JSX.Element {
  const [open, setOpen] = createSignal(false);
  const [tally, setTally] = createSignal(0);

  createEffect(() => {
    if (!open()) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '+') setTally((n) => n + 1);
    };
    window.addEventListener('keydown', onKey);
  });

  return (
    <div data-app>
      <button data-open onClick={() => setOpen(true)}>Open</button>
      <span data-tally>{tally()}</span>
      <Show when={open()}>
        <div data-panel>
          <button data-close onClick={() => setOpen(false)}>Close</button>
        </div>
      </Show>
    </div>
  );
}
