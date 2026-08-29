<!-- VIOLATION 04 of n-global-listener-accumulates (svelte) — a store subscription whose unsubscribe is discarded.
     Registered when the view appears and never removed, so showing the view twice
     answers one event twice. -->
<script lang="ts">
  import { store } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    store.subscribe(h);
    // Nothing is returned, so nothing removes it.
  });
</script>

<span data-watcher="04"></span>
