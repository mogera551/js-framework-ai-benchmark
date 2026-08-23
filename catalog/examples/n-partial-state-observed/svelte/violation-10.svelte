<!-- VIOLATION 10 of n-partial-state-observed (svelte) — a store whose second change is deferred to a timer.
     The pair is committed in two steps, so a reader sees 1:0 — a combination
     that was never intended to exist. -->
<script lang="ts">

  let { onObserve }: { onObserve: (a: number, b: number) => void } = $props();

  let pair = $state({ a: 0, b: 0 });

  // The reader has to run on every render, and the top of the script runs once.
  // A derived the template reads runs every time either half moves, which is
  // what a reader of this pair is.
  const shown = $derived.by(() => {
    onObserve(pair.a, pair.b);
    return `${pair.a}:${pair.b}`;
  });

  const advance = () => {
    pair = { ...pair, a: 1 };
    setTimeout(() => { pair = { ...pair, b: 1 }; }, 10);
  };
</script>

<button data-btn="10" onclick={advance}>{shown}</button>
