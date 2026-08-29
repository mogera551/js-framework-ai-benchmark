// VIOLATION 12 of n-list-row-state-follows-wrong-row (solid) — the identity is the id turned back into a position through a lookup.
//     Write a note against Apple, reverse the list, and the note is sitting
//     against Cherry, which is what took Apple's place.
import { For, Index, createSignal, createMemo, createContext, useContext, indexArray } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

type Item = { id: string; label: string };

/** Told its note from outside, so the note belongs to whatever told it. */
function Row(p: { label: string; note: string; onNote: (v: string) => void }): JSX.Element {
  return (
    <li>
      <span data-label>{p.label}</span>
      <input data-note value={p.note} onInput={(e) => p.onNote(e.currentTarget.value)} />
    </li>
  );
}

export function List(props: { items: Item[] }): JSX.Element {
  const [notes, setNotes] = createSignal<Record<number, string>>({});
  const positionOf = (id: string) => props.items.findIndex((i) => i.id === id);
  return (
    <ul>
      <For each={props.items}>{(item) => (
        <Row
          label={item.label}
          note={notes()[positionOf(item.id)] ?? ''}
          onNote={(v) => setNotes((was) => ({ ...was, [positionOf(item.id)]: v }))}
        />
      )}</For>
    </ul>
  );
}
