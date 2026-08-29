<!-- VIOLATION 05 of n-partial-state-observed (svelte) — the second half is written by an effect that runs before the render.
     The pair is committed in two steps, so a reader sees 1:0 — a combination
     that was never intended to exist. -->
<script lang="ts">

  let { onObserve }: { onObserve: (a: number, b: number) => void } = $props();

  let a = $state(0);
  let b = $state(0);

  $effect.pre(() => { if (a === 1 && b === 0) queueMicrotask(() => { b = 1; }); });

  // The reader has to run on every render, and the top of the script runs once.
  // A derived the template reads runs every time either half moves, which is
  // what a reader of this pair is.
  const shown = $derived.by(() => {
    onObserve(a, b);
    return `${a}:${b}`;
  });

  const advance = () => {
    a = 1;
  };
</script>

<button data-btn="05" onclick={advance}>{shown}</button>
