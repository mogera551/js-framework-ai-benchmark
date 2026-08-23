// REFERENCE 05 of n-list-row-interaction-lost — the row type alternates between two components that render the same thing.
// The row keeps its identity across the change, so the field that had the
// focus still has it after an item is inserted in front of it.

export type Item = { id: string; label: string };

function RowEven({ item }: { item: Item }) {
  return <li><input data-field data-for={item.id} data-variant="05" /></li>;
}

export function List({ items }: { items: Item[] }) {
  return <ul>{items.map((item) => <RowEven key={item.id} item={item} />)}</ul>;
}
