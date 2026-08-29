<!-- VIOLATION 01 of n-lost-update-from-stale-read (svelte) — two writes computed from a value copied out first.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    const seen = count;
    count = seen + 1;
    count = seen + 1;
  };
</script>

<button data-btn="01" onclick={bumpTwice}>{count}</button>
