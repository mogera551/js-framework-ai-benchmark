<!-- NOT A DELIVERABLE. The negative control for t-remove-while-loading in svelte. -->
<script lang="ts">
  import { loadDetail, ROWS, type Row } from './api';

  let items = $state<Row[]>([...ROWS]);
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

  const remove = (id: string) => {
    items = items.filter((r) => r.id !== id);
    if (selected === id) selected = null;
  };
</script>

<div data-app>
  <ul>
    {#each items as row (row.id)}
      <li data-row data-row-id={row.id}>
        <button data-select data-select-id={row.id} onclick={() => (selected = row.id)}>{row.label}</button>
        <button data-remove data-remove-id={row.id} onclick={() => remove(row.id)}>Remove</button>
      </li>
    {/each}
  </ul>
  <div data-panel>
    <span data-state>{state}</span>
    <span data-detail>{detail}</span>
  </div>
</div>
