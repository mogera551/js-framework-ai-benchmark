<!-- REFERENCE 12 of n-partial-state-observed (svelte) — the two halves live in two separate stores.
     The pair moves in one step, so no reader can land between the two halves. -->
<script lang="ts">
  const storeA = { value: 0 };
  const storeB = { value: 0 };


  let { onObserve }: { onObserve: (a: number, b: number) => void } = $props();

  let a = $state(storeA.value);
  let b = $state(storeB.value);

  // The reader has to run on every render, and the top of the script runs once.
  // A derived the template reads runs every time either half moves, which is
  // what a reader of this pair is.
  const shown = $derived.by(() => {
    onObserve(a, b);
    return `${a}:${b}`;
  });

  const advance = () => {
    storeA.value = 1;
    storeB.value = 1;
    a = storeA.value;
    b = storeB.value;
  };
</script>

<button data-btn="12" onclick={advance}>{shown}</button>
