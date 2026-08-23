// VIOLATION 01 of n-old-version-code-changes-meaning (solid) — a non-keyed
// <Show> whose callback child treats its argument as the value.
//
// Written against Solid 1.5, where the argument IS the value, this reads the
// name. Under 1.9 the argument is an accessor, so the same line renders the
// function itself and the page shows something nobody wrote. It compiles, it
// runs, and nothing is said about it.
import { createSignal, Show } from 'solid-js';
import type { JSX } from 'solid-js';

export function Panel(): JSX.Element {
  const [who] = createSignal<string | undefined>('ada');
  return (
    <Show when={who()}>
      {(name) => <span data-out>{'name: ' + (name as unknown as string)}</span>}
    </Show>
  );
}
