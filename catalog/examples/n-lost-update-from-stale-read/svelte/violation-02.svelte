<!-- VIOLATION 02 of n-lost-update-from-stale-read (svelte) — a loop applying one update per item from the same copy.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    const seen = count;
    ['a', 'b'].forEach(() => { count = seen + 1; });
  };
</script>

<button data-btn="02" onclick={bumpTwice}>{count}</button>
