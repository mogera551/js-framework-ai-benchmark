<!-- Does assigning a variable its own object back count as a change? -->
<script>
  let held = { n: 1 };
  let runs = 0;
  $: { held; runs += 1; }
</script>
<button data-go on:click={() => { held = held; }}>go</button>
<span data-out>{runs}</span>
