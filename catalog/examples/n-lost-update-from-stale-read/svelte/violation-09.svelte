<!-- VIOLATION 09 of n-lost-update-from-stale-read (svelte) — a raw state is replaced wholesale twice from the same object.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  let pair = $state.raw({ a: 0, b: 0 });

  const bumpTwice = () => {
    const seen = pair;
    pair = { a: seen.a + 1, b: seen.b };
    pair = { a: seen.a, b: seen.b + 1 };
  };
</script>

<button data-btn="09" onclick={bumpTwice}>{pair.a + pair.b}</button>
