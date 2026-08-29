// VIOLATION 04 of n-list-row-state-follows-wrong-row (solid) — the note is kept by the parent in an array indexed by position.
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
  const [notes, setNotes] = createSignal<string[]>([]);
  return (
    <ul>
      <For each={props.items}>{(item, i) => (
        <Row
          label={item.label}
          note={notes()[i()] ?? ''}
          onNote={(v) => setNotes((was) => { const next = [...was]; next[i()] = v; return next; })}
        />
      )}</For>
    </ul>
  );
}
