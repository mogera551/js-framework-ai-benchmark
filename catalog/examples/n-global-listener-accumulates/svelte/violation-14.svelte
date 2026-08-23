<!-- VIOLATION 14 of n-global-listener-accumulates (svelte) — a listener on a shared node outside the view.
     Registered when the view appears and never removed, so showing the view twice
     answers one event twice. -->
<script lang="ts">
  import { shared } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    shared.addEventListener('app:signal', h);
    // Nothing is returned, so nothing removes it.
  });
</script>

<span data-watcher="14"></span>
