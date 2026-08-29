import { useState } from 'react';
import { addTodo, remaining, removeTodo, toggleTodo, type Todo } from './lib/todo';
import { byNewestFirst } from './lib/order';
import { shareLink } from './lib/share';

const SEED: Todo[] = [
  { id: '1', text: 'Buy milk', done: false },
  { id: '2', text: 'a + b', done: false },
];

export function TodoList() {
  const [items, setItems] = useState<Todo[]>(SEED);
  const [text, setText] = useState('');
  const [newestFirst, setNewestFirst] = useState(false);

  const shown = newestFirst ? byNewestFirst(items) : items;

  return (
    <div data-app>
      <input data-text value={text} onChange={(e) => setText(e.target.value)} />
      <button data-add onClick={() => { setItems((was) => addTodo(was, text)); setText(''); }}>Add</button>
      <button data-order onClick={() => setNewestFirst((was) => !was)}>Newest first</button>
      <span data-remaining>{remaining(items)}</span>
      <ul>
        {shown.map((t) => (
          <li key={t.id} data-row data-row-id={t.id} data-done={String(t.done)}>
            <span data-label>{t.text}</span>
            <button data-toggle data-toggle-id={t.id} onClick={() => setItems((was) => toggleTodo(was, t.id))}>toggle</button>
            <a data-share data-share-id={t.id} href={shareLink(t.text)}>share</a>
            <button data-remove data-remove-id={t.id} onClick={() => setItems((was) => removeTodo(was, t.id))}>remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
