<!-- VIOLATION 08 of n-lost-update-from-stale-read (svelte) — the value comes from a snapshot of the held.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  const held = $state({ count: 0 });

  const bumpTwice = () => {
    const snapshot = $state.snapshot(held);
    held.count = snapshot.count + 1;
    held.count = snapshot.count + 1;
  };
</script>

<button data-btn="08" onclick={bumpTwice}>{held.count}</button>
