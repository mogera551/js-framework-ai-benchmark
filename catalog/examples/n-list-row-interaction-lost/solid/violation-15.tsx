// VIOLATION 15 of n-list-row-interaction-lost (solid) — the row keeps its identity and the field inside it does not.
// The change throws the field that was holding the focus away and builds a new
// one, so the interaction it was holding goes with it.
import { For, createMemo } from 'solid-js';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  return (
    <ul>
      <For each={props.items}>{(item, index) => (
        // <For> keys the row on the item's own reference, which is right. The
        // memo inside it re-runs when the row's POSITION moves and returns a
        // fresh element, so the field is rebuilt under a row that survived.
        <li>{createMemo(() => { void index(); return <input data-field data-for={item.id} data-variant="15" />; })()}</li>
      )}</For>
    </ul>
  );
}
