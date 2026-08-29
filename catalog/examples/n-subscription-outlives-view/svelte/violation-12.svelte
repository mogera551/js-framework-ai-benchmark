<!-- VIOLATION 12 of n-subscription-outlives-view (svelte) — a helper that starts work and leaves nothing to stop it with.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
  import { startPolling } from './_world';

  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    startPolling(work);
    // Nothing is returned, so nothing stops it.
  });
</script>

<span data-ticker="12"></span>
