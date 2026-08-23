<!-- REFERENCE 12 of n-subscription-outlives-view (svelte) — a helper that starts work and leaves nothing to stop it with.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  import { startPollingTidily } from './_world';

  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    return startPollingTidily(work);
  });
</script>

<span data-ticker="12"></span>
