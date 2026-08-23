// VIOLATION 05 of n-list-row-state-follows-wrong-row — the note lives in the DOM node React keeps at that position.
// The row is identified by where it is, so reversing the list leaves the note
// behind and it is shown against a different item.

export type Item = { id: string; label: string };

function Row({ item }: { item: Item }) {
  return (
    <li>
      <span data-label>{item.label}</span>
      <input data-note />
    </li>
  );
}

export function List({ items }: { items: Item[] }) {
  return <ul>{items.map((item, i) => <Row key={i} item={item} />)}</ul>;
}
