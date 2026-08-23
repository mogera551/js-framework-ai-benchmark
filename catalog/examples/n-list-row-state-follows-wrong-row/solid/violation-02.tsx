// VIOLATION 02 of n-list-row-state-follows-wrong-row (solid) — each position owns a signal, made once, and a row is handed the one for wherever it is standing.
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
  // The signals are positional: the one at index 0 is the note for whatever
  // happens to be standing in position 0 at the time.
  const perPosition = props.items.map(() => createSignal(''));
  return (
    <ul>
      <For each={props.items}>{(item, i) => (
        <Row label={item.label} note={perPosition[i()][0]()} onNote={(v) => perPosition[i()][1](v)} />
      )}</For>
    </ul>
  );
}
