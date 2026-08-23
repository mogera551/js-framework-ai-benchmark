// VIOLATION 12 of n-list-row-interaction-lost (solid) — the list is cloned before it is iterated, so nothing in it survives the crossing.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { For, Index, Show, createMemo, indexArray } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  const cloned = createMemo(() => structuredClone(props.items.map((i) => ({ id: i.id, label: i.label }))));
  return (
    <ul>
      <For each={cloned()}>{(item) => (
        <li><input data-field data-for={item.id} data-variant="12" /></li>
      )}</For>
    </ul>
  );
}
