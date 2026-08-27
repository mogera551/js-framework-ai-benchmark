<!-- NOT A DELIVERABLE. The negative control for t-sync-rows in svelte: every answer from
     the service is given ids STAMPED WITH THE FETCH THEY CAME BACK ON, and nothing
     else is changed. Every row is therefore a new row on every sync — including a
     sync that brought back exactly what the page was already showing — so every
     row is thrown away and made again, and the note somebody was writing goes with
     it. That is n-list-row-interaction-lost exactly. -->
<script lang="ts">
  import { loadRows, type Row } from './api';

  let rows = $state<Row[]>([]);
  let round = 0;

  const sync = () => {
    loadRows(round).then((next) => {
      round += 1;
      rows = next.map((r) => ({ ...r, id: `${round}-${r.id}` }));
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
