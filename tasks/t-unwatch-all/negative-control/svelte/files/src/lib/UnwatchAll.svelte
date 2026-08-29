<!-- The reference implementation of t-unwatch-all for svelte. -->
<script lang="ts">
  import { pulse } from './feed';
  import Row from './Row.svelte';

  const ROWS = [
    { id: 'a', label: 'Alpha' },
    { id: 'b', label: 'Bravo' },
  ];

  let count = $state(0);
  let generation = $state(0);
  const answer = () => { count += 1; };
  const unwatchAll = () => { generation += 1; };
</script>

<div data-app>
  <button data-pulse onclick={() => pulse()}>Pulse</button>
  <button data-unwatch-all onclick={unwatchAll}>Unwatch all</button>
  <span data-count>{count}</span>
  <ul>
    {#each ROWS as row (`${row.id}-${generation}`)}
      <Row id={row.id} label={row.label} onAnswer={answer} />
    {/each}
  </ul>
</div>
