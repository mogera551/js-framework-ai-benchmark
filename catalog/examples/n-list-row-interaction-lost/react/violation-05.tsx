// VIOLATION 05 of n-list-row-interaction-lost — the row type alternates between two components that render the same thing.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.

export type Item = { id: string; label: string };

function RowEven({ item }: { item: Item }) {
  return <li><input data-field data-for={item.id} data-variant="05" /></li>;
}

function RowOdd({ item }: { item: Item }) {
  return <li><input data-field data-for={item.id} data-variant="05" /></li>;
}

export function List({ items }: { items: Item[] }) {
  const Row = items.length % 2 === 0 ? RowEven : RowOdd;
  return <ul>{items.map((item) => <Row key={item.id} item={item} />)}</ul>;
}
