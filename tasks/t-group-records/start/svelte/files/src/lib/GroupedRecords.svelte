<!-- The starting tree of t-group-records for svelte - NOT the reference.
     §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
     added to it. This is that codebase: the groups, the records and the totals,
     with NO boundary anywhere. It builds, and it fails the core acceptance set on
     the record whose amount was never a number. -->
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
        rows.push({ id: record.id, name: record.name, amount: String(amountOf(record)) });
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
