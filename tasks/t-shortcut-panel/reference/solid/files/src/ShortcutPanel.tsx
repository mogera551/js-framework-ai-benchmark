// The reference implementation of t-shortcut-panel for solid.
//
// onCleanup inside the effect is what takes the listener off: it runs before
// the effect's next execution and again when the owner is disposed, which
// covers both closing the panel and unmounting the component.
import { createEffect, createSignal, onCleanup, Show } from 'solid-js';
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
    onCleanup(() => window.removeEventListener('keydown', onKey));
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
