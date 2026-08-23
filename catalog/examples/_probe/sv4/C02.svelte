<!-- Are reactive statements ordered by what they depend on, or by where they are written? -->
<script>
  let a = 1;
  let doubled;
  let quad;
  $: quad = doubled * 2;
  $: doubled = a * 2;
</script>
<button data-go on:click={() => { a = 1; }}>go</button>
<span data-out>{String(quad)}</span>
