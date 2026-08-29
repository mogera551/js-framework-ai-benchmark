<!-- The reference implementation of t-show-records for svelte.
     Each record is produced inside its own boundary. One that cannot be produced
     is shown as unavailable and reported under problems, and the records after it
     are shown as if nothing had happened. -->
<script lang="ts">
  import { RECENT, RECORDS, amountOf, type Record } from './records';

  type Line = { id: string; name: string; amount: string };

  let heading = $state('Nothing shown yet');
  let lines = $state<Line[]>([]);
  let problems = $state<string[]>([]);

  const total = $derived(lines.filter((l) => l.amount !== 'unavailable').length);

  const show = (which: 'recent' | 'all') => {
    heading = which === 'all' ? 'All records' : 'Recent records';
    lines = [];
    problems = [];
    const wanted: Record[] = which === 'all' ? RECORDS : RECORDS.filter((r) => RECENT.includes(r.id));
    for (const record of wanted) {
      try {
        const amount = String(amountOf(record));
        lines = [...lines, { id: record.id, name: record.name, amount }];
      } catch (e) {
        lines = [...lines, { id: record.id, name: record.name, amount: 'unavailable' }];
        problems = [...problems, `${record.name}: ${(e as Error).message}`];
      }
    }
  };
</script>

<div data-app>
  <h1 data-heading>{heading}</h1>
  <button data-recent onclick={() => show('recent')}>Show recent</button>
  <button data-all onclick={() => show('all')}>Show all</button>
  <ul>
    {#each lines as line (line.id)}
      <li data-row>
        <span data-name>{line.name}</span>
        <span data-amount>{line.amount}</span>
      </li>
    {/each}
  </ul>
  <ul>
    {#each problems as problem (problem)}
      <li data-problem>{problem}</li>
    {/each}
  </ul>
  <span data-total>{total}</span>
</div>
