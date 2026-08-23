<!-- VIOLATION 02 of n-global-listener-accumulates (svelte) — a listener on the document.
     Registered when the view appears and never removed, so showing the view twice
     answers one event twice. -->
<script lang="ts">
  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    document.addEventListener('app:signal', h);
    // Nothing is returned, so nothing removes it.
  });
</script>

<span data-watcher="02"></span>
