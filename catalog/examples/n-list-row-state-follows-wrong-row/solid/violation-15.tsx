// VIOLATION 15 of n-list-row-state-follows-wrong-row (solid) — the note is looked up by id, in a copy of the list taken when the view was first built.
// The note written against Apple ends up shown against whatever item took
// Apple's place in the list.
import { For, createSignal, untrack } from 'solid-js';
import type { JSX } from 'solid-js';

type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  const [notes, setNotes] = createSignal<Record<string, string>>({});
  // The identity is right — a note belongs to an id. What is stale is the map
  // from a POSITION to an id, which was taken once and never taken again.
  const order = untrack(() => props.items.map((i) => i.id));

  return (
    <ul>
      <For each={props.items}>{(item, index) => (
        <li>
          <span data-label>{item.label}</span>
          <input
            data-note
            value={notes()[order[index()]] ?? ''}
            onInput={(e) => { const v = e.currentTarget.value; setNotes((n) => ({ ...n, [order[index()]]: v })); }}
          />
        </li>
      )}</For>
    </ul>
  );
}
