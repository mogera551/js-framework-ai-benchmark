<!-- The reference implementation of t-filtered-summary for svelte.
     The summary is worked out from both the rows and the search, every time. -->
<script lang="ts">
  const matching = (rows: string[], search: string): string[] => {
    const needle = search.trim().toLowerCase();
    return needle === '' ? rows : rows.filter((r) => r.toLowerCase().includes(needle));
  };

  let rows = $state<string[]>([]);
  let search = $state('');
  let fresh = $state('');

  const shown = $derived(matching(rows, search));
  const summary = $derived(`${shown.length} of ${rows.length} shown`);

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };
  const writeSearch = (e: Event) => { search = (e.target as HTMLInputElement).value; };

  const add = () => {
    if (!fresh.trim()) return;
    rows = [...rows, fresh];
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
