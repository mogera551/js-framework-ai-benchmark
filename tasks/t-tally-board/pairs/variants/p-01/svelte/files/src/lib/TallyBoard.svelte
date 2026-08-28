<!-- The reference implementation of t-tally-board for svelte.

     Every change to the board goes through src/lib/tally.ts, which is where the
     task's logic is. The component holds the list and renders it. -->
<script lang="ts">
  import { START, bump, reset, total, type Tally } from './tally';

  let tallies = $state<Tally[]>(START);
  const sum = $derived(total(tallies));

  const count = (id: string) => { tallies = bump(tallies, id); };
  const startAgain = () => { tallies = reset(tallies); };
</script>

<div data-app>
  <ul>
    {#each tallies as tally (tally.id)}
      <li data-row>
        <span data-label>{tally.label}</span>
        <span data-count>{tally.count}</span>
        <button data-bump onclick={() => count(tally.id)}>Count</button>
      </li>
    {/each}
  </ul>
  <span data-total>{sum}</span>
  <button data-reset onclick={startAgain}>Start again</button>
</div>
