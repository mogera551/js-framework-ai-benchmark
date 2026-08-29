<!-- VIOLATION 03 of n-lost-update-from-stale-read (svelte) — one helper called twice, closing over the value it captured.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    const seen = count;
    const inc = () => { count = seen + 1; };
    inc();
    inc();
  };
</script>

<button data-btn="03" onclick={bumpTwice}>{count}</button>
