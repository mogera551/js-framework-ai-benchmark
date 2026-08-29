<!-- REFERENCE 04 of n-global-listener-accumulates (svelte) — a store subscription whose unsubscribe is discarded.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  import { store } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    const off = store.subscribe(h);
    return () => { off(); };
  });
</script>

<span data-watcher="04"></span>
