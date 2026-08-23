<!-- VIOLATION 14 of n-lost-update-from-stale-read (svelte) — the second write is queued as a microtask that reads the same value.
     Both updates are computed from the same earlier read, so the second carries
     no knowledge of the first and replaces it. The count reaches one. -->
<script lang="ts">
  let count = $state(0);

  const bumpTwice = () => {
    const seen = count;
    const bump = () => { count = seen + 1; };
    bump();
    queueMicrotask(bump);
  };
</script>

<button data-btn="14" onclick={bumpTwice}>{count}</button>
