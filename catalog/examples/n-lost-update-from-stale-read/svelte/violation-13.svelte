<!-- VIOLATION 13 of n-lost-update-from-stale-read (svelte) — the two writes happen in a timer, from the value read when it was set.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    const seen = count;
    setTimeout(() => { count = seen + 1; count = seen + 1; }, 5);
  };
</script>

<button data-btn="13" onclick={bumpTwice}>{count}</button>
