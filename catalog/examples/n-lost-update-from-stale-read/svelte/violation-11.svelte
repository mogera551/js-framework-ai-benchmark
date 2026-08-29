<!-- VIOLATION 11 of n-lost-update-from-stale-read (svelte) — both writes happen after an await, from the value read before it.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    const seen = count;
    void (async () => {
      await Promise.resolve();
      count = seen + 1;
      count = seen + 1;
    })();
  };
</script>

<button data-btn="11" onclick={bumpTwice}>{count}</button>
