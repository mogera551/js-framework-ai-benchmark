<!-- The reference implementation of t-find-rows for svelte.
     The filter shows the rows it kept, exactly as they are. A row keeps its own
     id whether it is on screen or not, so narrowing the list removes nodes and
     moves the rest, and a box somebody ticked is still ticked. -->
<script lang="ts">
  import { BIRDS } from './birds';

  let needle = $state('');

  const shown = $derived.by(() => {
    const kept = BIRDS.filter((b) => b.name.toLowerCase().includes(needle.toLowerCase()));
    return kept;
  });

  const write = (e: Event) => { needle = (e.target as HTMLInputElement).value; };
</script>

<div data-app>
  <input data-search value={needle} oninput={write} />
  <ul>
    {#each shown as bird (bird.id)}
      <li data-row>
        <span data-name>{bird.name}</span>
        <input data-pick type="checkbox" />
      </li>
    {/each}
  </ul>
</div>
