<!-- REFERENCE 16 of n-lost-update-from-stale-read (svelte) — the writes go through a helper that keeps only the last one asked for.
     Each update reads the value at the moment it writes it, so both land and
     the count reaches two. -->
<script lang="ts">
  let count = $state(0);
  let pending: Array<(p: number) => number> = [];

  const ask = (f: (p: number) => number) => {
    pending.push(f);
    queueMicrotask(() => {
      const fs = pending;
      if (!fs.length) return;
      pending = [];
      count = fs.reduce((acc, g) => g(acc), count);
    });
  };

  const bumpTwice = () => { ask((p) => p + 1); ask((p) => p + 1); };
</script>

<button data-btn="16" onclick={bumpTwice}>{count}</button>
