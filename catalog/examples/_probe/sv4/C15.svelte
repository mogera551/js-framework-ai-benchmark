<!-- Deep reactivity is the headline of Svelte 5's state model. Does a mutation
     the compiler cannot see, made through a local alias, reach the screen? -->
<script>
  let held = { inner: { n: 1 } };
  const bump = () => { const alias = held.inner; alias.n = 2; };
</script>
<button data-go on:click={bump}>go</button>
<span data-out>{held.inner.n}</span>
