<!-- The plan, for svelte. -->
<script lang="ts">
  import { add, remove, type Item } from './plan';

  let items = $state<Item[]>([]);
  let fresh = $state('');

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };

  const put = () => {
    if (!fresh.trim()) return;
    items = add(items, fresh);
    fresh = '';
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={put}>Add</button>
  <ul>
    {#each items as item (item.id)}
      <li data-row>
        <span data-text>{item.text}</span>
        <button data-remove onclick={() => (items = remove(items, item.id))}>Take off</button>
      </li>
    {/each}
  </ul>
</div>
