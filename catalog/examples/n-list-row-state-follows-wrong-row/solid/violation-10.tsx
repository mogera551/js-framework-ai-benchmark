// VIOLATION 10 of n-list-row-state-follows-wrong-row (solid) — the note is kept in a map keyed by the position.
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
  const byPosition = new Map<number, string>();
  const [bump, setBump] = createSignal(0);
  // The counter is read so a write re-runs the reading; the map notifies
  // nobody on its own.
  const noteAt = (at: number) => { void bump(); return byPosition.get(at) ?? ''; };
  return (
    <ul>
      <For each={props.items}>{(item, i) => (
        <Row
          label={item.label}
          note={noteAt(i())}
          onNote={(v) => { byPosition.set(i(), v); setBump((n) => n + 1); }}
        />
      )}</For>
    </ul>
  );
}
