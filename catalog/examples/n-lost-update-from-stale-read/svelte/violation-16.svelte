<!-- VIOLATION 16 of n-lost-update-from-stale-read (svelte) — the writes go through a helper that keeps only the last one asked for.
     Both updates are expressed correctly. The layer between them and the state
     coalesces to the last, so the second discards the first. -->
<script lang="ts">
  let count = $state(0);
  let pending: ((p: number) => number) | null = null;

  const ask = (f: (p: number) => number) => {
    pending = f;                             // the last one asked for wins
    queueMicrotask(() => {
      const g = pending;
      if (!g) return;
      pending = null;
      count = g(count);
    });
  };

  const bumpTwice = () => { ask((p) => p + 1); ask((p) => p + 1); };
</script>

<button data-btn="16" onclick={bumpTwice}>{count}</button>
