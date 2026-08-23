<!-- REFERENCE 03 of n-global-listener-accumulates (svelte) — a subscription to an emitter outside the view.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  import { bus } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    bus.addEventListener('signal', h);
    return () => { bus.removeEventListener('signal', h); };
  });
</script>

<span data-watcher="03"></span>
