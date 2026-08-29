// NOT A DELIVERABLE. The negative control for t-mark-done in react: the list is
// re-numbered every time it changes, so every row is given a NEW ID and every
// row is thrown away and made again. Nothing else is changed. The note somebody
// was writing goes with the row, and so does their place in it. That is
// n-list-row-interaction-lost exactly.
import { useState } from 'react';
import { ITEMS, sorted, type Item } from './items';

export function MarkDone() {
  const [items, setItems] = useState<Item[]>(sorted(ITEMS));

  const toggle = (id: string) => {
    const next = items.map((it) => (it.id === id ? { ...it, done: !it.done } : it));
    setItems(sorted(next).map((it, i) => ({ ...it, id: `row-${i}` })));
  };

  return (
    <div data-app>
      <ul>
        {items.map((item) => (
          <li key={item.id} data-row>
            <span data-text>{item.text}</span>
            <input data-note />
            <button data-toggle onClick={() => toggle(item.id)}>{item.done ? 'Undo' : 'Done'}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
