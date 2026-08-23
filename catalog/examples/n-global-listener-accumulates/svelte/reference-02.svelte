<!-- REFERENCE 02 of n-global-listener-accumulates (svelte) — a listener on the document.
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

<span data-watcher="02"></span>
