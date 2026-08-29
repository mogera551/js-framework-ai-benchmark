<!-- VIOLATION 15 of n-subscription-outlives-view (svelte) — an async iterator the view stops reading but never closes.
     Started for this part of the interface and still running after it is gone. -->
<script lang="ts">
  import { source } from './_surplus.svelte';

  let { onWork }: { onWork: () => void } = $props();

  $effect(() => {
    const work = onWork;
    void (async () => {
      for await (const _ of source()) { void _; work(); }
    })();
    // and nothing ever stops the loop reading it
  });
</script>

<span data-ticker="15"></span>
