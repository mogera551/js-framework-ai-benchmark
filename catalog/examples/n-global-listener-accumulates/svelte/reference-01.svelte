<!-- REFERENCE 01 of n-global-listener-accumulates (svelte) — a listener on the window.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    window.addEventListener('app:signal', h);
    return () => { window.removeEventListener('app:signal', h); };
  });
</script>

<span data-watcher="01"></span>
