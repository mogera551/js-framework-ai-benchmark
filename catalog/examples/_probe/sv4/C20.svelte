<!-- Does a nested array, mutated in place through the object that holds it,
     reach the screen? -->
<script>
  let held = { rows: ['a'] };
  const bump = () => { held.rows.push('b'); };
</script>
<button data-go on:click={bump}>go</button>
<span data-out>{held.rows.join('')}</span>
