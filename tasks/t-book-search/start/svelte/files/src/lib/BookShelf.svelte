<!-- The library's shelf: every book, asked of the service when the page opens, each
     with its star. A star is changed once the service has answered. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { search, star, type Book } from './api';

  let status = $state<'loading' | 'ready' | 'failed'>('loading');
  let books = $state<Book[]>([]);

  onMount(() => {
    search('').then((found) => { books = found; status = 'ready'; }, () => { status = 'failed'; });
  });

  const toggle = (b: Book) => {
    const starred = !b.starred;
    star(b.id, starred).then(() => { books = books.map((x) => (x.id === b.id ? { ...x, starred } : x)); });
  };
</script>

<div data-app>
  <p data-state>{status}</p>
  <ul>
    {#each books as b (b.id)}
      <li data-book>
        <span data-title>{b.title}</span>
        <span data-star-state>{b.starred ? 'starred' : 'not starred'}</span>
        <button data-star onclick={() => toggle(b)}>Star</button>
      </li>
    {/each}
  </ul>
</div>
