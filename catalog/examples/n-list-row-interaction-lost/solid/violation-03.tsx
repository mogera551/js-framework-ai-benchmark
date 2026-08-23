// VIOLATION 03 of n-list-row-interaction-lost (solid) — each item is copied afresh, so <For> has no reference to recognise.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { For, Index, Show, createMemo, indexArray } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  const copied = createMemo(() => props.items.map((i) => ({ ...i })));
  return (
    <ul>
      <For each={copied()}>{(item) => (
        <li><input data-field data-for={item.id} data-variant="03" /></li>
      )}</For>
    </ul>
  );
}
