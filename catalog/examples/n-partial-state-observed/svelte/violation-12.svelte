<!-- VIOLATION 12 of n-partial-state-observed (svelte) — the two halves live in two separate stores.
     The pair is committed in two steps, so a reader sees 1:0 — a combination
     that was never intended to exist. -->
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
    a = storeA.value;
    queueMicrotask(() => { storeB.value = 1; b = storeB.value; });
  };
</script>

<button data-btn="12" onclick={advance}>{shown}</button>
