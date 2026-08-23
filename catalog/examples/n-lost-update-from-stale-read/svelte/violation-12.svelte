<!-- VIOLATION 12 of n-lost-update-from-stale-read (svelte) — the two writes sit in two separate promise continuations.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    const seen = count;
    void Promise.resolve().then(() => { count = seen + 1; });
    void Promise.resolve().then(() => { count = seen + 1; });
  };
</script>

<button data-btn="12" onclick={bumpTwice}>{count}</button>
