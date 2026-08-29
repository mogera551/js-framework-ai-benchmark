<!-- NOT A DELIVERABLE. The negative control for t-loaded-count in svelte: the status
     and the rows are no longer one step. The status says ready while the rows are
     still on their way, the note is written against that page, and it says so for
     good. That is n-partial-state-observed exactly. -->
<script lang="ts">
  import { loadRows } from '../lib/api';

  let rows = $state<string[]>([]);
  let status = $state<'idle' | 'loading' | 'ready'>('idle');
  let note = $state('');
  // A plain variable, not $state: what the status was last time the note was
  // considered. An effect that read the state it writes would schedule itself.
  let was: 'idle' | 'loading' | 'ready' = 'idle';

  // What the page loaded, noted when loading finishes and not again.
  $effect(() => {
    const now = status;
    const many = rows.length;
    if (was !== 'ready' && now === 'ready') note = `Loaded ${many} rows`;
    was = now;
  });

  const load = () => {
    status = 'loading';
    loadRows(rows.length).then((next) => {
      status = 'ready';
      setTimeout(() => { rows = next; }, 0);
    });
  };
</script>

<div data-app>
  <button data-load onclick={load}>Load</button>
  <span data-status>{status}</span>
  <ul>
    {#each rows as row (row)}
      <li data-row>{row}</li>
    {/each}
  </ul>
  <span data-note>{note}</span>
</div>
