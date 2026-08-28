// The reference implementation of t-basket for react.
//
// Every change to the basket goes through src/lib/basket.ts, which is where the
// task's logic is. The component holds the list, the field and the filter.
import { useState } from 'react';
import { add, change, remove, total, wanted, type Item } from './lib/basket';

export function Basket() {
  const [items, setItems] = useState<Item[]>([]);
  const [fresh, setFresh] = useState('');
  const [onlyWanted, setOnlyWanted] = useState(false);

  const shown = onlyWanted ? wanted(items) : items;

  const addItem = () => {
    if (!fresh.trim()) return;
    setItems((was) => add(was, fresh));
    setFresh('');
  };

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={addItem}>Add</button>
      <button data-only-wanted onClick={() => setOnlyWanted((was) => !was)}>Only what is wanted</button>
      <ul>
        {shown.map((item) => (
          <li key={item.id} data-row>
            <span data-name>{item.name}</span>
            <span data-qty>{item.qty}</span>
            <button data-more onClick={() => setItems((was) => change(was, item.id, 1))}>More</button>
            <button data-less onClick={() => setItems((was) => change(was, item.id, -1))}>Fewer</button>
            <button data-remove onClick={() => setItems((was) => remove(was, item.id))}>Take out</button>
          </li>
        ))}
      </ul>
      <span data-total>{total(items)}</span>
    </div>
  );
}
