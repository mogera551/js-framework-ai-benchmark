<!-- NOT A DELIVERABLE. The negative control for t-drop-first in svelte: the rows
     are identified by their POSITION (keyed on i) and nothing else is changed. The
     framework is told the second row is still the second row after the first word
     goes, so it keeps the second box where it is and changes the word beside it.
     What was written beside Beta ends up beside Gamma. That is
     n-list-row-state-follows-wrong-row exactly. -->
<script lang="ts">
  let words = $state<string[]>(['Alpha', 'Beta', 'Gamma']);

  const dropFirst = () => { words = words.slice(1); };
</script>

<div data-app>
  <button data-drop onclick={dropFirst}>Drop first</button>
  <ul>
    {#each words as word, i (i)}
      <li data-row>
        <span data-word>{word}</span>
        <input data-note />
      </li>
    {/each}
  </ul>
</div>
