import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { addTodo, remaining, removeTodo, toggleTodo, type Todo } from './lib/todo';
import { byNewestFirst } from './lib/order';
import { shareLink } from './lib/share';

const SEED: Todo[] = [
  { id: '1', text: 'Buy milk', done: false },
  { id: '2', text: 'a + b', done: false },
];

export function TodoList(): JSX.Element {
  const [items, setItems] = createSignal<Todo[]>(SEED);
  const [text, setText] = createSignal('');
  const [newestFirst, setNewestFirst] = createSignal(false);

  const shown = () => (newestFirst() ? byNewestFirst(items()) : items());

  return (
    <div data-app>
      <input data-text value={text()} onInput={(e) => setText(e.currentTarget.value)} />
      <button data-add onClick={() => { setItems((was) => addTodo(was, text())); setText(''); }}>Add</button>
      <button data-order onClick={() => setNewestFirst((was) => !was)}>Newest first</button>
      <span data-remaining>{remaining(items())}</span>
      <ul>
        <For each={shown()}>{(t) => (
          <li data-row data-row-id={t.id} data-done={String(t.done)}>
            <span data-label>{t.text}</span>
            <button data-toggle data-toggle-id={t.id} onClick={() => setItems((was) => toggleTodo(was, t.id))}>toggle</button>
            <a data-share data-share-id={t.id} href={shareLink(t.text)}>share</a>
            <button data-remove data-remove-id={t.id} onClick={() => setItems((was) => removeTodo(was, t.id))}>remove</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
