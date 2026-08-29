<!-- REFERENCE 14 of n-global-listener-accumulates (svelte) — a listener on a shared node outside the view.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  import { shared } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    shared.addEventListener('app:signal', h);
    return () => { shared.removeEventListener('app:signal', h); };
  });
</script>

<span data-watcher="14"></span>
