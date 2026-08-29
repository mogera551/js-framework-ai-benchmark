// A <Match> callback child: value or accessor?
import { createSignal, Switch, Match } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [who] = createSignal('ada');
  return (
    <Switch>
      <Match when={who()}>
        {(given: unknown) => (
          <span data-out>{typeof given + ':' + String(typeof given === 'function' ? (given as () => unknown)() : given)}</span>
        )}
      </Match>
    </Switch>
  );
}
