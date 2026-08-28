<!-- The reference implementation of t-due-dates for svelte. -->
<script lang="ts">
  import { add, ordered, overdue, remove, type Item } from './plan';

  let items = $state<Item[]>([]);
  let fresh = $state('');
  let due = $state('');

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };
  const writeDue = (e: Event) => { due = (e.target as HTMLInputElement).value; };

  const put = () => {
    if (!fresh.trim()) return;
    items = add(items, fresh, due);
    fresh = '';
    due = '';
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <input data-due value={due} oninput={writeDue} />
  <button data-add onclick={put}>Add</button>
  <ul>
    {#each ordered(items) as item (item.id)}
      <li data-row>
        <span data-text>{item.text}</span>
        <span data-due-shown>{item.due}</span>
        {#if overdue(item.due)}<span data-overdue>past</span>{/if}
        <button data-remove onclick={() => (items = remove(items, item.id))}>Take off</button>
      </li>
    {/each}
  </ul>
</div>
