// VIOLATION 04 of n-list-row-interaction-lost (solid) — the row component is built inside the parent, so it is a different component every time.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { For, Index, Show, createMemo, indexArray } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  const rowFor = createMemo(() => {
    // A new function each time the list moves, so <Dynamic> has a new component
    // to mount and the old one is thrown away with everything in it.
    void props.items.length;
    return (p: { item: Item }) => <li><input data-field data-for={p.item.id} data-variant="04" /></li>;
  });
  return (
    <ul>
      <For each={props.items}>{(item) => <Dynamic component={rowFor()} item={item} />}</For>
    </ul>
  );
}
