<!-- REFERENCE 07 of n-global-listener-accumulates (svelte) — a broadcast channel left open.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  import { CHANNEL } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    const channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = () => h();
    return () => { channel.close(); };
  });
</script>

<span data-watcher="07"></span>
