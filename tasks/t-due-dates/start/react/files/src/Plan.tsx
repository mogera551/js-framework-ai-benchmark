// The plan, for react.
import { useState } from 'react';
import { add, remove, type Item } from './lib/plan';

export function Plan() {
  const [items, setItems] = useState<Item[]>([]);
  const [fresh, setFresh] = useState('');

  const put = () => {
    if (!fresh.trim()) return;
    setItems((was) => add(was, fresh));
    setFresh('');
  };

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={put}>Add</button>
      <ul>
        {items.map((item) => (
          <li key={item.id} data-row>
            <span data-text>{item.text}</span>
            <button data-remove onClick={() => setItems((was) => remove(was, item.id))}>Take off</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
