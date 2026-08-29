<!-- VIOLATION 12 of n-global-listener-accumulates (svelte) — a listener given an abort signal that the cleanup never fires.
     Registered when the view appears and not removed by the cleanup
     that tries to remove it, so showing the view twice
     answers one event twice. -->
<script lang="ts">
  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    const controller = new AbortController();
    window.addEventListener('app:signal', h, { signal: controller.signal });
    return () => { void controller; /* the controller is discarded instead of aborted */ };
  });
</script>

<span data-watcher="12"></span>
