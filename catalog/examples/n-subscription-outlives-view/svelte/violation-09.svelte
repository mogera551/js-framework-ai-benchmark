<!-- VIOLATION 09 of n-subscription-outlives-view (svelte) — a subscription to an emitter outside the view.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
  import { bus } from './_world';

  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    bus.addEventListener('tick', work);
    // Nothing is returned, so nothing stops it.
  });
</script>

<span data-ticker="09"></span>
