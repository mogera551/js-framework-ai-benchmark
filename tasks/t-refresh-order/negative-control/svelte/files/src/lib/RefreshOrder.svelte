<!-- NOT A DELIVERABLE. The negative control for t-refresh-order in svelte: the rows are
     identified by their POSITION (keyed on i) and nothing else is changed. The
     framework is told the row at that position is the same row it was, so it holds
     the box still and puts a different row's text beside it. The writing stays
     where it was on the page instead of going with its row. That is
     n-list-row-state-follows-wrong-row exactly. -->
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
    {#each rows as row, i (i)}
      <li data-row>
        <span data-text>{row.text}</span>
        <input data-note />
      </li>
    {/each}
  </ul>
</div>
