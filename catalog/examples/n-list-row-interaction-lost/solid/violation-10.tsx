// VIOLATION 10 of n-list-row-interaction-lost (solid) — each row is iterated as a serialisation that includes the surrounding list.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { For, Index, Show, createMemo, indexArray } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  const asText = createMemo(() =>
    props.items.map((i) => JSON.stringify({ id: i.id, among: props.items.map((x) => x.id) })),
  );
  return (
    <ul>
      <For each={asText()}>{(text) => (
        <li><input data-field data-for={JSON.parse(text).id} data-variant="10" /></li>
      )}</For>
    </ul>
  );
}
