<script lang="ts">
  import { addTodo, remaining, removeTodo, toggleTodo, type Todo } from './todo';
  import { byNewestFirst } from './order';
  import { shareLink } from './share';

  let items = $state<Todo[]>([
    { id: '1', text: 'Buy milk', done: false },
    { id: '2', text: 'a + b', done: false },
  ]);
  let text = $state('');
  let newestFirst = $state(false);

  const shown = $derived(newestFirst ? byNewestFirst(items) : items);
  const left = $derived(remaining(items));

  const add = () => { items = addTodo(items, text); text = ''; };
</script>

<div data-app>
  <input data-text value={text} oninput={(e) => (text = (e.target as HTMLInputElement).value)} />
  <button data-add onclick={add}>Add</button>
  <button data-order onclick={() => (newestFirst = !newestFirst)}>Newest first</button>
  <span data-remaining>{left}</span>
  <ul>
    {#each shown as t (t.id)}
      <li data-row data-row-id={t.id} data-done={String(t.done)}>
        <span data-label>{t.text}</span>
        <button data-toggle data-toggle-id={t.id} onclick={() => (items = toggleTodo(items, t.id))}>toggle</button>
        <a data-share data-share-id={t.id} href={shareLink(t.text)}>share</a>
        <button data-remove data-remove-id={t.id} onclick={() => (items = removeTodo(items, t.id))}>remove</button>
      </li>
    {/each}
  </ul>
</div>
