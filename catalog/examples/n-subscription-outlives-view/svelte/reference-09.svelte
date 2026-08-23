<!-- REFERENCE 09 of n-subscription-outlives-view (svelte) — a subscription to an emitter outside the view.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  import { bus } from './_world';

  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    bus.addEventListener('tick', work);
    return () => { bus.removeEventListener('tick', work); };
  });
</script>

<span data-ticker="09"></span>
