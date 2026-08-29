// VIOLATION 05 of n-list-row-interaction-lost (solid) — the row alternates between two components that render the same thing.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { For, Index, Show, createMemo, indexArray } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  const RowA = (p: { item: Item }) => <li><input data-field data-for={p.item.id} data-variant="05" /></li>;
  const RowB = (p: { item: Item }) => <li><input data-field data-for={p.item.id} data-variant="05" /></li>;
  const which = createMemo(() => (props.items.length % 2 === 0 ? RowA : RowB));
  return (
    <ul>
      <For each={props.items}>{(item) => <Dynamic component={which()} item={item} />}</For>
    </ul>
  );
}
