<!-- VIOLATION 03 of n-global-listener-accumulates (svelte) — a subscription to an emitter outside the view.
     Registered when the view appears and never removed, so showing the view twice
     answers one event twice. -->
<script lang="ts">
  import { bus } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    bus.addEventListener('signal', h);
    // Nothing is returned, so nothing removes it.
  });
</script>

<span data-watcher="03"></span>
