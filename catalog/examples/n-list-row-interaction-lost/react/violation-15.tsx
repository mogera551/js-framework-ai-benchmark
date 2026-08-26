// VIOLATION 15 of n-list-row-interaction-lost — the row keeps its identity and the field inside it does not.
// The change throws the row that was holding the focus away and builds a new
// one, so the interaction the row was holding goes with it.
export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item, i) => (
        <li key={item.id}>
          {/* the row is keyed right; the field inside it is keyed on where the row sits */}
          <input key={i} data-field data-for={item.id} data-variant="15" />
        </li>
      ))}
    </ul>
  );
}
