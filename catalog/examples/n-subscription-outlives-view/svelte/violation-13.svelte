<!-- VIOLATION 13 of n-subscription-outlives-view (svelte) — a store subscription whose unsubscribe is discarded.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
  import { store } from './_world';

  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    store.subscribe(work);
    // Nothing is returned, so nothing stops it.
  });
</script>

<span data-ticker="13"></span>
