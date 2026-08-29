<!-- The existing codebase this task hands over, correct as it stands, for svelte. -->
<script lang="ts">
  import { loadDetail, ROWS } from './api';

  let selected = $state<string | null>(null);
  let detail = $state('');
  let state = $state<'idle' | 'loading' | 'ready'>('idle');

  $effect(() => {
    const id = selected;
    if (id === null) {
      detail = '';
      state = 'idle';
      return;
    }
    detail = '';
    state = 'loading';
    loadDetail(id).then((text) => {
      detail = text;
      state = 'ready';
    });
  });

</script>

<div data-app>
  <ul>
    {#each ROWS as row (row.id)}
      <li data-row data-row-id={row.id}>
        <button data-select data-select-id={row.id} onclick={() => (selected = row.id)}>{row.label}</button>
      </li>
    {/each}
  </ul>
  <div data-panel>
    <span data-state>{state}</span>
    <span data-detail>{detail}</span>
  </div>
</div>
