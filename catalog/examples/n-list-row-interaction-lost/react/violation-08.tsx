// VIOLATION 08 of n-list-row-interaction-lost — the key is a serialisation that includes the surrounding list.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={JSON.stringify({ item, of: items.length })}><input data-field data-for={item.id} data-variant="08" /></li>
      ))}
    </ul>
  );
}
