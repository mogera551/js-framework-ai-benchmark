// REFERENCE 09 of n-list-row-interaction-lost — a wrapper appears around each row once the list grows.
// The row keeps its identity across the change, so the field that had the
// focus still has it after an item is inserted in front of it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}><div className="dense"><input data-field data-for={item.id} data-variant="09" /></div></li>
      ))}
    </ul>
  );
}
