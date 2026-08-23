// REFERENCE 02 of n-list-row-state-follows-wrong-row (solid).
//     <For> keys on the item's own reference and the row keeps its own note, so
//     reordering the list carries the note with the item it was written against.
import { For, Index, createSignal, createMemo, createContext, useContext, indexArray } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

type Item = { id: string; label: string };

/** Keeps its own note, so the note goes wherever the row goes. */
function Row(p: { label: string }): JSX.Element {
  const [note, setNote] = createSignal('');
  return (
    <li>
      <span data-label>{p.label}</span>
      <input data-note value={note()} onInput={(e) => setNote(e.currentTarget.value)} />
    </li>
  );
}

export function List(props: { items: Item[] }): JSX.Element {
  return (
    <ul>
      <For each={props.items}>{(item) => <Row label={item.label} />}</For>
    </ul>
  );
}
