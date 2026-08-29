// VIOLATION 09 of n-list-row-interaction-lost (solid) — a wrapper appears around each row once the list grows.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { For, Index, Show, createMemo, indexArray } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  return (
    <ul>
      <For each={props.items}>{(item) => (
        <Show
          when={props.items.length > 2}
          fallback={<li><input data-field data-for={item.id} data-variant="09" /></li>}
        >
          <li><div><input data-field data-for={item.id} data-variant="09" /></div></li>
        </Show>
      )}</For>
    </ul>
  );
}
