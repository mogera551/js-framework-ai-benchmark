// VIOLATION 06 of n-list-row-interaction-lost — a key on the container changes, so everything inside it is rebuilt.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul key={`list-${items.length}`}>
      {items.map((item) => (
        <li key={item.id}><input data-field data-for={item.id} data-variant="06" /></li>
      ))}
    </ul>
  );
}
