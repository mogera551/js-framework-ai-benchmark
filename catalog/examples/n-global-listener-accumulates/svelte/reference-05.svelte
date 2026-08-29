<!-- REFERENCE 05 of n-global-listener-accumulates (svelte) — an observer on a node outside the view.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  import { watched } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    const observer = new MutationObserver(() => h());
    observer.observe(watched, { attributes: true });
    return () => { observer.disconnect(); };
  });
</script>

<span data-watcher="05"></span>
