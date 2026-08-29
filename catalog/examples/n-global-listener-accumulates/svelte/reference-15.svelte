<!-- REFERENCE 15 of n-global-listener-accumulates (svelte) — the cleanup removes a function that was never the one added.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    window.addEventListener('app:signal-15', h);
    return () => { window.removeEventListener('app:signal-15', h); };
  });
</script>

<span data-watcher="15"></span>
