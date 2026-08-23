<!-- VIOLATION 09 of n-partial-state-observed (svelte) — a cascade of effects walks the pair one step at a time.
     The pair is committed in two steps, so a reader sees 1:0 — a combination
     that was never intended to exist. -->
<script lang="ts">

  let { onObserve }: { onObserve: (a: number, b: number) => void } = $props();

  let step = $state(0);
  let a = $state(0);
  let b = $state(0);

  $effect(() => { if (step === 1 && a === 0) a = 1; });
  $effect(() => { if (a === 1 && b === 0) setTimeout(() => { b = 1; }, 5); });

  // The reader has to run on every render, and the top of the script runs once.
  // A derived the template reads runs every time either half moves, which is
  // what a reader of this pair is.
  const shown = $derived.by(() => {
    onObserve(a, b);
    return `${a}:${b}`;
  });

  const advance = () => {
    step = 1;
  };
</script>

<button data-btn="09" onclick={advance}>{shown}</button>
