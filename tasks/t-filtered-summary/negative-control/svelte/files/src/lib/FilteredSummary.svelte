<!-- NOT A DELIVERABLE. The negative control for t-filtered-summary in svelte:
     the summary is held in state and rebuilt when a row is added and not when
     the search changes. That is n-derived-value-from-stale-input exactly. -->
<script lang="ts">
  const matching = (rows: string[], search: string): string[] => {
    const needle = search.trim().toLowerCase();
    return needle === '' ? rows : rows.filter((r) => r.toLowerCase().includes(needle));
  };

  let rows = $state<string[]>([]);
  let search = $state('');
  let fresh = $state('');
  let summary = $state('0 of 0 shown');

  const shown = $derived(matching(rows, search));

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };
  const writeSearch = (e: Event) => { search = (e.target as HTMLInputElement).value; };

  const add = () => {
    if (!fresh.trim()) return;
    const next = [...rows, fresh];
    rows = next;
    summary = `${matching(next, search).length} of ${next.length} shown`;
    fresh = '';
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={add}>Add</button>
  <input data-search value={search} oninput={writeSearch} />
  <ul>
    {#each shown as row, i (`${row}-${i}`)}
      <li data-row>{row}</li>
    {/each}
  </ul>
  <span data-summary>{summary}</span>
</div>
