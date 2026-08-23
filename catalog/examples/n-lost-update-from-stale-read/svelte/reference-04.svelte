<!-- REFERENCE 04 of n-lost-update-from-stale-read (svelte) — an object whose two fields are each set from the same earlier snapshot.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  let pair = $state({ a: 0, b: 0 });

  const bumpTwice = () => {
    pair = { ...pair, a: pair.a + 1 };
    pair = { ...pair, b: pair.b + 1 };
  };
</script>

<button data-btn="04" onclick={bumpTwice}>{pair.a + pair.b}</button>
