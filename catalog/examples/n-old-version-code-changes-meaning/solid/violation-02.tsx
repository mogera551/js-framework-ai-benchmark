// VIOLATION 02 of n-old-version-code-changes-meaning (solid) — a <Match> whose
// callback child treats its argument as the value.
//
// The same change as 01, reached through the other construct that has it. A
// detector that found one and not the other would still let this through, which
// is why it is a second example rather than a footnote on the first.
//
// As in 01, the value is used by concatenation. Placed straight in the markup
// Solid unwraps the accessor and nothing looks wrong at all.
import { createSignal, Switch, Match } from 'solid-js';
import type { JSX } from 'solid-js';

export function Panel(): JSX.Element {
  const [who] = createSignal<string | undefined>('ada');
  return (
    <Switch>
      <Match when={who()}>
        {(name) => <span data-out>{'name: ' + (name as unknown as string)}</span>}
      </Match>
    </Switch>
  );
}
