// VIOLATION 07 of n-list-row-interaction-lost — the key counts how many items come before this one.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={`${item.id}-after${items.indexOf(item)}`}><input data-field data-for={item.id} data-variant="07" /></li>
      ))}
    </ul>
  );
}
