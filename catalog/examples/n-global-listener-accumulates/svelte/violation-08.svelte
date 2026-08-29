<!-- VIOLATION 08 of n-global-listener-accumulates (svelte) — a helper that registers a listener and hands back no removal.
     Registered when the view appears and never removed, so showing the view twice
     answers one event twice. -->
<script lang="ts">
  import { listenForSignal } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    listenForSignal(h);
    // Nothing is returned, so nothing removes it.
  });
</script>

<span data-watcher="08"></span>
