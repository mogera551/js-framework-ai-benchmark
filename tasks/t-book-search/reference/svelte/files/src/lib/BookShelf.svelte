<!-- The reference implementation of t-book-search for svelte. Every rule about an
     answer that can arrive at the wrong moment is in ./shelf.ts; the component renders
     the view it hands over and passes the reader's actions in. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { createShelf, OPENING, type View } from './shelf';

  let view = $state.raw<View>(OPENING);
  const shelf = createShelf((v) => { view = v; });

  onMount(() => shelf.open());

  const onSearch = (e: Event) => shelf.search((e.target as HTMLInputElement).value);
</script>

<div data-app>
  <input data-search oninput={onSearch} />
  <p data-state>{view.state}</p>
  {#if view.state === 'failed'}
    <button data-retry onclick={() => shelf.retry()}>Retry</button>
  {/if}
  <ul>
    {#each view.rows as r (r.id)}
      <li data-book>
        <span data-title>{r.title}</span>
        <span data-star-state>{r.starred ? 'starred' : 'not starred'}</span>
        <button data-star onclick={() => shelf.toggleStar(r.id)}>Star</button>
        <button data-remove onclick={() => shelf.remove(r.id)}>Remove</button>
      </li>
    {/each}
  </ul>
</div>
