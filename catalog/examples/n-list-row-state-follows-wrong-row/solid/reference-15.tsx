// REFERENCE 15 of n-list-row-state-follows-wrong-row (solid) — the note is looked up by id, in a copy of the list taken when the view was first built.
// <For> keys on the item's own reference and the note is looked up by the id at
// the row's current place, so the note stays with the item it was written for.
import { For, createMemo, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  const [notes, setNotes] = createSignal<Record<string, string>>({});
  const order = createMemo(() => props.items.map((i) => i.id));

  return (
    <ul>
      <For each={props.items}>{(item, index) => (
        <li>
          <span data-label>{item.label}</span>
          <input
            data-note
            value={notes()[order()[index()]] ?? ''}
            onInput={(e) => { const v = e.currentTarget.value; setNotes((n) => ({ ...n, [order()[index()]]: v })); }}
          />
        </li>
      )}</For>
    </ul>
  );
}
