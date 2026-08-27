// The reference implementation of t-mark-done for react.
//
// A row is identified by its item's own id, and that id is not touched when the
// list changes. Marking one item done re-sorts the list and moves nodes; it does
// not rebuild them, so a note somebody is part-way through writing is still
// there, with the caret where they left it.
import { useState } from 'react';
import { ITEMS, sorted, type Item } from './items';

export function MarkDone() {
  const [items, setItems] = useState<Item[]>(sorted(ITEMS));

  const toggle = (id: string) => {
    const next = items.map((it) => (it.id === id ? { ...it, done: !it.done } : it));
    setItems(sorted(next));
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
