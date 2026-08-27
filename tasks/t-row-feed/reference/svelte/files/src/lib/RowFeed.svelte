<!-- The reference implementation of t-row-feed for svelte.
     The effect that subscribes hands the undo function back to the framework,
     and that is the whole of the norm this task targets. Because it depends on
     WHICH row is picked, picking a second row undoes the first one. -->
<script lang="ts">
  import { pulse, subscribe } from './feed';
  type Row = { id: number; name: string };

  let rows = $state<Row[]>([]);
  let picked = $state<number | null>(null);
  let fresh = $state('');
  let tally = $state(0);
  let nextId = 1;

  const pickedRow = $derived(rows.find((r) => r.id === picked) ?? null);

  $effect(() => {
    if (picked === null) return;
    return subscribe(() => { tally += 1; });
  });

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };

  const add = () => {
    if (!fresh.trim()) return;
    rows = [...rows, { id: nextId++, name: fresh }];
    fresh = '';
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={add}>Add</button>
  <button data-pulse onclick={() => pulse()}>Pulse</button>
  <ul>
    {#each rows as row (row.id)}
      <li data-row><button data-pick onclick={() => (picked = row.id)}>{row.name}</button></li>
    {/each}
  </ul>
  <span data-count>{tally}</span>
  {#if pickedRow}
    <div data-detail>
      <span data-name>{pickedRow.name}</span>
      <button data-close onclick={() => (picked = null)}>Close</button>
    </div>
  {/if}
</div>
