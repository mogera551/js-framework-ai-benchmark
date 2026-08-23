// VIOLATION 13 of n-list-row-interaction-lost — the key is scoped to whatever is first in the list.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={`${item.id}-under-${items[0].id}`}><input data-field data-for={item.id} data-variant="13" /></li>
      ))}
    </ul>
  );
}
