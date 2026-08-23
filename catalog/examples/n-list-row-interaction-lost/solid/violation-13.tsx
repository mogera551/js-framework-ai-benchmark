// VIOLATION 13 of n-list-row-interaction-lost (solid) — the list component is looked up from a table that is rebuilt whenever the list moves.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { For, Index, Show, createMemo, indexArray } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  const table = createMemo(() => {
    void props.items.length;
    return {
      rows: (p: { items: Item[] }) => (
        <ul>
          <For each={p.items}>{(item) => (
            <li><input data-field data-for={item.id} data-variant="13" /></li>
          )}</For>
        </ul>
      ),
    };
  });
  return <Dynamic component={table().rows} items={props.items} />;
}
