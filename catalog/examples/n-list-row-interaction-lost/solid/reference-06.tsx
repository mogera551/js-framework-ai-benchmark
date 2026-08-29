// REFERENCE 06 of n-list-row-interaction-lost (solid).
// <For> keys on the item's own reference and nothing above the row is torn
// down, so the row that had the focus still has it after an item is inserted in
// front of it.
import { For, Index, Show, createMemo, indexArray } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  return (
    <ul>
      <For each={props.items}>{(item) => (
        <li><input data-field data-for={item.id} data-variant="06" /></li>
      )}</For>
    </ul>
  );
}
