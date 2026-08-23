// REFERENCE 14 of n-list-row-interaction-lost — the key records whether the list is currently even or odd.
// The row keeps its identity across the change, so the field that had the
// focus still has it after an item is inserted in front of it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}><input data-field data-for={item.id} data-variant="14" /></li>
      ))}
    </ul>
  );
}
