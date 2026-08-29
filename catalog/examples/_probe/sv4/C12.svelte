<!-- Does a reactive statement that writes what it reads settle, and where? -->
<script>
  let n = 0;
  let capped = 0;
  $: capped = n > 3 ? 3 : n;
</script>
<button data-go on:click={() => { n = 10; }}>go</button>
<span data-out>{capped}</span>
