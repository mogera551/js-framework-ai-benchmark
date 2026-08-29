// VIOLATION 08 of n-list-row-state-follows-wrong-row (solid) — the note is filed against the row element itself, which <Index> keeps at that position.
//     Write a note against Apple, reverse the list, and the note is sitting
//     against Cherry, which is what took Apple's place.
import { For, Index, createSignal, createMemo, createContext, useContext, indexArray } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

type Item = { id: string; label: string };

/** Files its note against its own element. Under <Index> the element stays put
    while what it shows moves, so the note stays with the position. */
const againstTheElement = new WeakMap<Element, string>();

function Row(p: { label: string }): JSX.Element {
  let field!: HTMLInputElement;
  const [shown, setShown] = createSignal('');
  return (
    <li>
      <span data-label>{p.label}</span>
      <input
        data-note
        ref={field}
        value={shown()}
        onInput={(e) => {
          againstTheElement.set(field, e.currentTarget.value);
          setShown(againstTheElement.get(field) ?? '');
        }}
      />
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
