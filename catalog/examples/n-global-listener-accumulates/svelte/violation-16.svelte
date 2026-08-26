<!-- VIOLATION 16 of n-global-listener-accumulates (svelte) — no cleanup at all, because the listener was registered as a one-shot.
     A one-shot listener removes itself when it fires, which is not the same as
     being removed when the view goes. Two visits leave two waiting. -->
<script lang="ts">
  let { onSignal }: { onSignal: () => void } = $props();

  $effect(() => {
    window.addEventListener('app:signal-16', () => onSignal(), { once: true });
  });
</script>

<span data-watcher="16"></span>
