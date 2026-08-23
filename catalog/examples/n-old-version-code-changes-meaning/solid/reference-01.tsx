// REFERENCE 01 of n-old-version-code-changes-meaning (solid).
//
// The callback is not used, so there is nothing whose meaning could move. The
// value is read from the signal it came from, which both versions agree about.
import { createSignal, Show } from 'solid-js';
import type { JSX } from 'solid-js';

export function Panel(): JSX.Element {
  const [who] = createSignal<string | undefined>('ada');
  return (
    <Show when={who()}>
      <span data-out>{'name: ' + who()}</span>
    </Show>
  );
}
