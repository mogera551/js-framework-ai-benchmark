<!-- VIOLATION 15 of n-partial-state-observed (svelte) — the halves straddle a message from a channel.
     A reader that looks between the two writes sees a combination the pair was
     never meant to be in. -->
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
    channel.port1.onmessage = () => { b = 1; };
    channel.port1.start();
    return () => { channel.port1.onmessage = null; channel.port1.close(); };
  });

  const advance = () => {
    a = 1;
    channel.port2.postMessage('the other half');
  };
</script>

<button data-btn="15" onclick={advance}>{shown}</button>
