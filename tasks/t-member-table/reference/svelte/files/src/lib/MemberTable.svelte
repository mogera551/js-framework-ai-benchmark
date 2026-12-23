<!-- The reference implementation of t-member-table for svelte. -->
<script lang="ts">
  import { MEMBERS } from './members';

  type Column = 'name' | 'town' | 'joined';
  const COLUMNS: [Column, string][] = [['name', 'Name'], ['town', 'Town'], ['joined', 'Joined']];

  let typed = $state('');
  let by = $state<Column | null>(null);
  let down = $state(false);

  const sort = (column: Column) => {
    down = column === by && !down;
    by = column;
  };

  const shown = $derived.by(() => {
    const wanted = typed.trim().toLowerCase();
    const found = MEMBERS.filter((m) => m.name.toLowerCase().includes(wanted) || m.town.toLowerCase().includes(wanted));
    const column = by;
    const way = down ? -1 : 1;
    return column ? found.sort((a, b) => (a[column] < b[column] ? -1 : a[column] > b[column] ? 1 : 0) * way) : found;
  });
</script>

<div data-app>
  <input data-search bind:value={typed} />
  <table>
    <thead>
      <tr>
        {#each COLUMNS as [column, title] (column)}
          <th>
            <button data-heading={column} onclick={() => sort(column)}>
              {title} <span data-way>{column !== by ? '' : down ? 'down' : 'up'}</span>
            </button>
          </th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each shown as m (m.id)}
        <tr data-member>
          <td data-name>{m.name}</td>
          <td data-town>{m.town}</td>
          <td data-joined>{m.joined}</td>
        </tr>
      {/each}
    </tbody>
  </table>
  <p data-count>{shown.length} of {MEMBERS.length} members</p>
  {#if shown.length === 0}
    <p data-none>no member matches</p>
  {/if}
</div>
