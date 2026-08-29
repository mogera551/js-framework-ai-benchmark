<!-- NOT A DELIVERABLE. The negative control for t-group-records in svelte:
     THE BOUNDARY IS AROUND THE GROUP INSTEAD OF AROUND THE RECORD, and nothing
     else is changed. It contains the failure perfectly well - nothing crashes,
     the other group is untouched, something is reported - and it still loses the
     two records either side of the one that failed, and names the group rather
     than the record. That is n-render-error-leaves-partial-ui: containment that
     is real and much too wide. -->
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
      try {
        const rows: Row[] = [];
        for (const record of group.records) {
          rows.push({ id: record.id, name: record.name, amount: String(amountOf(record)) });
        }
        shown = [...shown, { id: group.id, name: group.name, rows }];
      } catch (e) {
        shown = [...shown, { id: group.id, name: group.name, rows: [] }];
        problems = [...problems, `${group.name}: ${(e as Error).message}`];
      }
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
