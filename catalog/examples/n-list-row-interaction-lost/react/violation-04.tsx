// VIOLATION 04 of n-list-row-interaction-lost — the row component is built inside the parent, so its type is new every render.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  // A component declared here is a different function on every render, so
  // React treats every row as a different kind of thing and rebuilds it.
  const Row = ({ item }: { item: Item }) => <li><input data-field data-for={item.id} data-variant="04" /></li>;
  return <ul>{items.map((item) => <Row key={item.id} item={item} />)}</ul>;
}
