<!-- NOT A DELIVERABLE. The negative control for t-show-records in svelte: THE BOUNDARY IS
     GONE and nothing else is changed. The first record that cannot be produced
     ends the whole pass, so the records before it stand, the records after it
     never appear, and the heading has already been changed to say what is being
     shown. Nothing is reported. That is n-render-error-leaves-partial-ui exactly —
     both halves of it. -->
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
      const amount = String(amountOf(record));
      lines = [...lines, { id: record.id, name: record.name, amount }];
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
