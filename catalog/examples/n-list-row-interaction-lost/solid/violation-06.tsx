// VIOLATION 06 of n-list-row-interaction-lost (solid) — the whole list sits behind a keyed <Show> on its length, so growing it rebuilds everything.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { For, Index, Show, createMemo, indexArray } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  return (
    <Show keyed when={props.items.length}>
      <ul>
        <For each={props.items}>{(item) => (
          <li><input data-field data-for={item.id} data-variant="06" /></li>
        )}</For>
      </ul>
    </Show>
  );
}
