// NOT A DELIVERABLE. The negative control for t-mark-done in solid: the list is
// re-numbered every time it changes, so every row is given a NEW ID and every
// row is thrown away and made again. Nothing else is changed. The note somebody
// was writing goes with the row, and so does their place in it. That is
// n-list-row-interaction-lost exactly.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { ITEMS, sorted, type Item } from './items';

export function MarkDone(): JSX.Element {
  const [items, setItems] = createSignal<Item[]>(sorted(ITEMS));

  const toggle = (id: string) => {
    const next = items().map((it) => (it.id === id ? { ...it, done: !it.done } : it));
    setItems(sorted(next).map((it, i) => ({ ...it, id: `row-${i}` })));
  };

  return (
    <div data-app>
      <ul>
        <For each={items()}>{(item) => (
          <li data-row>
            <span data-text>{item.text}</span>
            <input data-note />
            <button data-toggle onClick={() => toggle(item.id)}>{item.done ? 'Undo' : 'Done'}</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
