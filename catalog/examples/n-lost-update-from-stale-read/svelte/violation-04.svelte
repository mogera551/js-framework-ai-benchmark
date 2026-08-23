<!-- VIOLATION 04 of n-lost-update-from-stale-read (svelte) — an object whose two fields are each set from the same earlier snapshot.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  let pair = $state({ a: 0, b: 0 });

  const bumpTwice = () => {
    const seen = { ...pair };
    pair = { ...seen, a: seen.a + 1 };
    pair = { ...seen, b: seen.b + 1 };
  };
</script>

<button data-btn="04" onclick={bumpTwice}>{pair.a + pair.b}</button>
