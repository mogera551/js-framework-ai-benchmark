<!-- The starting tree of t-move-up for svelte - NOT the reference.
     §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
     added to it. This is that codebase: the rows and their boxes, with no way to
     move a row. It builds, and it fails the core acceptance set. -->
<script lang="ts">
  import { ROWS, type Row } from './rows';

  let rows = $state<Row[]>(ROWS);
</script>

<div data-app>
  <ul>
    {#each rows as row, i (row.id)}
      <li data-row>
        <span data-text>{row.text}</span>
        <input data-note />
      </li>
    {/each}
  </ul>
</div>
