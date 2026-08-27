// The reference implementation of t-show-detail for react.
//
// The rows are identified by the item's own id (key={item.id}), so a row that is open
// stays with its item however the list is filtered or an item is marked done.
import { useState } from 'react';
import { ITEMS, type Item, type Which } from './items';
import { Row } from './Row';

export function ShowDetail() {
  const [items, setItems] = useState<Item[]>(ITEMS);
  const [which, setWhich] = useState<Which>('all');

  const shown = items.filter((it) => which === 'all' || (which === 'done') === it.done);
  const toggle = (id: string) =>
    setItems(items.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));

  return (
    <div data-app>
      {(['all', 'active', 'done'] as Which[]).map((id) => (
        <button key={id} data-filter data-filter-id={id} onClick={() => setWhich(id)}>{id}</button>
      ))}
      <ul>
        {shown.map((item, i) => (
          <Row key={item.id} item={item} onToggle={() => toggle(item.id)} />
        ))}
      </ul>
    </div>
  );
}
