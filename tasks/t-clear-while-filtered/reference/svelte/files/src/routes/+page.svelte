<script lang="ts">
  import { clearCompleted, createState, setFilter, toggleTodo, type Filter, type State } from '$lib/store';
  import { visibleTodos } from '$lib/filter';

  let state = $state<State>(createState());
  const filters: Filter[] = ['all', 'active', 'done'];
</script>

<div data-app>
  {#each filters as f (f)}
    <button data-filter data-filter-name={f} onclick={() => (state = setFilter(state, f))}>{f}</button>
  {/each}
  <button data-clear onclick={() => (state = clearCompleted(state))}>Clear completed</button>
  <ul>
    {#each visibleTodos(state) as t (t.id)}
      <li data-row data-row-id={t.id}>
        <input type="checkbox" data-done checked={t.done} onchange={() => (state = toggleTodo(state, t.id))} />
        <span data-text>{t.text}</span>
      </li>
    {/each}
  </ul>
</div>
