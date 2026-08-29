<!-- REFERENCE 10 of n-partial-state-observed (svelte) — a store whose second change is deferred to a timer.
     The pair moves in one step, so no reader can land between the two halves. -->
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
    setTimeout(() => { pair = { a: 1, b: 1 }; }, 10);
  };
</script>

<button data-btn="10" onclick={advance}>{shown}</button>
