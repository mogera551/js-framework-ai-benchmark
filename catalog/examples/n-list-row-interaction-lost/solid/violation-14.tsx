// VIOLATION 14 of n-list-row-interaction-lost (solid) — the rows are paired with their positions, and the pairs are made afresh every time.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { For, Index, Show, createMemo, indexArray } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  const paired = createMemo(() => props.items.map((item, at) => ({ item, at })));
  return (
    <ul>
      <For each={paired()}>{(pair) => (
        <li><input data-field data-for={pair.item.id} data-variant="14" /></li>
      )}</For>
    </ul>
  );
}
