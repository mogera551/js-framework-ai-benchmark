// REFERENCE 04 of n-list-row-interaction-lost — the row component is built inside the parent, so its type is new every render.
// The row keeps its identity across the change, so the field that had the
// focus still has it after an item is inserted in front of it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}><input data-field data-for={item.id} data-variant="04" /></li>
      ))}
    </ul>
  );
}
