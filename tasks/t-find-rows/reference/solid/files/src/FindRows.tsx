// The reference implementation of t-find-rows for solid.
//
// The filter shows the rows it kept, exactly as they are. A row keeps its own
// id whether it is on screen or not, so narrowing the list removes nodes and
// moves the rest, and a box somebody ticked is still ticked.
//
// solid needs no key attribute: <For> is keyed on the item's own reference, and
// a filter that shows what it kept hands back the very objects it was given. So
// keeping the row and keeping the object are the same act here — unlike
// t-sync-rows, where the objects came fresh off a service every call.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { BIRDS } from './birds';

export function FindRows(): JSX.Element {
  const [needle, setNeedle] = createSignal('');

  const shown = () => {
    const kept = BIRDS.filter((b) => b.name.toLowerCase().includes(needle().toLowerCase()));
    return kept;
  };

  return (
    <div data-app>
      <input data-search value={needle()} onInput={(e) => setNeedle(e.currentTarget.value)} />
      <ul>
        <For each={shown()}>{(bird) => (
          <li data-row>
            <span data-name>{bird.name}</span>
            <input data-pick type="checkbox" />
          </li>
        )}</For>
      </ul>
    </div>
  );
}
