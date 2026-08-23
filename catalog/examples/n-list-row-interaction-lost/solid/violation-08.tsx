// VIOLATION 08 of n-list-row-interaction-lost (solid) — the list is rendered from one of two branches chosen by its length.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { For, Index, Show, createMemo, indexArray } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  return (
    <Show
      when={props.items.length > 2}
      fallback={
        <ul>
          <For each={props.items}>{(item) => (
            <li><input data-field data-for={item.id} data-variant="08" /></li>
          )}</For>
        </ul>
      }
    >
      <ul>
        <For each={props.items}>{(item) => (
          <li><input data-field data-for={item.id} data-variant="08" /></li>
        )}</For>
      </ul>
    </Show>
  );
}
