<!-- Does mutating an object in place, without assigning it back, reach the screen? -->
<script>
  let held = { n: 1 };
</script>
<button data-go on:click={() => { held.n = 2; }}>go</button>
<span data-out>{held.n}</span>
