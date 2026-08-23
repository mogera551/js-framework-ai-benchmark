<!-- REFERENCE 13 of n-global-listener-accumulates (svelte) — a cleanup that removes from a different target than it registered on.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    document.addEventListener('app:signal', h);
    return () => { document.removeEventListener('app:signal', h); };
  });
</script>

<span data-watcher="13"></span>
