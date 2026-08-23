// VIOLATION 09 of n-list-row-interaction-lost — a wrapper appears around each row once the list grows.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  const wrap = items.length > 2;
  return (
    <ul>
      {items.map((item) =>
        wrap
          ? <li key={item.id}><div className="dense"><input data-field data-for={item.id} data-variant="09" /></div></li>
          : <li key={item.id}><input data-field data-for={item.id} data-variant="09" /></li>,
      )}
    </ul>
  );
}
