<!-- The reference implementation of t-refresh-order for svelte.
     The rows are identified by the row's own id (keyed on row.id), so when the service
     sends the list back in another order the framework moves each box with its
     row rather than leaving it where it was. -->
<script lang="ts">
  import { loadRows, type Row } from './api';

  let rows = $state<Row[]>([]);
  let round = 0;

  const fetchRound = () => {
    loadRows(round).then((next) => {
      round += 1;
      rows = next;
    });
  };

  $effect(() => { fetchRound(); });
</script>

<div data-app>
  <button data-refresh onclick={fetchRound}>Refresh</button>
  <ul>
    {#each rows as row, i (row.id)}
      <li data-row>
        <span data-text>{row.text}</span>
        <input data-note />
      </li>
    {/each}
  </ul>
</div>
