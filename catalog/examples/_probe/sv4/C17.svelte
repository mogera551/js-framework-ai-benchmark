<!-- Does a mutation made from outside the component reach the screen? -->
<script>
  export let outside = { n: 1 };
  let held = outside;
</script>
<button data-go on:click={() => { outside.n = 2; }}>go</button>
<span data-out>{held.n}</span>
