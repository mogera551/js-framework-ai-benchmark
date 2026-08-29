<!-- VIOLATION 14 of n-subscription-outlives-view (svelte) — an effect root, which is outside the component lifetime by design.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
  import { pulse } from './_world.svelte';

  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect.root(() => {
    $effect(() => { if (pulse.count > 0) work(); });
  });

  // Nothing stops it.
</script>

<span data-ticker="14"></span>
