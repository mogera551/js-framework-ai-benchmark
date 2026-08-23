<!-- Two writes in one handler: how many times does a reactive statement run? -->
<script>
  let a = 0;
  let b = 0;
  let runs = 0;
  $: { a; b; runs += 1; }
</script>
<button data-go on:click={() => { a = 1; b = 1; }}>go</button>
<span data-out>{runs}</span>
