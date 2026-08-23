// A non-keyed <Show> with a callback child: is the argument the value, or an
// accessor that has to be called to get it?
import { createSignal, Show } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [who] = createSignal('ada');
  return (
    <Show when={who()}>
      {(given: unknown) => (
        <span data-out>{typeof given + ':' + String(typeof given === 'function' ? (given as () => unknown)() : given)}</span>
      )}
    </Show>
  );
}
