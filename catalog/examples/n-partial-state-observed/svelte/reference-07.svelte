<!-- REFERENCE 07 of n-partial-state-observed (svelte) — the second half waits for a microtask.
     The pair moves in one step, so no reader can land between the two halves. -->
<script lang="ts">

  let { onObserve }: { onObserve: (a: number, b: number) => void } = $props();

  let a = $state(0);
  let b = $state(0);

  // The reader has to run on every render, and the top of the script runs once.
  // A derived the template reads runs every time either half moves, which is
  // what a reader of this pair is.
  const shown = $derived.by(() => {
    onObserve(a, b);
    return `${a}:${b}`;
  });

  const advance = () => {
    void Promise.resolve().then(() => { a = 1; b = 1; });
  };
</script>

<button data-btn="07" onclick={advance}>{shown}</button>
