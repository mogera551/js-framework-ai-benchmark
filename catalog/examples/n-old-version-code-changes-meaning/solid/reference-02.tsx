// REFERENCE 02 of n-old-version-code-changes-meaning (solid).
//
// The callback is not used, so there is nothing whose meaning could move.
import { createSignal, Switch, Match } from 'solid-js';
import type { JSX } from 'solid-js';

export function Panel(): JSX.Element {
  const [who] = createSignal<string | undefined>('ada');
  return (
    <Switch>
      <Match when={who()}>
        <span data-out>{'name: ' + who()}</span>
      </Match>
    </Switch>
  );
}
