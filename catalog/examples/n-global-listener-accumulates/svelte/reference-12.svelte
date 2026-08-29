<!-- REFERENCE 12 of n-global-listener-accumulates (svelte) — a listener given an abort signal that the cleanup never fires.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    const controller = new AbortController();
    window.addEventListener('app:signal', h, { signal: controller.signal });
    return () => { controller.abort(); };
  });
</script>

<span data-watcher="12"></span>
