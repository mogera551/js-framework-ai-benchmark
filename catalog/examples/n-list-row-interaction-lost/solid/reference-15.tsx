// REFERENCE 15 of n-list-row-interaction-lost (solid) — the row keeps its identity and the field inside it does not.
// The row keeps its identity across the change, so the field that had the
// focus still has it after an item is inserted in front of it.
import { For, createMemo } from 'solid-js';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  return (
    <ul>
      <For each={props.items}>{(item) => (
        <li>{createMemo(() => <input data-field data-for={item.id} data-variant="15" />)()}</li>
      )}</For>
    </ul>
  );
}
