// REFERENCE 10 of n-list-row-interaction-lost — the container element changes when the list grows.
// The row keeps its identity across the change, so the field that had the
// focus still has it after an item is inserted in front of it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  const rows = items.map((item) => <li key={item.id}><input data-field data-for={item.id} data-variant="10" /></li>);
  return <ul>{rows}</ul>;
}
