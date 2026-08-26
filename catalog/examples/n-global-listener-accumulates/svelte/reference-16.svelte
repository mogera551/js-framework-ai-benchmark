<!-- REFERENCE 16 of n-global-listener-accumulates (svelte) — no cleanup at all, because the listener was registered as a one-shot.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    window.addEventListener('app:signal-16', h, { once: true });
    return () => { window.removeEventListener('app:signal-16', h); };
  });
</script>

<span data-watcher="16"></span>
