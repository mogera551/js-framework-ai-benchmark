<!-- The reference implementation of t-move-up for svelte.
     The rows are identified by the row's own id (keyed on row.id), so when two rows swap
     the framework moves each box with its row rather than leaving it where it
     was. -->
<script lang="ts">
  import { ROWS, type Row } from './rows';

  let rows = $state<Row[]>(ROWS);

  const moveUp = (at: number) => {
    if (at < 1) return;
    const next = [...rows];
    [next[at - 1], next[at]] = [next[at], next[at - 1]];
    rows = next;
  };
</script>

<div data-app>
  <ul>
    {#each rows as row, i (row.id)}
      <li data-row>
        <span data-text>{row.text}</span>
        <input data-note />
        <button data-up onclick={() => moveUp(i)} disabled={i === 0}>Move up</button>
      </li>
    {/each}
  </ul>
</div>
