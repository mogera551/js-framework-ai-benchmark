<!-- The reference implementation of t-sync-rows for svelte.
     What arrives from the service is shown as it arrives: a row keeps the id the
     service gave it. A sync that brings in a new row inserts one row, and a sync
     that brings in nothing new changes nothing at all. -->
<script lang="ts">
  import { loadRows, type Row } from './api';

  let rows = $state<Row[]>([]);
  let round = 0;

  const sync = () => {
    loadRows(round).then((next) => {
      round += 1;
      rows = next;
    });
  };

  $effect(() => { sync(); });
</script>

<div data-app>
  <button data-sync onclick={sync}>Sync</button>
  <ul>
    {#each rows as row (row.id)}
      <li data-row>
        <span data-text>{row.text}</span>
        <input data-note />
      </li>
    {/each}
  </ul>
</div>
