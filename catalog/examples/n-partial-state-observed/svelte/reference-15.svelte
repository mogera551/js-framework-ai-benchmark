<!-- REFERENCE 15 of n-partial-state-observed (svelte) — the halves straddle a message from a channel.
     The pair moves in one step, so no reader can land between the two halves. -->
<script lang="ts">
  let { onObserve }: { onObserve: (a: number, b: number) => void } = $props();

  let a = $state(0);
  let b = $state(0);

  const shown = $derived.by(() => {
    onObserve(a, b);
    return `${a}:${b}`;
  });

  const channel = new MessageChannel();

  $effect(() => {
    channel.port1.onmessage = () => { a = 1; b = 1; };
    channel.port1.start();
    return () => { channel.port1.onmessage = null; channel.port1.close(); };
  });

  const advance = () => {
    channel.port2.postMessage('both halves');
  };
</script>

<button data-btn="15" onclick={advance}>{shown}</button>
