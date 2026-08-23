<!-- REFERENCE 14 of n-subscription-outlives-view (svelte) — an effect root, which is outside the component lifetime by design.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  import { pulse } from './_world.svelte';

  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();
  let stopRoot: (() => void) | null = null;

  stopRoot = $effect.root(() => {
    $effect(() => { if (pulse.count > 0) work(); });
  });

  $effect(() => () => { stopRoot?.(); });
</script>

<span data-ticker="14"></span>
