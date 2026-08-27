<!-- VIOLATION 16 of n-partial-state-observed (svelte) — the second half is written by an observer watching the DOM the first half changed.
     A reader that looks between the two writes sees a combination the pair was
     never meant to be in. -->
<script lang="ts">
  let { onObserve }: { onObserve: (a: number, b: number) => void } = $props();

  let a = $state(0);
  let b = $state(0);
  let el: HTMLButtonElement;

  const shown = $derived.by(() => {
    onObserve(a, b);
    return `${a}:${b}`;
  });

  // The pair is kept together by watching the screen rather than by writing
  // both halves at once, and what the screen reports arrives after the update
  // that reported the first half.
  $effect(() => {
    const obs = new MutationObserver(() => { b = 1; });
    obs.observe(el, { childList: true, characterData: true, subtree: true });
    return () => obs.disconnect();
  });

  const advance = () => { a = 1; };
</script>

<button data-btn="16" bind:this={el} onclick={advance}>{shown}</button>
