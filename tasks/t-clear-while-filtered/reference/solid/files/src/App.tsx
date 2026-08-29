import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { clearCompleted, createState, setFilter, toggleTodo, type Filter, type State } from './lib/store';
import { visibleTodos } from './lib/filter';

export default function App(): JSX.Element {
  const [state, setState] = createSignal<State>(createState());
  const filters: Filter[] = ['all', 'active', 'done'];

  return (
    <div data-app>
      <For each={filters}>{(f) => (
        <button data-filter data-filter-name={f} onClick={() => setState((s) => setFilter(s, f))}>{f}</button>
      )}</For>
      <button data-clear onClick={() => setState(clearCompleted)}>Clear completed</button>
      <ul>
        <For each={visibleTodos(state())}>{(t) => (
          <li data-row data-row-id={t.id}>
            <input type="checkbox" data-done checked={t.done} onChange={() => setState((s) => toggleTodo(s, t.id))} />
            <span data-text>{t.text}</span>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
