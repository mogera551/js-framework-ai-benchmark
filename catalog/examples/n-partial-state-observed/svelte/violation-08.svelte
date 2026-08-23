<!-- VIOLATION 08 of n-partial-state-observed (svelte) — the halves are kept in different places and only one is reactive.
     The pair is committed in two steps, so a reader sees 1:0 — a combination
     that was never intended to exist. -->
<script lang="ts">

  let { onObserve }: { onObserve: (a: number, b: number) => void } = $props();

  let a = $state(0);
  const plain = { b: 0 };
  let bump = $state(0);

  // The reader has to run on every render, and the top of the script runs once.
  // A derived the template reads runs every time either half moves, which is
  // what a reader of this pair is.
  const readB = () => { void bump; return plain.b; };

  const shown = $derived.by(() => {
    onObserve(a, readB());
    return `${a}:${readB()}`;
  });

  const advance = () => {
    a = 1;
    queueMicrotask(() => { plain.b = 1; bump += 1; });
  };
</script>

<button data-btn="08" onclick={advance}>{shown}</button>
