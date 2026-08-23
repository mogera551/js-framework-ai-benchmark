// VIOLATION 11 of n-list-row-interaction-lost (solid) — the field itself is behind a condition that flips as the list grows.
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
        <li>
          <Show
            when={props.items.length > 2}
            fallback={<input data-field data-for={item.id} data-variant="11" />}
          >
            <input data-field data-for={item.id} data-variant="11" />
          </Show>
        </li>
      )}</For>
    </ul>
  );
}
