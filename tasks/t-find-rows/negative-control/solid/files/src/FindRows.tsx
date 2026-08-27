// NOT A DELIVERABLE. The negative control for t-find-rows in solid: THE FILTER
// RE-NUMBERS WHAT IT KEPT, and nothing else is changed. Narrowing the list
// moves the surviving rows up, so their numbers change, so their ids change, so
// every one of them is thrown away and made again — several times a second,
// while somebody is typing. The tick goes with them. That is
// n-list-row-interaction-lost exactly.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { BIRDS } from './birds';

export function FindRows(): JSX.Element {
  const [needle, setNeedle] = createSignal('');

  const shown = () => {
    const kept = BIRDS.filter((b) => b.name.toLowerCase().includes(needle().toLowerCase()));
    return kept.map((b, i) => ({ ...b, id: `row-${i}` }));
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
