// VIOLATION 02 of n-list-row-interaction-lost — the key is the index, so the row at a position is reused for another item.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item, i) => (
        <li key={i}><input data-field data-for={item.id} data-variant="02" /></li>
      ))}
    </ul>
  );
}
