<!-- Does a reactive statement re-run when a value it did not read this time changes? -->
<script>
  let flag = false;
  let value = 'first';
  let runs = 0;
  $: { runs += 1; if (flag) value; }
</script>
<button data-go on:click={() => { value = 'second'; }}>go</button>
<span data-out>{runs}</span>
