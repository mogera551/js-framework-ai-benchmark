<!-- The reference implementation of t-loaded-count for svelte.
     The rows and the status move in one step, so the note — which is written when
     loading finishes and never again — is written against a page that already has
     the rows on it. -->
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
      rows = next;
      status = 'ready';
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
