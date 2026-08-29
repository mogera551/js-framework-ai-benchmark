// VIOLATION 07 of n-list-row-state-follows-wrong-row (solid) — the row writes its note into a table outside the component, under its position.
//     Write a note against Apple, reverse the list, and the note is sitting
//     against Cherry, which is what took Apple's place.
import { For, Index, createSignal, createMemo, createContext, useContext, indexArray } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

type Item = { id: string; label: string };

/** Writes its note into a table outside, under the position it was handed. */
const outside: string[] = [];

function Row(p: { label: string; at: number }): JSX.Element {
  const [shown, setShown] = createSignal(outside[p.at] ?? '');
  return (
    <li>
      <span data-label>{p.label}</span>
      <input
        data-note
        value={shown()}
        onInput={(e) => { outside[p.at] = e.currentTarget.value; setShown(e.currentTarget.value); }}
      />
    </li>
  );
}

export function List(props: { items: Item[] }): JSX.Element {
  return (
    <ul>
      <Index each={props.items}>{(item, i) => <Row label={item().label} at={i} />}</Index>
    </ul>
  );
}
