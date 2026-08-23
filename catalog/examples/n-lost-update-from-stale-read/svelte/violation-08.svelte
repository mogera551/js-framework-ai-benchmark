<!-- VIOLATION 08 of n-lost-update-from-stale-read (svelte) — the value comes from a snapshot of the state.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  const state = $state({ count: 0 });

  const bumpTwice = () => {
    const snapshot = $state.snapshot(state);
    state.count = snapshot.count + 1;
    state.count = snapshot.count + 1;
  };
</script>

<button data-btn="08" onclick={bumpTwice}>{state.count}</button>
