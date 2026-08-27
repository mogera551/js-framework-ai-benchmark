<!-- REFERENCE 16 of n-partial-state-observed (svelte) — the second half is written by an observer watching the DOM the first half changed.
     The pair moves in one step, so no reader can land between the two halves. -->
<script lang="ts">
  let { onObserve }: { onObserve: (a: number, b: number) => void } = $props();

  let a = $state(0);
  let b = $state(0);
  let el: HTMLButtonElement;

  const shown = $derived.by(() => {
    onObserve(a, b);
    return `${a}:${b}`;
  });

  $effect(() => {
    const obs = new MutationObserver(() => {});
    obs.observe(el, { childList: true, characterData: true, subtree: true });
    return () => obs.disconnect();
  });

  const advance = () => { a = 1; b = 1; };
</script>

<button data-btn="16" bind:this={el} onclick={advance}>{shown}</button>
