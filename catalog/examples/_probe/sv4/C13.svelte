<!-- Does a list rebuilt in place move the index a row was given? -->
<script>
  let rows = [{ id: 'a' }, { id: 'b' }];
  let seen = '';
</script>
<button data-go on:click={() => { rows.reverse(); }}>go</button>
{#each rows as row, i (row.id)}
  <i data-row>{row.id}{i}</i>
{/each}
<span data-out>{rows.map((r, i) => r.id + i).join('') + seen}</span>
