// VIOLATION 16 of n-list-row-state-follows-wrong-row (solid) — the re-align pass reads the saved notes back by position.
// The notes are held by id, which is right. The save and the restore disagree
// about what identifies a row, so the note lands against whatever took Apple's
// place.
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
      const saved = previous.map((it) => notes()[it.id] ?? '');                  // out, in order
      setNotes(Object.fromEntries(next.map((it, i) => [it.id, saved[i]])));      // back, by position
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
