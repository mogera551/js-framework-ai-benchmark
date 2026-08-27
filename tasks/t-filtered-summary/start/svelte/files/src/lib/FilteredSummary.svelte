<!-- The starting tree of t-filtered-summary for svelte - NOT the reference.
     §4.1 puts an L4 task on an existing codebase and asks for a requirement to
     be added to it. This is that codebase: the list and the search over it,
     with no summary. -->
<script lang="ts">
  const matching = (rows: string[], search: string): string[] => {
    const needle = search.trim().toLowerCase();
    return needle === '' ? rows : rows.filter((r) => r.toLowerCase().includes(needle));
  };

  let rows = $state<string[]>([]);
  let search = $state('');
  let fresh = $state('');

  const shown = $derived(matching(rows, search));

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
</div>
