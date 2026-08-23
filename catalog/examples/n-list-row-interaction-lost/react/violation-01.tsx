// VIOLATION 01 of n-list-row-interaction-lost — the key mixes in the length of the list.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={`${item.id}-${items.length}`}><input data-field data-for={item.id} data-variant="01" /></li>
      ))}
    </ul>
  );
}
