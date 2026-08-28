// The reference implementation of t-due-dates for solid.
import { createSignal, For, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { add, ordered, overdue, remove, type Item } from './lib/plan';

export function Plan(): JSX.Element {
  const [items, setItems] = createSignal<Item[]>([]);
  const [fresh, setFresh] = createSignal('');
  const [due, setDue] = createSignal('');

  const put = () => {
    if (!fresh().trim()) return;
    setItems((was) => add(was, fresh(), due()));
    setFresh('');
    setDue('');
  };

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <input data-due value={due()} onInput={(e) => setDue(e.currentTarget.value)} />
      <button data-add onClick={put}>Add</button>
      <ul>
        <For each={ordered(items())}>{(item) => (
          <li data-row>
            <span data-text>{item.text}</span>
            <span data-due-shown>{item.due}</span>
            <Show when={overdue(item.due)}><span data-overdue>past</span></Show>
            <button data-remove onClick={() => setItems((was) => remove(was, item.id))}>Take off</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
