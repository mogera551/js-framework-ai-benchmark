// NOT A DELIVERABLE. The negative control for t-show-detail in react: the rows
// are identified by their POSITION (key={i}) and nothing else is changed. The
// framework is told the row at that position is the same row it was, so it keeps
// the row component and hands it a different item. What was open moves to
// whatever ends up at that position. That is
// n-list-row-state-follows-wrong-row exactly.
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
          <Row key={i} item={item} onToggle={() => toggle(item.id)} />
        ))}
      </ul>
    </div>
  );
}
