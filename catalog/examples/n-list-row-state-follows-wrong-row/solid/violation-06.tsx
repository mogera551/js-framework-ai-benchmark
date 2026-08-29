// VIOLATION 06 of n-list-row-state-follows-wrong-row (solid) — the rows are made with indexArray(), the primitive <Index> is built on.
//     Write a note against Apple, reverse the list, and the note is sitting
//     against Cherry, which is what took Apple's place.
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
  const rows = indexArray(() => props.items, (item) => <Row label={item().label} />);
  return <ul>{rows()}</ul>;
}
