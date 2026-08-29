<!-- The reference implementation of t-drop-first for svelte.
     The rows are identified by the word itself (keyed on word), so when the first word
     goes the framework keeps each remaining row where it is — box and all — and
     what was written stays beside the word it was written beside. -->
<script lang="ts">
  let words = $state<string[]>(['Alpha', 'Beta', 'Gamma']);

  const dropFirst = () => { words = words.slice(1); };
</script>

<div data-app>
  <button data-drop onclick={dropFirst}>Drop first</button>
  <ul>
    {#each words as word, i (word)}
      <li data-row>
        <span data-word>{word}</span>
        <input data-note />
      </li>
    {/each}
  </ul>
</div>
