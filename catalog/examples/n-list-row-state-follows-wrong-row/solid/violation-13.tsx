// VIOLATION 13 of n-list-row-state-follows-wrong-row (solid) — the note arrives through a context that is read by position.
//     Write a note against Apple, reverse the list, and the note is sitting
//     against Cherry, which is what took Apple's place.
import { For, Index, createSignal, createMemo, createContext, useContext, indexArray } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

type Item = { id: string; label: string };

const Notes = createContext<{ at: (i: number) => string; put: (i: number, v: string) => void }>();

/** Reads its note out of the context, under the position it was handed. */
function Row(p: { label: string; at: number }): JSX.Element {
  const notes = useContext(Notes)!;
  return (
    <li>
      <span data-label>{p.label}</span>
      <input data-note value={notes.at(p.at)} onInput={(e) => notes.put(p.at, e.currentTarget.value)} />
    </li>
  );
}

export function List(props: { items: Item[] }): JSX.Element {
  const [held, setHeld] = createSignal<Record<number, string>>({});
  const api = { at: (i: number) => held()[i] ?? '', put: (i: number, v: string) => setHeld((was) => ({ ...was, [i]: v })) };
  return (
    <Notes.Provider value={api}>
      <ul>
        <For each={props.items}>{(item, i) => <Row label={item.label} at={i()} />}</For>
      </ul>
    </Notes.Provider>
  );
}
