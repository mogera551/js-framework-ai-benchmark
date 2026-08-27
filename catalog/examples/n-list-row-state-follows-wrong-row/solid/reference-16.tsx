// REFERENCE 16 of n-list-row-state-follows-wrong-row (solid) — the re-align pass reads the saved notes back by position.
// The save and the restore agree that a note belongs to an id, so the note
// written against Apple is still against Apple after the list is reversed.
import { For, createEffect, createSignal, untrack } from 'solid-js';
import type { JSX } from 'solid-js';

type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  const [notes, setNotes] = createSignal<Record<string, string>>({});
  let previous = untrack(() => props.items);

  createEffect(() => {
    const next = props.items;
    if (next === previous) return;
    untrack(() => {
      const saved = new Map(previous.map((it) => [it.id, notes()[it.id] ?? '']));
      setNotes(Object.fromEntries(next.map((it) => [it.id, saved.get(it.id) ?? ''])));
      previous = next;
    });
  });

  return (
    <ul>
      <For each={props.items}>{(item) => (
        <li>
          <span data-label>{item.label}</span>
          <input
            data-note
            value={notes()[item.id] ?? ''}
            onInput={(e) => { const v = e.currentTarget.value; setNotes((n) => ({ ...n, [item.id]: v })); }}
          />
        </li>
      )}</For>
    </ul>
  );
}
