// VIOLATION 14 of n-list-row-interaction-lost — the key records whether the list is currently even or odd.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  const parity = items.length % 2 === 0 ? 'even' : 'odd';
  return (
    <ul>
      {items.map((item) => (
        <li key={`${item.id}-${parity}`}><input data-field data-for={item.id} data-variant="14" /></li>
      ))}
    </ul>
  );
}
