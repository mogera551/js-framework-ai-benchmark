// The plan, for solid.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { add, remove, type Item } from './lib/plan';

export function Plan(): JSX.Element {
  const [items, setItems] = createSignal<Item[]>([]);
  const [fresh, setFresh] = createSignal('');

  const put = () => {
    if (!fresh().trim()) return;
    setItems((was) => add(was, fresh()));
    setFresh('');
  };

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={put}>Add</button>
      <ul>
        <For each={items()}>{(item) => (
          <li data-row>
            <span data-text>{item.text}</span>
            <button data-remove onClick={() => setItems((was) => remove(was, item.id))}>Take off</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
