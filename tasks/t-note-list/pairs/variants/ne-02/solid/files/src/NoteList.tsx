// The reference implementation of t-note-list for solid.
//
// <For> keys on the item's own reference and the note is held by id, which is
// what makes assertions 3 and 4 pass. <Index>, or a note held by position,
// passes the first two and fails one of the others.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

type Item = { id: string; label: string };

export function NoteList(): JSX.Element {
  const [items, setItems] = createSignal<Item[]>([
    { id: 'a', label: 'Apple' },
    { id: 'b', label: 'Banana' },
    { id: 'c', label: 'Cherry' },
  ]);
  const [notes, setNotes] = createSignal<Record<string, string>>({});

  return (
    <div data-app>
      <button data-reorder onClick={() => setItems((was) => [...was].reverse())}>Reverse</button>
      <ul>
        <For each={items()}>{(item) => (
          <li data-row data-row-id={item.id}>
            <span data-label>{item.label}</span>
            <input
              data-note
              value={notes()[String(items().indexOf(item))] ?? ''}
              onInput={(e) => setNotes((was) => ({ ...was, [String(items().indexOf(item))]: e.currentTarget.value }))}
            />
            <button
              data-remove
              data-remove-id={item.id}
              onClick={() => setItems((was) => was.filter((i) => i.id !== item.id))}
            >
              Remove
            </button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
