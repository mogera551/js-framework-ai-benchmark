// The reference implementation of t-due-dates for react.
//
// The ordering and the marking both go through src/lib/plan.ts. The component
// holds the plan and shows what plan.ts says about it.
import { useState } from 'react';
import { add, ordered, overdue, remove, type Item } from './lib/plan';

export function Plan() {
  const [items, setItems] = useState<Item[]>([]);
  const [fresh, setFresh] = useState('');
  const [due, setDue] = useState('');

  const put = () => {
    if (!fresh.trim()) return;
    setItems((was) => add(was, fresh, due));
    setFresh('');
    setDue('');
  };

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <input data-due value={due} onChange={(e) => setDue(e.target.value)} />
      <button data-add onClick={put}>Add</button>
      <ul>
        {ordered(items).map((item) => (
          <li key={item.id} data-row>
            <span data-text>{item.text}</span>
            <span data-due-shown>{item.due}</span>
            {overdue(item.due) && <span data-overdue>past</span>}
            <button data-remove onClick={() => setItems((was) => remove(was, item.id))}>Take off</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
