<!-- REFERENCE 15 of n-subscription-outlives-view (svelte) — an async iterator the view stops reading but never closes.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  import { source } from './_surplus.svelte';

  let { onWork }: { onWork: () => void } = $props();

  $effect(() => {
    const work = onWork;
    let live = true;
    void (async () => {
      for await (const _ of source()) {
        void _;
        if (!live) break;
        work();
      }
    })();
    return () => { live = false; };
  });
</script>

<span data-ticker="15"></span>
