<!-- VIOLATION 15 of n-global-listener-accumulates (svelte) — the cleanup removes a function that was never the one added.
     The registry is one the other examples already use; what is new is the way
     the removal misses. A fresh arrow is a different function, so it stays. -->
<script lang="ts">
  let { onSignal }: { onSignal: () => void } = $props();

  $effect(() => {
    window.addEventListener('app:signal-15', () => onSignal());
    return () => { window.removeEventListener('app:signal-15', () => onSignal()); };
  });
</script>

<span data-watcher="15"></span>
