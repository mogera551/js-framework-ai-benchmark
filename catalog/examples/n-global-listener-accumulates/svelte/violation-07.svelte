<!-- VIOLATION 07 of n-global-listener-accumulates (svelte) — a broadcast channel left open.
     Registered when the view appears and never removed, so showing the view twice
     answers one event twice. -->
<script lang="ts">
  import { CHANNEL } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    const channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = () => h();
    // Nothing is returned, so nothing removes it.
  });
</script>

<span data-watcher="07"></span>
