<!-- REFERENCE 09 of n-lost-update-from-stale-read (svelte) — a raw state is replaced wholesale twice from the same object.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  let pair = $state.raw({ a: 0, b: 0 });

  const bumpTwice = () => {
    pair = { ...pair, a: pair.a + 1 };
    pair = { ...pair, b: pair.b + 1 };
  };
</script>

<button data-btn="09" onclick={bumpTwice}>{pair.a + pair.b}</button>
