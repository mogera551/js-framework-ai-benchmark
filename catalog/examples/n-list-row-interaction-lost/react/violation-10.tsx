// VIOLATION 10 of n-list-row-interaction-lost — the container element changes when the list grows.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  const rows = items.map((item) => <li key={item.id}><input data-field data-for={item.id} data-variant="10" /></li>);
  return items.length > 2 ? <ol>{rows}</ol> : <ul>{rows}</ul>;
}
