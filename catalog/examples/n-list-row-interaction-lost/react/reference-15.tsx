// REFERENCE 15 of n-list-row-interaction-lost — the row keeps its identity and the field inside it does not.
// The row keeps its identity across the change, so the field that had the
// focus still has it after an item is inserted in front of it.
export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <input key={item.id} data-field data-for={item.id} data-variant="15" />
        </li>
      ))}
    </ul>
  );
}
