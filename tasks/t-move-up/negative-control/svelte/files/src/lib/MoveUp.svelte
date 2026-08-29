<!-- NOT A DELIVERABLE. The negative control for t-move-up in svelte: the rows are
     identified by their POSITION (keyed on i) and nothing else is changed. The two
     texts trade places and the two boxes do not, so each of the two rows is
     wearing the other's writing. That is n-list-row-state-follows-wrong-row exactly. -->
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
    {#each rows as row, i (i)}
      <li data-row>
        <span data-text>{row.text}</span>
        <input data-note />
        <button data-up onclick={() => moveUp(i)} disabled={i === 0}>Move up</button>
      </li>
    {/each}
  </ul>
</div>
