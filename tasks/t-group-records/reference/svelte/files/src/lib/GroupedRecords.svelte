<!-- The reference implementation of t-group-records for svelte.
     Each RECORD is produced inside its own boundary. A record that cannot be
     produced is shown as unavailable and named under problems; the records either
     side of it, in the same group, are shown as if nothing had happened. -->
<script lang="ts">
  import { GROUPS, amountOf } from './groups';

  type Row = { id: string; name: string; amount: string };
  type Shown = { id: string; name: string; rows: Row[] };

  let shown = $state<Shown[]>([]);
  let problems = $state<string[]>([]);

  const total = $derived(shown.flatMap((g) => g.rows).filter((r) => r.amount !== 'unavailable').length);

  const show = (which: 'fish' | 'all') => {
    shown = [];
    problems = [];
    const wanted = which === 'all' ? GROUPS : GROUPS.filter((g) => g.name === 'Fish');
    for (const group of wanted) {
      const rows: Row[] = [];
      for (const record of group.records) {
        try {
          rows.push({ id: record.id, name: record.name, amount: String(amountOf(record)) });
        } catch (e) {
          rows.push({ id: record.id, name: record.name, amount: 'unavailable' });
          problems = [...problems, `${record.name}: ${(e as Error).message}`];
        }
      }
      shown = [...shown, { id: group.id, name: group.name, rows }];
    }
  };
</script>

<div data-app>
  <button data-fish onclick={() => show('fish')}>Show fish</button>
  <button data-all onclick={() => show('all')}>Show everything</button>
  {#each shown as group (group.id)}
    <section data-group>
      <h2 data-group-name>{group.name}</h2>
      <ul>
        {#each group.rows as row (row.id)}
          <li data-row>
            <span data-name>{row.name}</span>
            <span data-amount>{row.amount}</span>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
  <ul>
    {#each problems as problem (problem)}
      <li data-problem>{problem}</li>
    {/each}
  </ul>
  <span data-total>{total}</span>
</div>
