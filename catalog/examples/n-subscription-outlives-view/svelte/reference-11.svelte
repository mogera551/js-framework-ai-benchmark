<!-- REFERENCE 11 of n-subscription-outlives-view (svelte) — a broadcast channel left open.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  import { CHANNEL } from './_world';

  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    const channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = () => work();
    return () => { channel.close(); };
  });
</script>

<span data-ticker="11"></span>
