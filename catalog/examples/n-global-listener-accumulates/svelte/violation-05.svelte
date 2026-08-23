<!-- VIOLATION 05 of n-global-listener-accumulates (svelte) — an observer on a node outside the view.
     Registered when the view appears and never removed, so showing the view twice
     answers one event twice. -->
<script lang="ts">
  import { watched } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    const observer = new MutationObserver(() => h());
    observer.observe(watched, { attributes: true });
    // Nothing is returned, so nothing removes it.
  });
</script>

<span data-watcher="05"></span>
