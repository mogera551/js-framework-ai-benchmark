<!-- REFERENCE 11 of n-partial-state-observed (svelte) — a store outside the component that is pulled in twice.
     The pair moves in one step, so no reader can land between the two halves. -->
<script lang="ts">
  const outside = { a: 0, b: 0 };


  let { onObserve }: { onObserve: (a: number, b: number) => void } = $props();

  let seen = $state({ ...outside });
  const pull = () => { seen = { ...outside }; };

  // The reader has to run on every render, and the top of the script runs once.
  // A derived the template reads runs every time either half moves, which is
  // what a reader of this pair is.
  const shown = $derived.by(() => {
    onObserve(seen.a, seen.b);
    return `${seen.a}:${seen.b}`;
  });

  const advance = () => {
    outside.a = 1;
    outside.b = 1;
    pull();
  };
</script>

<button data-btn="11" onclick={advance}>{shown}</button>
