<!-- The reference implementation of t-add-to-top for svelte.
     A row is identified by its own id and nothing else (keyed on word.id), so adding a word
     at the front inserts one row and disturbs none of the others. Whatever a row
     was holding — the focus, what had been typed and not submitted — it is still
     holding. -->
<script lang="ts">
  import { WORDS, type Word } from './words';

  let words = $state<Word[]>(WORDS);
  let made = 0;

  const addToTop = () => {
    made += 1;
    words = [{ id: `n${made}`, text: `New ${made}` }, ...words];
  };
</script>

<div data-app>
  <button data-add onclick={addToTop}>Add to top</button>
  <ul>
    {#each words as word (word.id)}
      <li data-row>
        <span data-word>{word.text}</span>
        <input data-note />
      </li>
    {/each}
  </ul>
</div>
