<!-- VIOLATION 13 of n-global-listener-accumulates (svelte) — a cleanup that removes from a different target than it registered on.
     Registered when the view appears and not removed by the cleanup
     that tries to remove it, so showing the view twice
     answers one event twice. -->
<script lang="ts">
  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    document.addEventListener('app:signal', h);
    return () => { window.removeEventListener('app:signal', h); };
  });
</script>

<span data-watcher="13"></span>
