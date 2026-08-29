// VIOLATION 09 of n-list-row-state-follows-wrong-row (solid) — the note lives on the DOM node Solid keeps at that position and nowhere else.
//     Write a note against Apple, reverse the list, and the note is sitting
//     against Cherry, which is what took Apple's place.
import { For, Index, createSignal, createMemo, createContext, useContext, indexArray } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

type Item = { id: string; label: string };

/** Nothing holds the note but the input element itself. */
function Row(p: { label: string }): JSX.Element {
  return (
    <li>
      <span data-label>{p.label}</span>
      <input data-note />
    </li>
  );
}

export function List(props: { items: Item[] }): JSX.Element {
  return (
    <ul>
      <Index each={props.items}>{(item) => <Row label={item().label} />}</Index>
    </ul>
  );
}
