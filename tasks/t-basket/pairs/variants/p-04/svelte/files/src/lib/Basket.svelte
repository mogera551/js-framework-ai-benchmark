<!-- The reference implementation of t-basket for svelte.

     Every change to the basket goes through src/lib/basket.ts, which is where
     the task's logic is. -->
<script lang="ts">
  import { add, change, remove, total, wanted, type Item } from './basket';

  let items = $state<Item[]>([]);
  let fresh = $state('');
  let onlyWanted = $state(false);

  const shown = $derived(onlyWanted ? wanted(items) : items);
  const sum = $derived(total(items));

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };
  const addItem = () => {
    if (!fresh.trim()) return;
    items = add(items, fresh);
    fresh = '';
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={addItem}>Add</button>
  <button data-only-wanted onclick={() => (onlyWanted = !onlyWanted)}>Only what is wanted</button>
  <ul>
    {#each shown as item (item.id)}
      <li data-row>
        <span data-name>{item.name}</span>
        <span data-qty>{item.qty}</span>
        <button data-more onclick={() => (items = change(items, item.id, 1))}>More</button>
        <button data-less onclick={() => (items = change(items, item.id, -1))}>Fewer</button>
        <button data-remove onclick={() => (items = remove(items, item.id))}>Take out</button>
      </li>
    {/each}
  </ul>
  <span data-total>{sum}</span>
</div>
