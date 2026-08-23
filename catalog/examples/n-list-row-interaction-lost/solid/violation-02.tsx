// VIOLATION 02 of n-list-row-interaction-lost (solid) — the rows are made with indexArray(), the primitive <Index> is built on.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { For, Index, Show, createMemo, indexArray } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

export function List(props: { items: Item[] }): JSX.Element {
  const rows = indexArray(
    () => props.items,
    (item) => <li><input data-field data-for={item().id} data-variant="02" /></li>,
  );
  return <ul>{rows()}</ul>;
}
