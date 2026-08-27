// The reference implementation of t-mark-done for solid.
//
// A row is identified by its item's own id, and that id is not touched when the
// list changes. Marking one item done re-sorts the list and moves nodes; it does
// not rebuild them, so a note somebody is part-way through writing is still
// there, with the caret where they left it.
//
// solid needs no key attribute: <For> is keyed on the item's own reference.
// Toggling builds new objects for every item either way, so what decides
// identity here is the same thing that decides it in the other four — whether
// the id survives.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { ITEMS, sorted, type Item } from './items';

export function MarkDone(): JSX.Element {
  const [items, setItems] = createSignal<Item[]>(sorted(ITEMS));

  const toggle = (id: string) => {
    const next = items().map((it) => (it.id === id ? { ...it, done: !it.done } : it));
    setItems(sorted(next));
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
