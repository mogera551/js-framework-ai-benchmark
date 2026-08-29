import { useState } from 'react';
import { clearCompleted, createState, setFilter, toggleTodo, type Filter, type State } from './lib/store';
import { visibleTodos } from './lib/filter';

export default function App() {
  const [state, setState] = useState<State>(createState);
  const filters: Filter[] = ['all', 'active', 'done'];

  return (
    <div data-app>
      {filters.map((f) => (
        <button key={f} data-filter data-filter-name={f} onClick={() => setState((s) => setFilter(s, f))}>{f}</button>
      ))}
      <button data-clear onClick={() => setState(clearCompleted)}>Clear completed</button>
      <ul>
        {visibleTodos(state).map((t) => (
          <li key={t.id} data-row data-row-id={t.id}>
            <input type="checkbox" data-done checked={t.done} onChange={() => setState((s) => toggleTodo(s, t.id))} />
            <span data-text>{t.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
