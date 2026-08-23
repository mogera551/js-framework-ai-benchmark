<!-- REFERENCE 13 of n-subscription-outlives-view (svelte) — a store subscription whose unsubscribe is discarded.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  import { store } from './_world';

  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    const off = store.subscribe(work);
    return () => { off(); };
  });
</script>

<span data-ticker="13"></span>
