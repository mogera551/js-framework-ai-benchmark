// VIOLATION 01 of n-list-row-interaction-lost (solid) — the list is iterated with <Index>, so the node at a position is reused for a different item.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { For, Index, Show, createMemo, indexArray } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  return (
    <ul>
      <Index each={props.items}>{(item) => (
        <li><input data-field data-for={item().id} data-variant="01" /></li>
      )}</Index>
    </ul>
  );
}
